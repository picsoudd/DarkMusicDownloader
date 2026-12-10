const fs = require('fs');
const sharp = require('sharp');
const pngToIco = require('png-to-ico');

const html = fs.readFileSync('index.html', 'utf8');
// Read the image from the actual profile element, regardless of attribute order.
const tag = html.match(/<img\\b(?=[^>]*\\bid=["']avatar["'])[^>]*>/i);
if (!tag) throw new Error('Balise de photo de profil #avatar introuvable.');
const src = tag[0].match(/\\bsrc=["']data:image\\/([a-zA-Z0-9.+-]+);base64,([^"']+)["']/i);
if (!src) throw new Error('La photo par défaut doit être intégrée en base64 dans index.html.');
const image = Buffer.from(src[2].replace(/\\s/g, ''), 'base64');
if (image.length < 100) throw new Error('La photo par défaut est vide ou invalide.');

(async () => {
  const metadata = await sharp(image).metadata();
  if (!metadata.width || !metadata.height) throw new Error('Image de profil illisible.');
  await sharp(image).resize(256, 256, { fit: 'contain', background: { r: 12, g: 7, b: 22, alpha: 1 } }).png().toFile('icon.png');
  fs.writeFileSync('icon.ico', await pngToIco('icon.png'));
  // Validate both generated icon files before packaging.
  const iconMeta = await sharp('icon.png').metadata();
  if (iconMeta.width !== 256 || iconMeta.height !== 256) throw new Error('Icône PNG invalide.');
  if (fs.statSync('icon.ico').size < 1000) throw new Error('Icône ICO invalide.');
  console.log('Profile image and application icons validated:', metadata.format, metadata.width + 'x' + metadata.height);
})().catch(err => { console.error(err); process.exit(1); });
