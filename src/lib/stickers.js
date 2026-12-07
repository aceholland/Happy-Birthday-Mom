function sticker(body) {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">${body}</svg>`
  );
}

export const STICKERS = [
  { name: 'Little camera', src: sticker('<g transform="rotate(-8 80 80)" stroke="#fffaf1" stroke-width="9" stroke-linejoin="round"><path d="M18 47h32l10-15h40l10 15h32v83H18z" fill="#92364a"/><circle cx="80" cy="89" r="29" fill="#f6dab3"/><circle cx="80" cy="89" r="16" fill="#404c49"/><path d="M29 59h21v12H29z" fill="#f6dab3"/></g>') },
  { name: 'Love heart', src: sticker('<path d="M80 135C-9 79 22 10 66 40L80 53l14-13c44-30 75 39-14 95z" fill="#b64f65" stroke="#fffaf1" stroke-width="9"/><path d="M42 59q-12 13 0 27" fill="none" stroke="#eebdc2" stroke-width="7" stroke-linecap="round"/>') },
  { name: 'Pressed daisy', src: sticker('<g stroke="#fffaf1" stroke-width="6"><ellipse cx="80" cy="43" rx="17" ry="29" fill="#f4c8bd"/><ellipse cx="80" cy="117" rx="17" ry="29" fill="#f4c8bd"/><ellipse cx="43" cy="80" rx="29" ry="17" fill="#f4c8bd"/><ellipse cx="117" cy="80" rx="29" ry="17" fill="#f4c8bd"/><ellipse cx="54" cy="54" rx="17" ry="28" transform="rotate(-45 54 54)" fill="#f4c8bd"/><ellipse cx="106" cy="106" rx="17" ry="28" transform="rotate(-45 106 106)" fill="#f4c8bd"/><ellipse cx="106" cy="54" rx="17" ry="28" transform="rotate(45 106 54)" fill="#f4c8bd"/><ellipse cx="54" cy="106" rx="17" ry="28" transform="rotate(45 54 106)" fill="#f4c8bd"/><circle cx="80" cy="80" r="23" fill="#d5a64e"/></g>') },
  { name: 'Golden sparkles', src: sticker('<g fill="#c9994c" stroke="#fffaf1" stroke-width="5" stroke-linejoin="round"><path d="M65 19l14 37 38 14-38 14-14 38-14-38-38-14 38-14z"/><path d="M127 97l7 19 19 7-19 7-7 19-7-19-19-7 19-7z"/></g>') },
  { name: 'Pink bow', src: sticker('<g fill="#e6a8ae" stroke="#fffaf1" stroke-width="7" stroke-linejoin="round"><path d="M77 73Q10 6 16 64q-4 61 60 24L49 143l29-9 12-45 19 49 30 4-34-57q54 26 42-25 5-55-61 13z"/><ellipse cx="82" cy="80" rx="14" ry="17" fill="#a54b5b"/></g>') },
  { name: 'For Mumma stamp', src: sticker('<path d="M16 34h128v93H16z" fill="#f4dfba" stroke="#fffaf1" stroke-width="10"/><path d="M23 41h114v79H23z" fill="none" stroke="#94445b" stroke-width="2" stroke-dasharray="4 4"/><text x="80" y="68" fill="#94445b" text-anchor="middle" font-family="Georgia" font-size="13">WITH LOVE</text><text x="80" y="98" fill="#94445b" text-anchor="middle" font-family="Georgia" font-style="italic" font-size="25">Mumma</text>') }
];
