// Jednorazowy generator ikon PNG z plików SVG (rasteryzacja przez sharp).
// Wygenerowane PNG-i są commitowane do repo, więc CI tego nie uruchamia.
// Aby przegenerować lokalnie: `npm i -D sharp` a potem `node scripts/gen-icons.mjs`.
import sharp from 'sharp'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'icons')

const jobs = [
  { src: 'icon.svg', out: 'icon-192.png', size: 192 },
  { src: 'icon.svg', out: 'icon-512.png', size: 512 },
  { src: 'icon-maskable.svg', out: 'icon-maskable-512.png', size: 512 },
]

for (const j of jobs) {
  await sharp(join(dir, j.src))
    .resize(j.size, j.size)
    .png()
    .toFile(join(dir, j.out))
  console.log('OK ->', j.out, j.size + 'px')
}
