// Captures pleine page après chargement des polices et de toutes les images,
// diaporama arrêté sur la première photo.
//   node tests/captures.mjs [--url http://127.0.0.1:4174/]
// → apercu-mobile-390.png (fenêtre 390 px, densité 2×) et apercu-desktop-1440.png (1440 px, 1×)
import path from 'node:path';
import { servir, navigateur, racine } from './outils.mjs';

const i = process.argv.indexOf('--url');
const serveur = i > -1 ? { url: process.argv[i + 1], fermer() {} } : await servir(path.join(racine, 'dist'));
const browser = await navigateur();

for (const [nom, largeur, hauteur, densite, mobile] of [
  ['apercu-mobile-390.png', 390, 844, 2, true],
  ['apercu-desktop-1440.png', 1440, 900, 1, false],
]) {
  const ctx = await browser.newContext({ viewport: { width: largeur, height: hauteur }, deviceScaleFactor: densite, isMobile: mobile, hasTouch: mobile });
  const page = await ctx.newPage();
  await page.clock.install();
  await page.goto(serveur.url, { waitUntil: 'networkidle' });
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 50); // plus aucune minuterie : photo 1
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (const im of document.images) im.loading = 'eager';
    await Promise.all([...document.images].map((im) => (im.complete && im.naturalWidth ? 0 : new Promise((ok) => { im.onload = im.onerror = ok; }))));
    // Animations d’ouverture terminées (le lent zoom et le trait de progression continuent).
    await Promise.all(document.getAnimations().filter((a) => !['lent-zoom', 'progression'].includes(a.animationName)).map((a) => a.finished.catch(() => 0)));
  });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(racine, nom), fullPage: true });
  console.log(`✓ ${nom}`);
  await ctx.close();
}
await browser.close();
serveur.fermer();
