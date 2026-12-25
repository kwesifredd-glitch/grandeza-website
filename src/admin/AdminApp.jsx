import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Routes, Route, Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { api, draftImageUrl } from './api';
import { prepareImage } from './imageTools';
import './admin.css';

/* ---------- small pieces ---------- */

function Logo() {
    return (
        <span className="gza-logo" aria-hidden="true">
            <img src="/images/splash/diamond.png" alt="" />
            <img src="/images/splash/g.png" alt="" />
        </span>
    );
}

// Shows a project photo from the live site, or from the drafts if it is not published yet.
function Photo({ path, preview, alt = '', className }) {
    const key = `${path}|${preview}`;
    const [state, setState] = useState({ key, src: preview || path, failed: false });
    if (state.key !== key) setState({ key, src: preview || path, failed: false });
    const { src, failed } = state.key === key ? state : { src: preview || path, failed: false };
    const setSrc = (next) => setState((s) => ({ ...s, src: next }));
    const setFailed = () => setState((s) => ({ ...s, failed: true }));
    if (!path && !preview) return <span className={`gza-photo-empty ${className || ''}`}>No photo</span>;
    if (failed) return <span className={`gza-photo-empty ${className || ''}`}>Photo unavailable</span>;
    return (
        <img
            className={className}
            src={src}
            alt={alt}
            loading="lazy"
            onError={() => {
                if (src !== draftImageUrl(path) && path) setSrc(draftImageUrl(path));
                else setFailed(true);
            }}
        />
    );
}

function Toast({ toast, onClose }) {
    useEffect(() => {
        if (!toast) return undefined;
        const t = setTimeout(onClose, toast.kind === 'error' ? 9000 : 5000);
        return () => clearTimeout(t);
    }, [toast, onClose]);
    if (!toast) return null;
    return (
        <div className={`gza-toast gza-toast-${toast.kind}`} role={toast.kind === 'error' ? 'alert' : 'status'}>
            <span>{toast.message}</span>
            <button type="button" className="gza-toast-close" onClick={onClose} aria-label="Dismiss">×</button>
        </div>
    );
}

function ConfirmDialog({ title, body, confirmLabel, danger, onConfirm, onCancel, busy }) {
    const ref = useRef(null);
    useEffect(() => { ref.current?.focus(); }, []);
    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape' && !busy) onCancel(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onCancel, busy]);
    return (
        <div className="gza-modal-backdrop" role="presentation" onClick={() => !busy && onCancel()}>
            <div className="gza-modal" role="dialog" aria-modal="true" aria-labelledby="gza-modal-title" onClick={(e) => e.stopPropagation()}>
                <h2 id="gza-modal-title">{title}</h2>
                <div className="gza-modal-body">{body}</div>
                <div className="gza-modal-actions">
                    <button type="button" className="gza-btn gza-btn-ghost" onClick={onCancel} disabled={busy}>Cancel</button>
                    <button ref={ref} type="button" className={`gza-btn ${danger ? 'gza-btn-danger' : 'gza-btn-primary'}`} onClick={onConfirm} disabled={busy}>
                        {busy ? 'Working…' : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}

function TopBar({ onSignOut }) {
    return (
        <header className="gza-topbar">
            <Link to="/admin" className="gza-brand">
                <Logo />
                <span>
                    <strong>Grandeza</strong>
                    <small>Projects dashboard</small>
                </span>
            </Link>
            <div className="gza-topbar-actions">
                <a href="/projects" target="_blank" rel="noreferrer" className="gza-topbar-link">View website</a>
                <button type="button" className="gza-topbar-link" onClick={onSignOut}>Sign out</button>
            </div>
        </header>
    );
}

/* ---------- sign in ---------- */

function SignIn({ onSignedIn, notConfigured }) {
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const submit = async (e) => {
        e.preventDefault();
        if (!password) { setError('Enter the dashboard password.'); return; }
        setBusy(true); setError('');
        try {
            await api.login(password);
            onSignedIn();
        } catch (err) {
            setError(err.message);
            setBusy(false);
        }
    };
    return (
        <main className="gza-signin">
            <form className="gza-signin-card" onSubmit={submit} noValidate>
                <Logo />
                <h1>Projects dashboard</h1>
                <p className="gza-muted">Add and update the projects shown on grandezaconstr.com.</p>
                {notConfigured ? (
                    <p className="gza-error" role="alert">
                        The dashboard is not set up yet. Add the ADMIN_PASSWORD and GITHUB_TOKEN settings in Vercel, then reload this page.
                    </p>
                ) : (
                    <>
                        <label className="gza-field">
                            <span>Password</span>
                            <input
                                type="password"
                                autoComplete="current-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoFocus
                                aria-invalid={Boolean(error)}
                                aria-describedby={error ? 'gza-signin-error' : undefined}
                            />
                        </label>
                        {error && <p id="gza-signin-error" className="gza-error" role="alert">{error}</p>}
                        <button type="submit" className="gza-btn gza-btn-primary gza-btn-block" disabled={busy}>
                            {busy ? 'Signing in…' : 'Sign in'}
                        </button>
                    </>
                )}
            </form>
        </main>
    );
}

/* ---------- publish bar ---------- */

const CHANGE_WORD = { added: 'Added', edited: 'Edited', deleted: 'Deleted' };

function PublishBar({ changes, conflict, onPublish, onDiscard }) {
    if (!changes.length && !conflict) {
        return (
            <section className="gza-publish gza-publish-clear" aria-live="polite">
                <span className="gza-dot gza-dot-ok" aria-hidden="true" />
                <p>Everything here is live on the website.</p>
            </section>
        );
    }
    return (
        <section className="gza-publish" aria-live="polite">
            <div className="gza-publish-text">
                <p className="gza-publish-title">
                    <span className="gza-dot" aria-hidden="true" />
                    {changes.length === 1 ? '1 change is waiting to be published' : `${changes.length} changes are waiting to be published`}
                </p>
                {conflict && (
                    <p className="gza-error">These drafts clash with a recent change to the website. Discard them and make the changes again.</p>
                )}
                <ul className="gza-change-list">
                    {changes.slice(0, 6).map((c) => (
                        <li key={`${c.type}-${c.id}`}><strong>{CHANGE_WORD[c.type]}</strong> {c.title}</li>
                    ))}
                    {changes.length > 6 && <li>and {changes.length - 6} more</li>}
                </ul>
            </div>
            <div className="gza-publish-actions">
                <button type="button" className="gza-btn gza-btn-ghost" onClick={onDiscard}>Discard drafts</button>
                <button type="button" className="gza-btn gza-btn-primary" onClick={onPublish} disabled={conflict}>Publish to website</button>
            </div>
        </section>
    );
}

/* ---------- project list ---------- */

function ProjectList({ data, onPublish, onDiscard }) {
    const navigate = useNavigate();
    const [query, setQuery] = useState('');
    const changed = useMemo(() => new Map(data.changes.map((c) => [c.id, c.type])), [data.changes]);
    const projects = useMemo(() => {
        const words = query.toLowerCase().split(/\s+/).filter(Boolean);
        if (!words.length) return data.projects;
        return data.projects.filter((p) => {
            const hay = `${p.title} ${p.location || ''} ${p.client || ''}`.toLowerCase();
            return words.every((w) => hay.includes(w));
        });
    }, [data.projects, query]);

    return (
        <main className="gza-main">
            <PublishBar changes={data.changes} conflict={data.conflict} onPublish={onPublish} onDiscard={onDiscard} />

            <div className="gza-list-head">
                <div>
                    <h1>Projects</h1>
                    <p className="gza-muted">{data.projects.length} projects. New projects appear first on the website.</p>
                </div>
                <Link to="/admin/new" className="gza-btn gza-btn-primary">+ New project</Link>
            </div>

            <label className="gza-search">
                <span className="gza-sr">Search projects</span>
                <input type="search" placeholder="Search by name, place or client" value={query} onChange={(e) => setQuery(e.target.value)} />
            </label>

            {projects.length === 0 ? (
                <p className="gza-empty">No projects match “{query}”.</p>
            ) : (
                <ul className="gza-rows">
                    {projects.map((p) => (
                        <li key={p.id}>
                            <button type="button" className="gza-row" onClick={() => navigate(`/admin/edit/${p.id}`)}>
                                <Photo path={p.mainImage} className="gza-row-thumb" />
                                <span className="gza-row-text">
                                    <span className="gza-row-title">{p.title}</span>
                                    <span className="gza-row-meta">
                                        {[p.location, p.year].filter(Boolean).join(' · ') || 'No location yet'}
                                        {' · '}{(p.gallery || []).length} {(p.gallery || []).length === 1 ? 'photo' : 'photos'}
                                    </span>
                                </span>
                                <span className="gza-row-tags">
                                    {p.hidden && <span className="gza-tag gza-tag-muted">Hidden</span>}
                                    {changed.get(p.id) === 'added' && <span className="gza-tag">New, not published</span>}
                                    {changed.get(p.id) === 'edited' && <span className="gza-tag">Edited, not published</span>}
                                </span>
                                <span className="gza-row-edit" aria-hidden="true">Edit</span>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </main>
    );
}

/* ---------- project editor ---------- */

const EMPTY = { title: '', shortDescription: '', location: '', client: '', year: '', duration: '', description: '', hidden: false };
const slug = (v) => String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'new-project';
let tempCounter = 0;

function ProjectEditor({ data, onSaved, onError, onDeleted }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const existing = id ? data.projects.find((p) => p.id === id) : null;

    const initialFields = useMemo(() => (existing
        ? { ...EMPTY, ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, existing[k] ?? EMPTY[k]])) }
        : EMPTY), [existing]);
    const initialPhotos = useMemo(() => (existing?.gallery || []).map((path) => ({ key: path, path })), [existing]);

    const [fields, setFields] = useState(initialFields);
    const [photos, setPhotos] = useState(initialPhotos);
    const [mainImage, setMainImage] = useState(existing?.mainImage || existing?.gallery?.[0] || '');
    const [saving, setSaving] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [dragOver, setDragOver] = useState(false);
    const [titleError, setTitleError] = useState('');
    const fileInput = useRef(null);
    const titleInput = useRef(null);

    const uploading = photos.some((p) => p.status === 'uploading' || p.status === 'waiting');
    const readyPhotos = photos.filter((p) => p.path);
    const effectiveMain = readyPhotos.some((p) => p.path === mainImage) ? mainImage : (readyPhotos[0]?.path || '');

    const dirty = useMemo(() => JSON.stringify(fields) !== JSON.stringify(initialFields)
        || JSON.stringify(readyPhotos.map((p) => p.path)) !== JSON.stringify(initialPhotos.map((p) => p.path))
        || effectiveMain !== (existing?.mainImage || existing?.gallery?.[0] || ''),
    [fields, initialFields, readyPhotos, initialPhotos, effectiveMain, existing]);

    useEffect(() => {
        if (!dirty) return undefined;
        const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
        window.addEventListener('beforeunload', warn);
        return () => window.removeEventListener('beforeunload', warn);
    }, [dirty]);

    const set = (key) => (e) => setFields((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

    const addFiles = useCallback(async (fileList) => {
        const files = [...fileList].filter((f) => f.type.startsWith('image/') || /\.(jpe?g|png|webp|heic|heif)$/i.test(f.name));
        if (!files.length) { onError({ message: 'Choose photo files (JPG, PNG or WebP).' }); return; }
        const folder = existing ? existing.id : slug(fields.title);
        const items = files.map((file) => ({ key: `tmp-${tempCounter += 1}`, file, name: file.name, status: 'waiting' }));
        setPhotos((p) => [...p, ...items]);
        const update = (key, patch) => setPhotos((list) => list.map((p) => (p.key === key ? { ...p, ...patch } : p)));
        const queue = [...items];
        const worker = async () => {
            while (queue.length) {
                const item = queue.shift();
                update(item.key, { status: 'uploading' });
                try {
                    const { base64, previewUrl } = await prepareImage(item.file);
                    update(item.key, { preview: previewUrl });
                    const res = await api.upload(folder, base64);
                    update(item.key, { status: 'done', path: res.path, blobSha: res.blobSha, file: undefined });
                } catch (err) {
                    update(item.key, { status: 'error', error: err.message, file: undefined });
                }
            }
        };
        await Promise.all([worker(), worker()]);
    }, [existing, fields.title, onError]);

    const move = (index, delta) => setPhotos((list) => {
        const next = [...list];
        const target = index + delta;
        if (target < 0 || target >= next.length) return list;
        [next[index], next[target]] = [next[target], next[index]];
        return next;
    });
    const removePhoto = (key) => setPhotos((list) => list.filter((p) => p.key !== key));

    const save = async (e) => {
        e.preventDefault();
        if (!fields.title.trim()) {
            setTitleError('Give the project a name.');
            titleInput.current?.focus();
            return;
        }
        setTitleError('');
        if (uploading) { onError({ message: 'Wait for the photos to finish uploading.' }); return; }
        setSaving(true);
        try {
            const gallery = readyPhotos.map((p) => p.path);
            const newImages = readyPhotos.filter((p) => p.blobSha).map((p) => ({ path: p.path, blobSha: p.blobSha }));
            const result = await api.save(existing?.id || null, { ...fields, gallery, mainImage: effectiveMain }, newImages);
            onSaved(result, existing ? 'Changes saved as a draft. Click “Publish to website” when you are ready.' : 'Project saved as a draft. Click “Publish to website” when you are ready.');
            navigate('/admin');
        } catch (err) {
            onError(err);
            setSaving(false);
        }
    };

    const doDelete = async () => {
        setDeleting(true);
        try {
            const result = await api.remove(existing.id);
            onDeleted(result, `“${existing.title}” will be removed from the website when you publish.`);
            navigate('/admin');
        } catch (err) {
            onError(err);
            setDeleting(false);
            setConfirmDelete(false);
        }
    };

    if (id && !existing) {
        return (
            <main className="gza-main">
                <Link to="/admin" className="gza-back">← All projects</Link>
                <p className="gza-empty">This project could not be found. It may have been deleted.</p>
            </main>
        );
    }

    return (
        <main className="gza-main">
            <Link to="/admin" className="gza-back" onClick={(e) => { if (dirty && !window.confirm('Leave without saving your changes?')) e.preventDefault(); }}>← All projects</Link>
            <form onSubmit={save} className="gza-editor" noValidate>
                <div className="gza-editor-head">
                    <h1>{existing ? 'Edit project' : 'New project'}</h1>
                    {existing && (
                        <a className="gza-muted-link" href={`/projects/${existing.id}`} target="_blank" rel="noreferrer">View live page</a>
                    )}
                </div>

                <div className="gza-editor-grid">
                    <section className="gza-panel" aria-labelledby="gza-details-h">
                        <h2 id="gza-details-h">Details</h2>
                        <label className="gza-field">
                            <span>Project name <em>required</em></span>
                            <input ref={titleInput} value={fields.title} onChange={(e) => { set('title')(e); if (titleError) setTitleError(''); }} maxLength={150}
                                aria-invalid={Boolean(titleError)} aria-describedby={titleError ? 'gza-title-err' : undefined}
                                placeholder="e.g. Damongo Palace" />
                            {titleError && <span id="gza-title-err" className="gza-error">{titleError}</span>}
                        </label>
                        <label className="gza-field">
                            <span>One-line summary</span>
                            <input value={fields.shortDescription} onChange={set('shortDescription')} maxLength={300}
                                placeholder="Shown under the name at the top of the project page" />
                        </label>
                        <div className="gza-field-row">
                            <label className="gza-field">
                                <span>Location</span>
                                <input value={fields.location} onChange={set('location')} maxLength={120} placeholder="e.g. Tema, Greater Accra" />
                            </label>
                            <label className="gza-field">
                                <span>Client</span>
                                <input value={fields.client} onChange={set('client')} maxLength={120} placeholder="Optional" />
                            </label>
                        </div>
                        <div className="gza-field-row">
                            <label className="gza-field">
                                <span>Year or status</span>
                                <input value={fields.year} onChange={set('year')} maxLength={40} placeholder="e.g. 2025 or In progress" />
                            </label>
                            <label className="gza-field">
                                <span>Duration</span>
                                <input value={fields.duration} onChange={set('duration')} maxLength={60} placeholder="Optional, e.g. 14 months" />
                            </label>
                        </div>
                        <label className="gza-field">
                            <span>Project overview</span>
                            <textarea value={fields.description} onChange={set('description')} rows={8} maxLength={6000}
                                placeholder="What was built, for whom, and anything notable about it. Leave a blank line between paragraphs." />
                        </label>
                        <label className="gza-check">
                            <input type="checkbox" checked={fields.hidden} onChange={set('hidden')} />
                            <span>
                                <strong>Hide from the website</strong>
                                <small>Keeps the project here in the dashboard but takes it off the site.</small>
                            </span>
                        </label>
                    </section>

                    <section className="gza-panel" aria-labelledby="gza-photos-h">
                        <div className="gza-panel-head">
                            <h2 id="gza-photos-h">Photos</h2>
                            <span className="gza-muted">{readyPhotos.length} {readyPhotos.length === 1 ? 'photo' : 'photos'}</span>
                        </div>
                        <div
                            className={`gza-drop ${dragOver ? 'is-over' : ''}`}
                            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                            onDragLeave={() => setDragOver(false)}
                            onDrop={(e) => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files); }}
                        >
                            <p><strong>Drag photos here</strong> or</p>
                            <button type="button" className="gza-btn gza-btn-secondary" onClick={() => fileInput.current?.click()}>Choose photos</button>
                            <p className="gza-muted gza-small">Large phone photos are resized automatically.</p>
                            <input ref={fileInput} type="file" accept="image/*" multiple hidden
                                onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
                        </div>

                        {photos.length > 0 && (
                            <>
                                <p className="gza-muted gza-small">The main photo is used on the project card and at the top of the page. Use the arrows to set the gallery order.</p>
                                <ol className="gza-photos">
                                    {photos.map((p, index) => {
                                        const isMain = p.path && p.path === effectiveMain;
                                        return (
                                            <li key={p.key} className={`gza-photo ${isMain ? 'is-main' : ''} ${p.status === 'error' ? 'is-error' : ''}`}>
                                                <div className="gza-photo-frame">
                                                    {p.status === 'error' ? (
                                                        <span className="gza-photo-empty">Upload failed</span>
                                                    ) : (
                                                        <Photo path={p.path} preview={p.preview} alt={`Photo ${index + 1}`} />
                                                    )}
                                                    {(p.status === 'waiting' || p.status === 'uploading') && (
                                                        <span className="gza-photo-status">{p.status === 'waiting' ? 'Waiting…' : 'Uploading…'}</span>
                                                    )}
                                                    {isMain && <span className="gza-photo-badge">Main photo</span>}
                                                </div>
                                                {p.status === 'error' && <p className="gza-error gza-small">{p.error}</p>}
                                                <div className="gza-photo-actions">
                                                    {isMain ? (
                                                        <span className="gza-photo-mainlabel">Shown first on the site</span>
                                                    ) : (
                                                        <button type="button" className="gza-photo-makemain" onClick={() => setMainImage(p.path)} disabled={!p.path}>Make main</button>
                                                    )}
                                                    <div className="gza-photo-tools">
                                                        <button type="button" className="gza-icon-btn" onClick={() => move(index, -1)} disabled={index === 0} aria-label={`Move photo ${index + 1} earlier`} title="Move earlier"><ChevronLeft size={18} aria-hidden="true" /></button>
                                                        <button type="button" className="gza-icon-btn" onClick={() => move(index, 1)} disabled={index === photos.length - 1} aria-label={`Move photo ${index + 1} later`} title="Move later"><ChevronRight size={18} aria-hidden="true" /></button>
                                                        <button type="button" className="gza-photo-remove" onClick={() => removePhoto(p.key)}
                                                            disabled={p.status === 'uploading'} aria-label={`Remove photo ${index + 1}`}>Remove</button>
                                                    </div>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ol>
                            </>
                        )}
                    </section>
                </div>

                <div className="gza-savebar">
                    {existing ? (
                        <button type="button" className="gza-btn gza-btn-danger-ghost" onClick={() => setConfirmDelete(true)}>Delete project</button>
                    ) : <span />}
                    <div className="gza-savebar-right">
                        <span className="gza-muted gza-small">{uploading ? 'Uploading photos…' : dirty ? 'Unsaved changes' : 'No changes'}</span>
                        <button type="submit" className="gza-btn gza-btn-primary" disabled={saving || uploading}>
                            {saving ? 'Saving…' : 'Save draft'}
                        </button>
                    </div>
                </div>
            </form>

            {confirmDelete && (
                <ConfirmDialog
                    title="Delete this project?"
                    body={<p>“{existing.title}” will be removed from the website when you next publish. If you only want it off the site for now, use “Hide from the website” instead.</p>}
                    confirmLabel="Delete project"
                    danger
                    busy={deleting}
                    onConfirm={doDelete}
                    onCancel={() => setConfirmDelete(false)}
                />
            )}
        </main>
    );
}

/* ---------- app shell ---------- */

export default function AdminApp() {
    const [session, setSession] = useState({ checked: false, loggedIn: false, configured: true });
    const [data, setData] = useState(null);
    const [loadError, setLoadError] = useState('');
    const [toast, setToast] = useState(null);
    const [confirm, setConfirm] = useState(null);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        document.title = 'Projects dashboard | Grandeza';
        const meta = document.querySelector('meta[name="robots"]');
        if (meta) meta.setAttribute('content', 'noindex, nofollow');
        api.session()
            .then((s) => setSession({ checked: true, loggedIn: s.loggedIn, configured: s.configured }))
            .catch(() => setSession({ checked: true, loggedIn: false, configured: true }));
    }, []);

    const handleError = useCallback((err) => {
        if (err.status === 401) { setSession((s) => ({ ...s, loggedIn: false })); setData(null); }
        setToast({ kind: 'error', message: err.message });
    }, []);

    const load = useCallback(async () => {
        setLoadError('');
        try {
            setData(await api.state());
        } catch (err) {
            if (err.status === 401) handleError(err);
            else setLoadError(err.message);
        }
    }, [handleError]);

    useEffect(() => { if (session.loggedIn) load(); }, [session.loggedIn, load]);

    const signOut = async () => {
        try { await api.logout(); } catch { /* ignore */ }
        setData(null);
        setSession((s) => ({ ...s, loggedIn: false }));
    };

    const runConfirmed = async (fn, successMessage) => {
        setBusy(true);
        try {
            const result = await fn();
            setData(result);
            setToast({ kind: 'ok', message: successMessage });
        } catch (err) {
            handleError(err);
        } finally {
            setBusy(false);
            setConfirm(null);
        }
    };

    const askPublish = () => setConfirm({
        title: 'Publish to the website?',
        body: <p>Your {data.changes.length === 1 ? 'change' : `${data.changes.length} changes`} will go live on grandezaconstr.com. The site updates within about two minutes.</p>,
        confirmLabel: 'Publish',
        run: () => runConfirmed(api.publish, 'Published. The website will show the changes within about two minutes.'),
    });
    const askDiscard = () => setConfirm({
        title: 'Discard all drafts?',
        body: <p>Every change that has not been published will be thrown away, including uploaded photos. This cannot be undone.</p>,
        confirmLabel: 'Discard drafts',
        danger: true,
        run: () => runConfirmed(api.discard, 'Drafts discarded. The dashboard now matches the website.'),
    });

    let content;
    if (!session.checked) {
        content = <main className="gza-loading" aria-busy="true">Loading…</main>;
    } else if (!session.loggedIn) {
        content = <SignIn notConfigured={!session.configured} onSignedIn={() => setSession((s) => ({ ...s, loggedIn: true }))} />;
    } else if (!data) {
        content = (
            <>
                <TopBar onSignOut={signOut} />
                <main className="gza-main gza-loading" aria-busy={!loadError}>
                    {loadError ? (
                        <div className="gza-load-error" role="alert">
                            <p>{loadError}</p>
                            <button type="button" className="gza-btn gza-btn-primary" onClick={load}>Try again</button>
                        </div>
                    ) : 'Loading projects…'}
                </main>
            </>
        );
    } else {
        const onSaved = (result, message) => { setData(result); setToast({ kind: 'ok', message }); };
        content = (
            <>
                <TopBar onSignOut={signOut} />
                <Routes>
                    <Route path="/admin" element={<ProjectList data={data} onPublish={askPublish} onDiscard={askDiscard} />} />
                    <Route path="/admin/new" element={<ProjectEditor key="new" data={data} onSaved={onSaved} onDeleted={onSaved} onError={handleError} />} />
                    <Route path="/admin/edit/:id" element={<EditorWithKey data={data} onSaved={onSaved} onError={handleError} />} />
                    <Route path="*" element={<ProjectList data={data} onPublish={askPublish} onDiscard={askDiscard} />} />
                </Routes>
            </>
        );
    }

    return (
        <div className="gza">
            {content}
            <Toast toast={toast} onClose={() => setToast(null)} />
            {confirm && (
                <ConfirmDialog
                    title={confirm.title}
                    body={confirm.body}
                    confirmLabel={confirm.confirmLabel}
                    danger={confirm.danger}
                    busy={busy}
                    onConfirm={confirm.run}
                    onCancel={() => setConfirm(null)}
                />
            )}
        </div>
    );
}

// Remount the editor when switching between projects so its form resets.
function EditorWithKey(props) {
    const { id } = useParams();
    return <ProjectEditor key={id} {...props} onDeleted={props.onSaved} />;
}
