export const PAPER_COLORS = { cream: '#fcf8ee', rose: '#f8e3e2', sage: '#e9ecdf' };

export function getPrintGeometry(layout = 'strip', count = 4) {
  const width = 760;
  const pad = 40;
  const gap = 22;
  const columns = layout === 'grid' ? 2 : 1;
  const size = (width - pad * 2 - gap * (columns - 1)) / columns;
  const rows = Math.ceil(count / columns);
  return {
    width,
    height: 86 + rows * size + (rows - 1) * gap + 170,
    frames: Array.from({ length: count }, (_, i) => ({
      x: pad + (i % columns) * (size + gap),
      y: 86 + Math.floor(i / columns) * (size + gap), size
    }))
  };
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('This image could not be opened. Try a JPG, PNG or WebP.'));
    img.src = src;
  });
}

export async function importImage(file, maxSide = 960) {
  if (!file.type.startsWith('image/')) throw new Error('Please choose image files.');
  if (file.size > 20 * 1024 * 1024) throw new Error('Choose images smaller than 20 MB.');
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const ratio = Math.min(1, maxSide / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.width * ratio));
    canvas.height = Math.max(1, Math.round(img.height * ratio));
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    // PNG keeps transparent sticker backgrounds intact.
    return canvas.toDataURL(file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png', 0.88);
  } finally { URL.revokeObjectURL(url); }
}

export async function createPhotoPrint({ photos, layout, count, stickers, caption, paper, filter = 'none' }) {
  if (document.fonts?.ready) await document.fonts.ready;
  const geometry = getPrintGeometry(layout, count);
  const canvas = document.createElement('canvas');
  canvas.width = geometry.width;
  canvas.height = geometry.height;
  const ctx = canvas.getContext('2d');
  const { width, height, frames } = geometry;
  ctx.fillStyle = PAPER_COLORS[paper] || PAPER_COLORS.cream;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#744151';
  ctx.textAlign = 'center';
  ctx.font = '500 21px "EB Garamond", Georgia, serif';
  ctx.fillText('THE MUMMA MEMORY CLUB  ·  EST. 1982', width / 2, 52);
  const images = await Promise.all(photos.map((photo) => loadImage(photo.src)));
  frames.forEach((frame, i) => {
    const { x, y, size } = frame;
    ctx.fillStyle = '#e6dfd1';
    ctx.fillRect(x, y, size, size);
    if (images[i]) {
      const img = images[i];
      const side = Math.min(img.width, img.height);
      ctx.save();
      ctx.filter = filter;
      ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, x, y, size, size);
      ctx.restore();
    } else {
      ctx.fillStyle = '#847464';
      ctx.font = 'italic 35px Georgia';
      ctx.fillText(String(i + 1).padStart(2, '0'), width / 2 + (layout === 'grid' ? x + size / 2 - width / 2 : 0), y + size / 2);
      ctx.font = '20px Georgia';
      ctx.fillText('a little moment goes here', x + size / 2, y + size / 2 + 38, size - 20);
    }
  });
  ctx.fillStyle = '#743748';
  ctx.font = '700 52px "Caveat", cursive';
  ctx.fillText(caption.trim() || 'Love you, Mumma', width / 2, height - 86, width - 80);
  ctx.fillStyle = '#79634f';
  ctx.font = '21px "EB Garamond", Georgia, serif';
  ctx.fillText('8 DECEMBER 2026  ·  YOU & ME, ALWAYS', width / 2, height - 40);
  const stickerImages = await Promise.all(stickers.map((item) => loadImage(item.src)));
  stickers.forEach((item, i) => {
    const size = width * item.size / 100;
    const img = stickerImages[i];
    const scale = size / Math.max(img.width, img.height);
    ctx.save();
    ctx.translate(width * item.x / 100, height * item.y / 100);
    ctx.rotate(item.rotation * Math.PI / 180);
    ctx.drawImage(img, -img.width * scale / 2, -img.height * scale / 2, img.width * scale, img.height * scale);
    ctx.restore();
  });
  return canvas.toDataURL('image/png');
}
