// Outils communs aux vérifications : serveur statique local, navigateur, génération.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

export const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg',
  '.png': 'image/png', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml',
};

/** Sert un dossier sur 127.0.0.1 (port libre choisi par le système). */
export function servir(dossier) {
  const base = path.resolve(dossier);
  const serveur = http.createServer((req, res) => {
    const chemin = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let fichier = path.resolve(base, '.' + chemin);
    if (!fichier.startsWith(base)) { res.writeHead(403).end(); return; }
    if (fs.existsSync(fichier) && fs.statSync(fichier).isDirectory()) fichier = path.join(fichier, 'index.html');
    if (!fs.existsSync(fichier)) { res.writeHead(404).end('404'); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(fichier)] ?? 'application/octet-stream' });
    fs.createReadStream(fichier).pipe(res);
  });
  return new Promise((ok) => serveur.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${serveur.address().port}/`, fermer: () => serveur.close() })));
}

/** Lance Chrome (ou Edge) installé. Chemin personnalisable : CHROME_PATH. */
export function navigateur() {
  const candidats = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean);
  const executablePath = candidats.find((c) => fs.existsSync(c));
  if (!executablePath) throw new Error('Aucun Chrome/Edge trouvé : définissez CHROME_PATH.');
  return chromium.launch({ executablePath });
}

/** Génère une variante du site (données de test) dans un dossier de sortie. */
export function generer(donnees, sortie) {
  const r = spawnSync(process.execPath, ['build.mjs', '--donnees', donnees, '--sortie', sortie], { cwd: racine, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
  return { sortie: r.stdout, avertissements: r.stderr };
}

/** Petit rapport lisible. */
export function rapport(titre) {
  const lignes = [];
  let echecs = 0;
  return {
    ok(cond, message, detail = '') {
      if (!cond) echecs++;
      lignes.push(`${cond ? '  ✓' : '  ✗'} ${message}${detail ? ` — ${detail}` : ''}`);
    },
    section(nom) { lignes.push(`\n${nom}`); },
    fin() {
      console.log(`\n${titre}\n${'='.repeat(titre.length)}${lignes.join('\n')}\n\n${echecs ? `✗ ${echecs} échec(s)` : '✓ Tout est conforme'}`);
      return echecs;
    },
  };
}
