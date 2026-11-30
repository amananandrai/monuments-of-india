// Shrinks each home view (assets/views/<id>.png, 800 x 450) to the small picture the map's
// tooltip shows: assets/thumbs/<id>.jpg, 320 x 180, about 10 KB. The site loads one only when its
// pin is pointed at.
//   node make-thumbs.mjs [id ...]      no ids: every monument that has a view
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openPage } from './lib/browser.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VIEWS = path.join(ROOT, 'assets/views'), OUT = path.join(ROOT, 'assets/thumbs');
const W = 320, H = 180, QUALITY = 0.72;
const asked = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const ids = (asked.length ? asked : fs.readdirSync(VIEWS).filter((f) => f.endsWith('.png')).map((f) => f.slice(0, -4)))
  .filter((id) => /^[a-z0-9-]+$/.test(id) && fs.existsSync(path.join(VIEWS, `${id}.png`)));
fs.mkdirSync(OUT, { recursive: true });
const page = await openPage();
for (const id of ids) {
  const data = await page.run(`
    const img = new Image();
    img.src = '/assets/views/' + args.id + '.png';
    await img.decode();
    const c = document.createElement('canvas');
    c.width = args.W; c.height = args.H;
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    // Cover the frame: a view of another shape is cropped about its middle, not squeezed.
    const k = Math.max(args.W / img.naturalWidth, args.H / img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k;
    g.drawImage(img, (args.W - w) / 2, (args.H - h) / 2, w, h);
    return c.toDataURL('image/jpeg', args.QUALITY).split(',')[1];`, { id, W, H, QUALITY });
  fs.writeFileSync(path.join(OUT, `${id}.jpg`), Buffer.from(data, 'base64'));
}
await page.close();
console.log(`${ids.length} thumbnail${ids.length === 1 ? '' : 's'} written to assets/thumbs.`);
