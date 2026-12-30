// Grandeza projects dashboard API (Vercel serverless function at /api/admin)
//
// Edits are saved as commits on a drafts branch in GitHub. "Publish" merges the
// drafts branch into main, and Vercel then rebuilds the live site.
//
// Required Vercel environment variables:
//   ADMIN_PASSWORD  the dashboard password
//   GITHUB_TOKEN    fine-grained GitHub token with "Contents: Read and write"
//                   access to the website repository
// Optional:
//   GITHUB_REPO (default kwesifredd-glitch/grandeza-website)
//   GITHUB_BRANCH (default main), DRAFT_BRANCH (default dashboard-drafts)

import crypto from 'node:crypto';

const REPO = process.env.GITHUB_REPO || 'kwesifredd-glitch/grandeza-website';
const MAIN = process.env.GITHUB_BRANCH || 'main';
const DRAFT = process.env.DRAFT_BRANCH || 'dashboard-drafts';
const GITHUB_API = (process.env.GITHUB_API || 'https://api.github.com').replace(/\/$/, '');
const DATA_PATH = 'src/data/projects.json';
const COOKIE = 'gz_admin';
const SESSION_HOURS = 12;
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

class HttpError extends Error {
    constructor(status, message) { super(message); this.status = status; }
}

/* ---------------- responses & sessions ---------------- */

function send(res, status, body) {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.end(JSON.stringify(body));
}

const configured = () => Boolean(process.env.ADMIN_PASSWORD && process.env.GITHUB_TOKEN);

const sessionKey = () => crypto.createHash('sha256')
    .update(`${process.env.ADMIN_PASSWORD}\u0000${process.env.GITHUB_TOKEN}\u0000grandeza-admin`)
    .digest();

const signature = (exp) => crypto.createHmac('sha256', sessionKey()).update(String(exp)).digest('hex');

function newSession() {
    const exp = Date.now() + SESSION_HOURS * 3600 * 1000;
    return `${exp}.${signature(exp)}`;
}

function readCookie(req) {
    const header = req.headers.cookie || '';
    const part = header.split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`));
    return part ? decodeURIComponent(part.slice(COOKIE.length + 1)) : null;
}

function isLoggedIn(req) {
    if (!configured()) return false;
    const token = readCookie(req);
    if (!token) return false;
    const [exp, sig] = token.split('.');
    if (!exp || !sig || !/^[0-9a-f]+$/.test(sig) || Number(exp) < Date.now()) return false;
    const a = Buffer.from(sig, 'hex');
    const b = Buffer.from(signature(exp), 'hex');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function setSessionCookie(req, res, value, maxAgeSeconds) {
    const host = String(req.headers.host || '');
    const local = host.startsWith('localhost') || host.startsWith('127.0.0.1');
    res.setHeader('Set-Cookie',
        `${COOKIE}=${encodeURIComponent(value)}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSeconds}${local ? '' : '; Secure'}`);
}

function passwordMatches(given) {
    const a = crypto.createHash('sha256').update(String(given || '')).digest();
    const b = crypto.createHash('sha256').update(String(process.env.ADMIN_PASSWORD)).digest();
    return crypto.timingSafeEqual(a, b);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Slow down password guessing: after too many wrong passwords from one address,
// refuse sign-in for a while. Kept in memory, so it is per server instance; the
// delay on every wrong password still applies everywhere.
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_FAILS = 8;
const failedLogins = new Map();

function clientIp(req) {
    // Vercel sets x-real-ip to the visitor's address; it cannot be spoofed by the client.
    const real = String(req.headers['x-real-ip'] || '').trim();
    const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    return real || fwd || req.socket?.remoteAddress || 'unknown';
}

function loginBlocked(ip) {
    const entry = failedLogins.get(ip);
    if (!entry) return false;
    if (Date.now() - entry.first > LOGIN_WINDOW_MS) { failedLogins.delete(ip); return false; }
    return entry.count >= LOGIN_MAX_FAILS;
}

function recordFailedLogin(ip) {
    const now = Date.now();
    const entry = failedLogins.get(ip);
    if (!entry || now - entry.first > LOGIN_WINDOW_MS) failedLogins.set(ip, { first: now, count: 1 });
    else entry.count += 1;
    if (failedLogins.size > 5000) failedLogins.clear();
}

/* ---------------- GitHub ---------------- */

async function gh(method, path, body, { accept } = {}) {
    const response = await fetch(`${GITHUB_API}/repos/${REPO}${path}`, {
        method,
        headers: {
            Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
            Accept: accept || 'application/vnd.github+json',
            'X-GitHub-Api-Version': '2022-11-28',
            'User-Agent': 'grandeza-dashboard',
            ...(body ? { 'Content-Type': 'application/json' } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
    });
    if (accept && accept.includes('raw')) {
        return { status: response.status, ok: response.ok, buffer: Buffer.from(await response.arrayBuffer()) };
    }
    const text = await response.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = { message: text }; }
    return { status: response.status, ok: response.ok, data };
}

function githubFailure(result, what) {
    if (result.status === 401) return new HttpError(502, 'GitHub rejected the access token. Check GITHUB_TOKEN in Vercel.');
    if (result.status === 403 || result.status === 404) {
        return new HttpError(502, `GitHub refused to ${what}. Check that the token has "Contents: Read and write" access to ${REPO}.`);
    }
    return new HttpError(502, `GitHub could not ${what} (${result.status}${result.data?.message ? `: ${result.data.message}` : ''}).`);
}

async function getRef(branch) {
    const r = await gh('GET', `/git/ref/heads/${encodeURIComponent(branch)}`);
    if (r.status === 404) return null;
    if (!r.ok) throw githubFailure(r, `read the ${branch} branch`);
    return r.data.object.sha;
}

async function setRef(branch, sha, force = false) {
    const r = await gh('PATCH', `/git/refs/heads/${encodeURIComponent(branch)}`, { sha, force });
    if (!r.ok) throw githubFailure(r, `update the ${branch} branch`);
}

// Make sure the drafts branch exists and contains everything that is live.
async function syncDrafts() {
    const mainSha = await getRef(MAIN);
    if (!mainSha) throw new HttpError(502, `The ${MAIN} branch was not found in ${REPO}.`);
    let draftSha = await getRef(DRAFT);
    if (!draftSha) {
        const r = await gh('POST', '/git/refs', { ref: `refs/heads/${DRAFT}`, sha: mainSha });
        if (!r.ok) throw githubFailure(r, 'create the drafts branch');
        return { mainSha, draftSha: mainSha, ahead: 0, conflict: false };
    }
    const cmp = await gh('GET', `/compare/${encodeURIComponent(MAIN)}...${encodeURIComponent(DRAFT)}`);
    if (!cmp.ok) throw githubFailure(cmp, 'compare drafts with the live site');
    let ahead = cmp.data.ahead_by;
    const behind = cmp.data.behind_by;
    let conflict = false;
    if (behind > 0) {
        if (ahead === 0) {
            await setRef(DRAFT, mainSha, true);
            draftSha = mainSha;
        } else {
            const m = await gh('POST', '/merges', { base: DRAFT, head: MAIN, commit_message: 'Bring drafts up to date with the live site' });
            if (m.status === 409) conflict = true;
            else if (!m.ok && m.status !== 204) throw githubFailure(m, 'update the drafts');
            else if (m.data?.sha) { draftSha = m.data.sha; ahead += 1; }
        }
    }
    return { mainSha, draftSha, ahead, conflict };
}

async function readProjects(ref) {
    const r = await gh('GET', `/contents/${DATA_PATH}?ref=${encodeURIComponent(ref)}`);
    if (!r.ok) throw githubFailure(r, 'read the project list');
    let base64 = r.data.content;
    if (!base64 || r.data.encoding !== 'base64') {
        const blob = await gh('GET', `/git/blobs/${r.data.sha}`);
        if (!blob.ok) throw githubFailure(blob, 'read the project list');
        base64 = blob.data.content;
    }
    return JSON.parse(Buffer.from(base64, 'base64').toString('utf8'));
}

// One commit on the drafts branch containing the project list and any new photos.
async function commitToDrafts(projects, images, message) {
    const parent = await getRef(DRAFT);
    const parentCommit = await gh('GET', `/git/commits/${parent}`);
    if (!parentCommit.ok) throw githubFailure(parentCommit, 'read the drafts');
    const tree = [
        { path: DATA_PATH, mode: '100644', type: 'blob', content: `${JSON.stringify(projects, null, 2)}\n` },
        ...images.map((img) => ({ path: `public${img.path}`, mode: '100644', type: 'blob', sha: img.blobSha })),
    ];
    const t = await gh('POST', '/git/trees', { base_tree: parentCommit.data.tree.sha, tree });
    if (!t.ok) throw githubFailure(t, 'save the changes');
    const c = await gh('POST', '/git/commits', { message, tree: t.data.sha, parents: [parent] });
    if (!c.ok) throw githubFailure(c, 'save the changes');
    await setRef(DRAFT, c.data.sha);
}

/* ---------------- validation ---------------- */

const text = (value, max) => String(value ?? '').replace(/\r\n/g, '\n').trim().slice(0, max);

const slugify = (value) => String(value || '').toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70) || 'project';

const IMAGE_PATH = /^\/images\/projects\/[A-Za-z0-9._ -]+\/[A-Za-z0-9._ ()-]+\.(jpe?g|png|webp)$/i;

function cleanProject(input) {
    const title = text(input.title, 150);
    if (!title) throw new HttpError(400, 'Please give the project a name.');
    const gallery = Array.isArray(input.gallery)
        ? [...new Set(input.gallery.filter((p) => typeof p === 'string' && IMAGE_PATH.test(p) && !p.includes('..')))].slice(0, 80)
        : [];
    const mainImage = gallery.includes(input.mainImage) ? input.mainImage : (gallery[0] || '');
    const out = {
        title,
        shortDescription: text(input.shortDescription, 300),
        location: text(input.location, 120),
        client: text(input.client, 120),
        year: text(input.year, 40),
        duration: text(input.duration, 60),
        description: text(input.description, 6000),
        mainImage,
        gallery,
        hidden: Boolean(input.hidden),
    };
    return out;
}

function mergeProject(existing, clean) {
    const merged = { ...existing, ...clean };
    // Leave optional fields out of the file when they are empty, as the site expects.
    for (const key of ['client', 'year', 'duration', 'shortDescription', 'location']) {
        if (!merged[key]) delete merged[key];
    }
    if (!merged.hidden) delete merged.hidden;
    if (!merged.category) merged.category = 'Project';
    return merged;
}

function describeChanges(live, draft) {
    const liveById = new Map(live.map((p) => [p.id, p]));
    const draftById = new Map(draft.map((p) => [p.id, p]));
    const changes = [];
    for (const p of draft) {
        const before = liveById.get(p.id);
        if (!before) changes.push({ type: 'added', id: p.id, title: p.title });
        else if (JSON.stringify(before) !== JSON.stringify(p)) changes.push({ type: 'edited', id: p.id, title: p.title });
    }
    for (const p of live) if (!draftById.has(p.id)) changes.push({ type: 'deleted', id: p.id, title: p.title });
    return changes;
}

function imageKind(buffer) {
    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpg';
    if (buffer.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
    if (buffer.slice(0, 4).toString('ascii') === 'RIFF' && buffer.slice(8, 12).toString('ascii') === 'WEBP') return 'webp';
    return null;
}

async function readBody(req) {
    try {
        const body = await parseBody(req);
        if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('not an object');
        return body;
    } catch {
        throw new HttpError(400, 'The request could not be read.');
    }
}

async function parseBody(req) {
    if (req.body !== undefined) {
        if (typeof req.body === 'string') return JSON.parse(req.body || '{}');
        if (Buffer.isBuffer(req.body)) return JSON.parse(req.body.toString('utf8') || '{}');
        return req.body || {};
    }
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const raw = Buffer.concat(chunks).toString('utf8');
    return raw ? JSON.parse(raw) : {};
}

/* ---------------- actions ---------------- */

async function stateResponse() {
    const sync = await syncDrafts();
    const draftProjects = await readProjects(DRAFT);
    const changes = sync.ahead > 0 ? describeChanges(await readProjects(MAIN), draftProjects) : [];
    return { projects: draftProjects, changes, conflict: sync.conflict };
}

const actions = {
    async session(req) {
        return { configured: configured(), loggedIn: isLoggedIn(req) };
    },

    async login(req, res, body) {
        if (!configured()) throw new HttpError(503, 'The dashboard is not set up yet. Add ADMIN_PASSWORD and GITHUB_TOKEN in Vercel.');
        const ip = clientIp(req);
        if (loginBlocked(ip)) throw new HttpError(429, 'Too many wrong passwords. Wait 15 minutes and try again.');
        if (!passwordMatches(body.password)) {
            recordFailedLogin(ip);
            await sleep(900);
            throw new HttpError(401, 'That password is not right.');
        }
        failedLogins.delete(ip);
        setSessionCookie(req, res, newSession(), SESSION_HOURS * 3600);
        return { loggedIn: true };
    },

    async logout(req, res) {
        setSessionCookie(req, res, '', 0);
        return { loggedIn: false };
    },

    async state() {
        return stateResponse();
    },

    async image(req, res) {
        const path = String(new URL(req.url, 'http://x').searchParams.get('path') || '');
        if (!IMAGE_PATH.test(path) || path.includes('..')) throw new HttpError(400, 'Bad image path.');
        const r = await gh('GET', `/contents/public${path.split('/').map(encodeURIComponent).join('/')}?ref=${encodeURIComponent(DRAFT)}`,
            null, { accept: 'application/vnd.github.raw' });
        if (!r.ok) throw new HttpError(404, 'Photo not found.');
        const kind = imageKind(r.buffer) || 'jpg';
        res.statusCode = 200;
        res.setHeader('Content-Type', kind === 'jpg' ? 'image/jpeg' : `image/${kind}`);
        res.setHeader('Cache-Control', 'private, max-age=300');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.end(r.buffer);
        return undefined;
    },

    async upload(req, res, body) {
        const folder = slugify(body.folder);
        const buffer = Buffer.from(String(body.data || ''), 'base64');
        if (!buffer.length) throw new HttpError(400, 'The photo was empty.');
        if (buffer.length > MAX_IMAGE_BYTES) throw new HttpError(413, 'That photo is too large. Try a smaller copy.');
        const kind = imageKind(buffer);
        if (!kind) throw new HttpError(415, 'Only JPG, PNG or WebP photos can be uploaded.');
        const r = await gh('POST', '/git/blobs', { content: buffer.toString('base64'), encoding: 'base64' });
        if (!r.ok) throw githubFailure(r, 'store the photo');
        const name = `${folder}-${Date.now().toString(36)}${crypto.randomBytes(2).toString('hex')}.${kind}`;
        return { path: `/images/projects/${folder}/${name}`, blobSha: r.data.sha };
    },

    async save(req, res, body) {
        await syncDrafts();
        const projects = await readProjects(DRAFT);
        const clean = cleanProject(body.project || {});
        let id = body.id ? String(body.id) : null;
        let message;
        if (id) {
            const index = projects.findIndex((p) => p.id === id);
            if (index === -1) throw new HttpError(404, 'That project no longer exists. Reload the page.');
            projects[index] = mergeProject(projects[index], clean);
            message = `Dashboard: edit "${clean.title}"`;
        } else {
            const base = slugify(clean.title);
            id = base;
            for (let n = 2; projects.some((p) => p.id === id); n += 1) id = `${base}-${n}`;
            projects.unshift(mergeProject({ id, category: 'Project' }, clean));
            message = `Dashboard: add "${clean.title}"`;
        }
        const images = (Array.isArray(body.newImages) ? body.newImages : [])
            .filter((img) => img && IMAGE_PATH.test(img.path) && /^[0-9a-f]{40}$/.test(String(img.blobSha)) && clean.gallery.includes(img.path));
        await commitToDrafts(projects, images, message);
        return { id, ...(await stateResponse()) };
    },

    async remove(req, res, body) {
        await syncDrafts();
        const projects = await readProjects(DRAFT);
        const id = String(body.id || '');
        const project = projects.find((p) => p.id === id);
        if (!project) throw new HttpError(404, 'That project no longer exists.');
        await commitToDrafts(projects.filter((p) => p.id !== id), [], `Dashboard: delete "${project.title}"`);
        return stateResponse();
    },

    async publish() {
        const sync = await syncDrafts();
        if (sync.conflict) throw new HttpError(409, 'The drafts clash with a recent change to the website. Discard the drafts and make the changes again.');
        if (sync.ahead > 0) {
            const changes = describeChanges(await readProjects(MAIN), await readProjects(DRAFT));
            const summary = changes.slice(0, 5).map((c) => `${c.type} ${c.title}`).join('; ');
            const m = await gh('POST', '/merges', {
                base: MAIN, head: DRAFT,
                commit_message: `Publish dashboard changes${summary ? `: ${summary}` : ''}`,
            });
            if (m.status === 409) throw new HttpError(409, 'The drafts clash with a recent change to the website. Discard the drafts and make the changes again.');
            if (!m.ok && m.status !== 204) throw githubFailure(m, 'publish');
        }
        return stateResponse();
    },

    async discard() {
        const mainSha = await getRef(MAIN);
        await setRef(DRAFT, mainSha, true);
        return stateResponse();
    },
};

const PUBLIC_ACTIONS = new Set(['session', 'login', 'logout']);
const POST_ACTIONS = new Set(['login', 'logout', 'upload', 'save', 'remove', 'publish', 'discard']);

export default async function handler(req, res) {
    try {
        const action = new URL(req.url, 'http://x').searchParams.get('a') || 'session';
        const fn = Object.hasOwn(actions, action) ? actions[action] : null;
        if (!fn) throw new HttpError(404, 'Unknown action.');
        const wantsPost = POST_ACTIONS.has(action);
        if (wantsPost && req.method !== 'POST') throw new HttpError(405, 'Use POST.');
        if (!wantsPost && req.method !== 'GET') throw new HttpError(405, 'Use GET.');
        if (wantsPost && req.headers['x-gz-admin'] !== '1') throw new HttpError(403, 'Missing dashboard header.');
        if (!PUBLIC_ACTIONS.has(action) && !isLoggedIn(req)) throw new HttpError(401, 'Please sign in again.');
        const body = wantsPost ? await readBody(req) : {};
        const result = await fn(req, res, body);
        if (result !== undefined) send(res, 200, result);
    } catch (error) {
        const status = error instanceof HttpError ? error.status : 500;
        if (status === 500) console.error(error);
        send(res, status, { error: status === 500 ? 'Something went wrong on the server. Try again.' : error.message });
    }
}

export const config = { api: { bodyParser: { sizeLimit: '6mb' } } };
