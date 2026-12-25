// Small client for /api/admin
export class ApiError extends Error {
    constructor(status, message) { super(message); this.status = status; }
}

async function call(action, { method = 'GET', body } = {}) {
    let response;
    try {
        response = await fetch(`/api/admin?a=${action}`, {
            method,
            credentials: 'same-origin',
            headers: method === 'POST' ? { 'Content-Type': 'application/json', 'X-Gz-Admin': '1' } : {},
            body: body ? JSON.stringify(body) : undefined,
        });
    } catch {
        throw new ApiError(0, 'Could not reach the server. Check your internet connection and try again.');
    }
    let data = {};
    try { data = await response.json(); } catch { /* non-JSON error page */ }
    if (!response.ok) {
        const fallback = response.status === 413
            ? 'That photo is too large to upload.'
            : 'Something went wrong. Try again.';
        throw new ApiError(response.status, data.error || fallback);
    }
    return data;
}

export const api = {
    session: () => call('session'),
    login: (password) => call('login', { method: 'POST', body: { password } }),
    logout: () => call('logout', { method: 'POST' }),
    state: () => call('state'),
    upload: (folder, data) => call('upload', { method: 'POST', body: { folder, data } }),
    save: (id, project, newImages) => call('save', { method: 'POST', body: { id, project, newImages } }),
    remove: (id) => call('remove', { method: 'POST', body: { id } }),
    publish: () => call('publish', { method: 'POST' }),
    discard: () => call('discard', { method: 'POST' }),
};

// Photos that exist only in the drafts are served through the API until published.
export const draftImageUrl = (path) => `/api/admin?a=image&path=${encodeURIComponent(path)}`;
