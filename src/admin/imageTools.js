// Resize and re-encode photos in the browser before upload, so phone photos
// (often 5–12 MB) become web-sized JPGs of a few hundred KB.
const MAX_SIDE = 2000;
const MAX_BYTES = 2.6 * 1024 * 1024;

async function decode(file) {
    if ('createImageBitmap' in window) {
        try {
            return await createImageBitmap(file, { imageOrientation: 'from-image' });
        } catch { /* fall back to <img> below */ }
    }
    const url = URL.createObjectURL(file);
    try {
        const img = new Image();
        img.decoding = 'async';
        img.src = url;
        await img.decode();
        return img;
    } finally {
        URL.revokeObjectURL(url);
    }
}

function toBlob(canvas, quality) {
    return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
}

export async function prepareImage(file) {
    let source;
    try {
        source = await decode(file);
    } catch {
        throw new Error(`"${file.name}" could not be opened. Save it as a JPG and try again.`);
    }
    const width = source.width || source.naturalWidth;
    const height = source.height || source.naturalHeight;
    const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    if (source.close) source.close();

    let blob = await toBlob(canvas, 0.84);
    for (const q of [0.74, 0.64]) {
        if (blob && blob.size <= MAX_BYTES) break;
        blob = await toBlob(canvas, q);
    }
    if (!blob || blob.size > MAX_BYTES) throw new Error(`"${file.name}" is too large even after resizing.`);

    const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(',')[1]);
        reader.onerror = () => reject(new Error(`"${file.name}" could not be read.`));
        reader.readAsDataURL(blob);
    });
    return { base64, previewUrl: URL.createObjectURL(blob) };
}
