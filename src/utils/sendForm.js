// Sends website forms to the company inbox through FormSubmit (formsubmit.co).
// The first message ever sent triggers an "Activate Form" email to this address;
// once that link is clicked, every submission arrives as a normal email.
export const FORM_INBOX = 'admin@grandezaconstr.com';
const ENDPOINT = `https://formsubmit.co/ajax/${FORM_INBOX}`;

export async function sendForm(subject, fields, replyTo) {
    const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
            _subject: subject,
            _template: 'table',
            _captcha: 'false',
            ...(replyTo ? { _replyto: replyTo } : {}),
            ...fields,
        }),
    });
    let data = {};
    try { data = await res.json(); } catch { /* non-JSON reply */ }
    if (!res.ok || String(data.success) !== 'true') {
        throw new Error(data.message || `Form service replied ${res.status}`);
    }
    return data;
}
