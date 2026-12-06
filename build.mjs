// Génère le site statique dans dist/ à partir de src/ et du fichier de données.
//
//   node build.mjs                                   → dist/ avec src/donnees-lylylocks.js
//   node build.mjs --donnees chemin.js --sortie dir  → variante (utilisé par les tests)
//
// Aucune dépendance : Node 18+ suffit.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { t, echapper, insecable, remplir } from './src/js/texte.js';
import { resoudreReservation } from './src/js/reservation.js';

const racine = path.dirname(fileURLToPath(import.meta.url));
const arg = (nom, defaut) => {
  const i = process.argv.indexOf(nom);
  return i > -1 ? process.argv[i + 1] : defaut;
};
const fichierDonnees = path.resolve(racine, arg('--donnees', 'src/donnees-lylylocks.js'));
const sortie = path.resolve(racine, arg('--sortie', 'dist'));
const src = path.join(racine, 'src');

const { default: d } = await import(pathToFileURL(fichierDonnees).href);
const resolution = resoudreReservation(d.reservation);
if (resolution.avertissement) console.warn(`⚠ ${resolution.avertissement}`);

const services = d.prestations.groupes.flatMap((g) => g.services);
const ids = new Set();
for (const s of services) {
  if (!s.id || ids.has(s.id)) throw new Error(`Identifiant de prestation manquant ou en double : « ${s.id} »`);
  ids.add(s.id);
}

const NOMBRES = ['zéro', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze'];
const nomCanal = resolution.canal?.nom ?? '';

// ---------- Galerie : chemins, catégories, références ----------
const R = d.realisations;
const categories = new Map(R.categories.map((c) => [c.id, c]));
const photos = R.photos.map((ph) => ({
  ...ph,
  src: ph.src ?? `${R.dossier}/${ph.id}.jpg`,
  largeur: ph.largeur ?? 206,
  hauteur: ph.hauteur ?? 206,
}));
const parId = new Map();
for (const ph of photos) {
  if (!ph.id || parId.has(ph.id)) throw new Error(`Identifiant de photo manquant ou en double : « ${ph.id} »`);
  if (!categories.has(ph.categorie)) throw new Error(`Catégorie inconnue pour « ${ph.id} » : « ${ph.categorie} »`);
  if (!ph.alt || !ph.legende) throw new Error(`Texte alternatif ou légende manquant : « ${ph.id} »`);
  if (!fs.existsSync(path.join(src, ph.src))) throw new Error(`Image introuvable : ${ph.src}`);
  parId.set(ph.id, ph);
}
const photo = (id, ou) => {
  if (!parId.has(id)) throw new Error(`${ou} : photo inconnue « ${id} »`);
  return parId.get(id);
};

// ---------- Blocs HTML ----------
const logo = (taille, classe) => `<picture>
          <source srcset="${d.marque.logo.webp}" type="image/webp">
          <img class="${classe}" src="${d.marque.logo.png}" width="${d.marque.logo.largeur}" height="${d.marque.logo.hauteur}" alt="${t(d.marque.logo.alt)}" style="--taille:${taille}">
        </picture>`;

// Diaporama de l’ouverture : 3 photos 1672 × 941 en fondu enchaîné (décoratives : alt="").
// Sur un écran en hauteur, l’image est recadrée sur sa hauteur : on vise alors la plus grande.
const A = d.accueil;
const dossierOuverture = 'images/ouverture';
for (const dia of A.diapositives) {
  for (const f of ['800.webp', '1200.webp', '1672.webp', '800.jpg', '1672.jpg']) {
    if (!fs.existsSync(path.join(src, dossierOuverture, `${dia.nom}-${f}`))) throw new Error(`Image d’ouverture introuvable : ${dia.nom}-${f}`);
  }
}
const taillesOuverture = '(orientation: portrait) 1672px, 100vw';
const diapositives = A.diapositives
  .map((dia, i) => {
    const b = `${dossierOuverture}/${dia.nom}`;
    return `<div class="diapositive${i === 0 ? ' est-active' : ''}" style="--position: ${dia.position ?? '75% 30%'}">
          <picture>
            <source type="image/webp" srcset="${b}-800.webp 800w, ${b}-1200.webp 1200w, ${b}-1672.webp 1672w" sizes="${taillesOuverture}">
            <img src="${b}-1672.jpg" srcset="${b}-800.jpg 800w, ${b}-1672.jpg 1672w" sizes="${taillesOuverture}" width="1672" height="941" alt="" fetchpriority="${i === 0 ? 'high' : 'low'}" decoding="async">
          </picture>
        </div>`;
  })
  .join('\n        ');
const pointsDiaporama = A.diapositives
  .map((dia, i) => `<button type="button" class="diaporama-point" data-index="${i}" aria-label="Photo ${i + 1} sur ${A.diapositives.length}"${i === 0 ? ' aria-current="true"' : ''}><span></span></button>`)
  .join('\n          ');

const pastilles = `<span class="pastilles" aria-hidden="true">${d.accueil.pastilles
  .map((id) => photo(id, 'accueil.pastilles'))
  .map((ph) => `<img src="${ph.src}" width="${ph.largeur}" height="${ph.hauteur}" alt="" decoding="async">`)
  .join('')}</span>`;

const iconeHorloge = `<svg class="icone" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M8 4.6V8l2.3 1.5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>`;
const iconeCoche = `<svg class="icone" viewBox="0 0 16 16" focusable="false"><path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const iconeFleche = `<svg class="icone icone-droite" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2.5 8h10M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const groupes = d.prestations.groupes
  .map((g) => {
    const v = g.photo ? photo(g.photo, `Vignette du groupe ${g.id}`) : null;
    return `<section class="groupe" aria-labelledby="groupe-${g.id}">
            <div class="groupe-tete">${
              v ? `\n              <img class="groupe-vignette" src="${v.src}" width="${v.largeur}" height="${v.hauteur}" alt="${t(v.alt)}" loading="lazy" decoding="async">` : ''
            }
              <h3 class="groupe-titre" id="groupe-${g.id}">${t(g.titre)}</h3>
            </div>
            <ul class="liste-prestations" role="list">
${g.services
  .map(
    (s) => `              <li class="prestation" id="prestation-${s.id}">
                <h4 class="prestation-nom">${t(s.nom)}</h4>
                <p class="prestation-desc">${t(s.description)}</p>
                <p class="prestation-duree">${iconeHorloge}<span class="sr-only">Durée estimée${' '}: </span><span class="duree">${echapper(insecable(s.duree))}</span></p>${
                  d.prestations.afficherPrix && s.prix ? `\n                <p class="prestation-prix">${t(s.prix)}</p>` : ''
                }
                <a class="bouton bouton-contour bouton-compact" href="#rendez-vous" data-choisir="${s.id}">Choisir<span class="sr-only"> ${t(s.nom)}</span>${iconeFleche}</a>
              </li>`
  )
  .join('\n')}
            </ul>
          </section>`;
  })
  .join('\n          ');

// Chaque photo est un lien vers l’image (sans JavaScript) ; galerie.js l’ouvre dans la visionneuse,
// en parcourant la collection qui la contient ([data-collection]).
const tuile = (ph, classe, interieur = '') => `<a class="tuile ${classe}" href="${ph.grand ?? ph.src}" data-largeur="${ph.grandLargeur ?? ph.largeur}" data-hauteur="${ph.grandHauteur ?? ph.hauteur}" data-legende="${t(ph.legende)}"${ph.avantApres ? ' data-avant-apres' : ''}>
              <img src="${ph.src}" width="${ph.largeur}" height="${ph.hauteur}" alt="${t(ph.alt)}" loading="lazy" decoding="async">${interieur}
            </a>`;

const listeAvantApres = photos.filter((ph) => ph.avantApres);
const avantApres = listeAvantApres
  .map(
    (ph, i) => `<li class="avap">
            ${tuile(ph, 'avap-tuile', `
              <span class="avap-etiquette avap-avant" aria-hidden="true">Avant</span>
              <span class="avap-etiquette avap-apres" aria-hidden="true">Après</span>`)}
            <p class="avap-legende"><span class="avap-numero" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>${t(ph.legende)}</p>
          </li>`
  )
  .join('\n          ');

const fleche = (sens) =>
  `<svg class="icone" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="${sens < 0 ? 'M10 3.5 5.5 8l4.5 4.5' : 'M6 3.5 10.5 8 6 12.5'}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const rangees = R.categories
  .map((c) => ({ c, liste: photos.filter((ph) => !ph.avantApres && ph.categorie === c.id) }))
  .filter(({ liste }) => liste.length)
  .map(
    ({ c, liste }) => `<section class="rangee" aria-labelledby="rangee-${c.id}">
            <div class="rangee-tete">
              <h3 class="rangee-titre" id="rangee-${c.id}">${t(c.libelle)}</h3>
              <p class="rangee-compte">${liste.length}&nbsp;photo${liste.length > 1 ? 's' : ''}</p>
              <div class="rangee-fleches" hidden>
                <button type="button" class="rangee-fleche" data-sens="-1" aria-controls="piste-${c.id}" aria-label="${t(`Photos précédentes : ${c.libelle}`)}">${fleche(-1)}</button>
                <button type="button" class="rangee-fleche" data-sens="1" aria-controls="piste-${c.id}" aria-label="${t(`Photos suivantes : ${c.libelle}`)}">${fleche(1)}</button>
              </div>
            </div>
            <ul class="piste" id="piste-${c.id}" role="list" data-collection="${c.id}" data-nom="${t(c.libelle)}">
${liste.map((ph) => `              <li class="piste-item">
            ${tuile(ph, 'piste-tuile', `
              <span class="tuile-legende" aria-hidden="true">${t(ph.legende)}</span>`)}
              </li>`).join('\n')}
            </ul>
          </section>`
  )
  .join('\n          ');

const optionsPrestations = d.prestations.groupes
  .map(
    (g) => `<div class="options-groupe" role="group" aria-labelledby="options-${g.id}">
                <p class="options-groupe-titre" id="options-${g.id}">${t(g.titre)}</p>
                <div class="options-grille">
${g.services
  .map(
    (s) => `                <label class="option-prestation">
                  <input type="radio" name="prestation" value="${s.id}">
                  <span class="option-texte">
                    <span class="option-nom">${t(s.nom)}</span>
                    <span class="option-duree">${iconeHorloge}${echapper(insecable(s.duree))}</span>
                  </span>
                  <span class="option-coche" aria-hidden="true">${iconeCoche}</span>
                </label>`
  )
  .join('\n')}
                </div>
              </div>`
  )
  .join('\n              ');

const optionsMoments = d.reservation.moments
  .map(
    (m, i) => `<label class="option-moment">
                  <input type="radio" name="moment" value="${m.id}"${i === 0 ? ' checked' : ''}>
                  <span class="option-coche" aria-hidden="true">${iconeCoche}</span>
                  <span>${t(m.libelle)}</span>
                </label>`
  )
  .join('\n                ');

const actionReservation =
  resolution.mode === 'demo'
    ? `<button type="submit" form="form-rdv" class="bouton bouton-plein bouton-large" id="action-rdv">${t(resolution.libelleAction)}${iconeFleche}</button>`
    : `<a class="bouton bouton-plein bouton-large" id="action-rdv" href="#champ-prestation">${t(resolution.libelleAction)}${iconeFleche}</a>`;

const infoMode = remplir(d.reservation.textes.infoMode[resolution.mode], { canal: resolution.canal?.court ?? '' });
const infos = [
  ['Adresse', t(d.infos.adresse)],
  ['Horaires', t(d.infos.horaires)],
  ['Téléphone', echapper(insecable(d.infos.telephone))],
  ['E-mail', t(d.infos.email)],
  ['Rendez-vous', t(infoMode)],
]
  .map(([dt, dd]) => `<div class="info"><dt>${dt}</dt><dd>${dd}</dd></div>`)
  .join('\n          ');

const blocs = {
  logo: logo('var(--logo-entete)', 'marque-logo'),
  'logo-pied': logo('3.5rem', 'marque-logo'),
  'icone-fleche': iconeFleche,
  'etiquette-apercu': d.apercu?.actif ? `<p class="etiquette-apercu">${t(d.apercu.libelle)}</p>` : '',
  'logo-ticket': logo('2.5rem', 'marque-logo'),
  diapositives,
  'points-diaporama': pointsDiaporama,
  'titre-accueil': d.accueil.titre
    .map((l) => `<span class="ligne">${t(l).replace(/\*(.+?)\*/g, '<em>$1</em>')}</span>`)
    .join(' '),
  pastilles,
  'groupes-prestations': groupes,
  'avant-apres': avantApres,
  rangees,
  'mode-reservation': resolution.mode,
  'texte-reservation': t(remplir(d.reservation.textes[resolution.mode], { canal: nomCanal })),
  'aide-prestation': t(`Choisissez-en une parmi les ${NOMBRES[services.length] ?? services.length} proposées.`),
  'options-prestations': optionsPrestations,
  'options-moments': optionsMoments,
  'action-reservation': actionReservation,
  infos,
  // Données utilisées par la page (même source que le catalogue ci-dessus).
  'donnees-json': JSON.stringify({ prestations: d.prestations, reservation: d.reservation }).replace(/</g, '\\u003c'),
};

// ---------- Gabarit ----------
const valeur = (chemin) => chemin.split('.').reduce((o, k) => (o == null ? o : o[k]), d);
let html = fs.readFileSync(path.join(src, 'index.html'), 'utf8');
html = html.replace(/\{\{\{([\w-]+)\}\}\}/g, (m, cle) => {
  if (!(cle in blocs)) throw new Error(`Bloc inconnu : ${cle}`);
  return blocs[cle];
});
html = html.replace(/\{\{([\w.]+)\}\}/g, (m, chemin) => {
  const v = valeur(chemin);
  if (v == null) throw new Error(`Valeur manquante : ${chemin}`);
  return t(v);
});

// ---------- Écriture ----------
fs.rmSync(sortie, { recursive: true, force: true });
fs.mkdirSync(sortie, { recursive: true });
fs.writeFileSync(path.join(sortie, 'index.html'), html);
for (const dossier of ['css', 'js', 'images', 'fonts']) {
  fs.cpSync(path.join(src, dossier), path.join(sortie, dossier), { recursive: true });
}

const taille = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? taille(path.join(dir, e.name)) : fs.statSync(path.join(dir, e.name)).size), 0);
console.log(`✓ ${path.relative(racine, sortie) || '.'} généré — mode « ${resolution.mode} », ${services.length} prestations, ${photos.length} photos (${listeAvantApres.length} avant · après), ${A.diapositives.length} diapositives, ${(taille(sortie) / 1024).toFixed(0)} Ko`);
