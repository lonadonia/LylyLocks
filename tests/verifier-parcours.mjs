// Vérifie le site généré (dist/) dans Chrome : rendu aux 5 largeurs, contenus,
// ancres, diaporama d’ouverture, rangées de photos, avant · après, visionneuse,
// les 7 « Choisir », parcours par l’en-tête au toucher et au clavier, absence de
// requête sortante pendant la simulation.
//
//   node tests/verifier-parcours.mjs                       (sert dist/ lui-même)
//   node tests/verifier-parcours.mjs --url http://127.0.0.1:4174/
import path from 'node:path';
import { servir, navigateur, rapport, racine } from './outils.mjs';
import donnees from '../src/donnees-lylylocks.js';

const i = process.argv.indexOf('--url');
const serveur = i > -1 ? { url: process.argv[i + 1], fermer() {} } : await servir(path.join(racine, 'dist'));
const URL_SITE = serveur.url;
const r = rapport(`Vérification du parcours — ${URL_SITE}`);
const services = donnees.prestations.groupes.flatMap((g) => g.services);
const photos = donnees.realisations.photos;
const avantApres = photos.filter((ph) => ph.avantApres);
// Rangées : une par catégorie, photos « avant · après » exclues, dans l’ordre des données.
const rangees = donnees.realisations.categories
  .map((c) => ({ ...c, photos: photos.filter((ph) => !ph.avantApres && ph.categorie === c.id) }))
  .filter((c) => c.photos.length);
const diapositives = donnees.accueil.diapositives;
const DUREE = donnees.accueil.dureeDiapositive;
const norm = (s) => String(s ?? '').replace(/[  ]/g, ' ').replace(/\s+/g, ' ').trim();
const LARGEURS = [[360, 740], [390, 844], [430, 932], [768, 1024], [1440, 900]];

const browser = await navigateur();

async function ouvrir(largeur, hauteur, options = {}) {
  const tactile = largeur < 700 && options.tactile !== false;
  const ctx = await browser.newContext({
    viewport: { width: largeur, height: hauteur }, deviceScaleFactor: tactile ? 3 : 1,
    isMobile: tactile, hasTouch: tactile, reducedMotion: options.reducedMotion ?? 'no-preference', locale: 'fr-FR',
  });
  const page = await ctx.newPage();
  if (options.horloge) await page.clock.install(); // minuteries du diaporama pilotées par le test
  const journal = { erreurs: [], requetes: [] };
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && journal.erreurs.push(`${m.type()} : ${m.text()}`));
  page.on('pageerror', (e) => journal.erreurs.push(`exception : ${e.message}`));
  page.on('requestfailed', (q) => journal.erreurs.push(`échec : ${q.url()}`));
  page.on('response', (q) => q.status() >= 400 && journal.erreurs.push(`HTTP ${q.status()} : ${q.url()}`));
  page.on('request', (q) => journal.requetes.push(q.url()));
  await page.goto(URL_SITE, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  return { ctx, page, journal, tactile };
}

const stabiliser = (page) =>
  page.evaluate(() => new Promise((ok) => {
    let y = -1, n = 0;
    const tick = () => { if (scrollY === y) { if (++n > 4) return ok(); } else { y = scrollY; n = 0; } requestAnimationFrame(tick); };
    tick();
  }));

const visibleSousEntete = (page, selecteur) =>
  page.evaluate((s) => {
    const e = document.querySelector(s).getBoundingClientRect();
    const h = document.querySelector('.entete').getBoundingClientRect().bottom;
    return e.top >= h - 1 && e.bottom <= innerHeight + 1;
  }, selecteur);

const appuyer = (env, selecteur) => (env.tactile ? env.page.tap(selecteur) : env.page.click(selecteur));

// ---------------------------------------------------------------- Contenu
{
  r.section('Contenu et étiquettes (version servie)');
  const { ctx, page } = await ouvrir(1440, 900);
  const c = await page.evaluate(() => ({
    lang: document.documentElement.lang,
    titre: document.title,
    h1: document.querySelector('h1').textContent,
    nav: [...document.querySelectorAll('.entete a')].map((a) => a.textContent.trim().replace(/\s+/g, ' ')),
    h2: [...document.querySelectorAll('h2')].map((h) => h.textContent.trim()),
    lignes: document.querySelectorAll('.prestation').length,
    choisir: [...document.querySelectorAll('[data-choisir]')].map((a) => a.textContent.trim()),
    etiquettes: [...document.querySelectorAll('body *')].filter((e) => e.children.length === 0 && e.textContent.includes('Données fictives')).length,
    liensContact: document.querySelectorAll('a[href^="tel:"], a[href^="mailto:"]').length,
    infos: [...document.querySelectorAll('.info')].map((d) => d.textContent.trim().replace(/\s+/g, ' ')),
    images: [...document.images].map((im) => ({ alt: im.alt, w: im.getAttribute('width'), h: im.getAttribute('height'), lazy: im.loading, src: im.getAttribute('src'), decor: !!im.closest('[aria-hidden="true"]') })),
    diapos: [...document.querySelectorAll('.diapositive img')].map((im) => ({ lazy: im.loading, prio: im.getAttribute('fetchpriority'), alt: im.alt, decor: !!im.closest('[aria-hidden="true"]') })),
    galerieLazy: [...document.querySelectorAll('.piste img, .avap img')].every((im) => im.loading === 'lazy'),
    collections: Object.fromEntries([...document.querySelectorAll('[data-collection]')].map((c) => [c.dataset.collection, [...c.querySelectorAll('a.tuile')].map((a) => a.getAttribute('href'))])),
    etiquettesAvap: [...document.querySelectorAll('.avap')].map((li) => li.querySelector('.avap-avant')?.textContent + '/' + li.querySelector('.avap-apres')?.textContent),
    action: document.querySelector('#action-rdv').textContent.trim(),
    hero: document.querySelector('.hero-texte .bouton').textContent.trim(),
  }));
  r.ok(c.lang === 'fr', 'Langue du document : fr');
  r.ok(c.titre === 'LylyLocks — Coiffure et entretien des locks', 'Titre de la page', c.titre);
  r.ok(norm(c.h1) === 'Coiffure et entretien des locks', 'Titre principal', norm(c.h1));
  r.ok(c.hero === 'Voir les prestations', 'Action principale « Voir les prestations »');
  r.ok(['Prestations', 'Avant · après', 'Réalisations'].every((n) => c.nav.some((x) => x.includes(n))) && c.nav.some((x) => x.includes('Prendre rendez-vous')), 'Navigation : Prestations, Avant · après, Réalisations, Prendre rendez-vous', c.nav.join(' | '));
  r.ok(['Prestations', 'Avant · après', 'Réalisations', 'Rendez-vous', 'Informations pratiques'].every((h) => c.h2.includes(h)), 'Sections', c.h2.join(' | '));
  r.ok(c.lignes === 7 && c.choisir.length === 7 && c.choisir.every((t) => t.startsWith('Choisir')), '7 lignes avec « Choisir »');
  r.ok(c.etiquettes === 1, 'Une seule étiquette « Aperçu · Données fictives »');
  r.ok(c.action === 'Simuler la demande', 'Mode démo : « Simuler la demande »');
  r.ok(c.liensContact === 0, 'Coordonnées fictives en texte simple (aucun lien tel:/mailto:)');
  r.ok(['12, rue de l’Atelier · Ville Démo', 'Du mardi au samedi, de 10 h à 19 h', '+33 6 XX XX XX XX', 'bonjour@lylylocks.example', 'Simulation sur la page'].every((v) => c.infos.some((x) => norm(x).includes(v))), 'Adresse, horaires, téléphone, e-mail, mode de rendez-vous');
  r.ok(c.images.every((im) => (im.alt.length > 10 || (im.alt === '' && im.decor)) && im.w && im.h), 'Toutes les images ont des dimensions et un texte alternatif (ou sont décoratives et masquées)', `${c.images.length} images, ${c.images.filter((im) => im.decor).length} décoratives`);
  r.ok(c.diapos.length === diapositives.length && c.diapos.every((d) => d.decor && d.alt === '' && d.lazy !== 'lazy') && c.diapos[0].prio === 'high', `Ouverture : ${diapositives.length} photos décoratives, la première en priorité`);
  r.ok(c.galerieLazy, 'Photos des réalisations chargées en différé');
  const attendu = (liste) => liste.map((ph) => ph.grand ?? ph.src ?? `${donnees.realisations.dossier}/${ph.id}.jpg`);
  r.ok(JSON.stringify(c.collections['avant-apres']) === JSON.stringify(attendu(avantApres)) && c.etiquettesAvap.length === avantApres.length && c.etiquettesAvap.every((e) => e === 'Avant/Après'), `Avant · après : les ${avantApres.length} photos en deux volets, étiquetées « Avant » et « Après »`);
  const total = Object.values(c.collections).reduce((n, l) => n + l.length, 0);
  r.ok(rangees.every((g) => JSON.stringify(c.collections[g.id]) === JSON.stringify(attendu(g.photos))) && total === photos.length, `Rangées par style : ${rangees.map((g) => `${g.id} ${g.photos.length}`).join(', ')} — ${total} photos au total, aucune en double`);
  await ctx.close();
}

// ---------------------------------------------------------------- Rendu
r.section('Rendu aux 5 largeurs (Chrome, émulation mobile tactile < 700 px)');
for (const [l, h] of LARGEURS) {
  const env = await ouvrir(l, h);
  const { page, journal } = env;
  const m = await page.evaluate(async () => {
    for (const im of document.images) im.loading = 'eager';
    await Promise.all([...document.images].map((im) => (im.complete ? 0 : new Promise((ok) => { im.onload = im.onerror = ok; }))));
    const b = (s) => document.querySelector(s).getBoundingClientRect();
    // Cibles affichées seulement (les flèches des rangées sont masquées sur petit écran).
    const tailles = (s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length).map((e) => Math.min(e.getBoundingClientRect().height, e.getBoundingClientRect().width));
    return {
      debordement: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      polices: ['500 1em "Playfair Display"', 'italic 500 1em "Playfair Display"', '700 1em "Montserrat"', '1em "Inter"'].every((f) => document.fonts.check(f)) &&
        [...document.fonts].filter((f) => f.status === 'loaded').length >= 4,
      imagesCassees: [...document.images].filter((im) => !im.naturalWidth).map((im) => im.src),
      titreBas: b('.hero-titre').bottom, actionHaut: b('.hero-texte .bouton').top, actionBas: b('.hero-texte .bouton').bottom,
      // Photo d’ouverture (object-fit: cover) : échelle appliquée au fichier réellement chargé (1672 × 941 au plus).
      ouverture: (() => {
        const im = document.querySelector('.diapositive.est-active img');
        const lf = Number(/-(\d+)\.(?:webp|jpg)$/.exec(im.currentSrc)?.[1]);
        const hf = (lf * 941) / 1672;
        return { fichier: lf, echelle: Math.max((im.offsetWidth * devicePixelRatio) / lf, (im.offsetHeight * devicePixelRatio) / hf), boite: `${im.offsetWidth} × ${im.offsetHeight}` };
      })(),
      vh: innerHeight,
      heroLargeur: b('.hero').width, vw: document.documentElement.clientWidth,
      cibles: Math.min(...tailles('.entete .bouton'), ...tailles('.diaporama-point'), ...tailles('.diaporama-pause'), ...tailles('.rangee-fleche'), ...tailles('[data-choisir]'), ...tailles('.option-prestation'), ...tailles('.option-moment'), ...tailles('#action-rdv')),
      tuileMax: Math.max(...[...document.querySelectorAll('.piste-tuile, .avap-tuile')].map((a) => a.getBoundingClientRect().width)),
      coupees: [...document.querySelectorAll('.prestation-nom, .duree, .option-nom, .option-duree, .info dd, .rangee-compte, .avap-legende')].filter((e) => e.scrollWidth > e.clientWidth + 1).length,
      enteteH: b('.entete').height,
    };
  });
  const etiquette = `${l} px`;
  r.ok(m.debordement <= 0, `${etiquette} : aucun défilement horizontal`);
  r.ok(m.polices, `${etiquette} : polices locales chargées`);
  r.ok(m.imagesCassees.length === 0, `${etiquette} : images chargées`, m.imagesCassees.join(', '));
  r.ok(m.titreBas <= m.vh, `${etiquette} : titre entier dans le premier écran`, `bas du titre ${Math.round(m.titreBas)} / ${m.vh}`);
  r.ok(m.actionHaut <= m.vh + 60, `${etiquette} : « Voir les prestations » dans le premier écran ou juste après`, `haut ${Math.round(m.actionHaut)} / ${m.vh}`);
  r.ok(m.heroLargeur === m.vw, `${etiquette} : ouverture sur toute la largeur`, `${Math.round(m.heroLargeur)} / ${m.vw}`);
  r.ok(l < 1024 || m.ouverture.echelle <= 1.001, `${etiquette} : photo d’ouverture sans agrandissement`, `cadre ${m.ouverture.boite}, fichier de ${m.ouverture.fichier} px, échelle ${m.ouverture.echelle.toFixed(2)}`);
  r.ok(m.tuileMax <= 206.5, `${etiquette} : photos des réalisations ≤ 206 px (taille des originaux)`, `${Math.round(m.tuileMax)} px`);
  r.ok(m.cibles >= 44, `${etiquette} : cibles tactiles ≥ 44 px`, `minimum ${Math.round(m.cibles)} px`);
  r.ok(m.coupees === 0, `${etiquette} : noms, durées et coordonnées non tronqués`);
  r.ok(journal.erreurs.length === 0, `${etiquette} : aucune erreur console ni ressource manquante`, journal.erreurs.join(' ; '));
  await env.ctx.close();
}

// ---------------------------------------------------------------- Ancres
{
  r.section('Liens d’ancre (titre de section visible à l’arrivée)');
  const env = await ouvrir(1440, 900);
  for (const [lien, cible] of [['.nav-lien a[href="#prestations"]', '#prestations-titre'], ['.nav-lien a[href="#avant-apres"]', '#avant-apres-titre'], ['.nav-lien a[href="#realisations"]', '#realisations-titre'], ['.bouton-entete', '#rdv-titre']]) {
    await env.page.click(lien);
    await stabiliser(env.page);
    r.ok(await visibleSousEntete(env.page, cible), `1440 px : ${lien} → ${cible} visible`);
  }
  await env.ctx.close();
  const mob = await ouvrir(390, 844);
  await mob.page.tap('.hero-texte .bouton');
  await stabiliser(mob.page);
  r.ok(await visibleSousEntete(mob.page, '#prestations-titre'), '390 px : « Voir les prestations » → titre Prestations visible');
  await mob.ctx.close();
}

// ---------------------------------------------------------------- Diaporama
const etatDiaporama = (page) =>
  page.evaluate(() => ({
    active: [...document.querySelectorAll('.diapositive')].findIndex((d) => d.classList.contains('est-active')),
    actives: document.querySelectorAll('.diapositive.est-active').length,
    point: [...document.querySelectorAll('.diaporama-point')].findIndex((p) => p.getAttribute('aria-current') === 'true'),
    commandes: !document.querySelector('.diaporama-commandes').hidden,
    pause: document.querySelector('.diaporama-pause').getAttribute('aria-label'),
    arrete: document.querySelector('.hero').classList.contains('diaporama-arrete'),
  }));
{
  r.section('Diaporama d’ouverture (fondu enchaîné, points, pause)');
  const env = await ouvrir(1440, 900, { horloge: true });
  const { page } = env;
  let e = await etatDiaporama(page);
  r.ok(e.commandes && e.active === 0 && e.actives === 1 && e.point === 0 && e.pause === 'Mettre le diaporama en pause', 'Photo 1 affichée, commandes visibles');
  await page.clock.runFor(DUREE + 100);
  e = await etatDiaporama(page);
  r.ok(e.active === 1 && e.point === 1 && e.actives === 1, `Passage automatique à la photo 2 après ${DUREE / 1000} s`);
  await page.click('.diaporama-point[data-index="2"]');
  e = await etatDiaporama(page);
  r.ok(e.active === 2 && e.point === 2, 'Troisième trait : photo 3');
  await page.click('.diaporama-pause');
  e = await etatDiaporama(page);
  await page.clock.runFor(DUREE * 3);
  const fige = await etatDiaporama(page);
  r.ok(e.pause === 'Lancer le diaporama' && e.arrete && fige.active === 2, 'Pause : le diaporama ne change plus', `photo ${fige.active + 1}`);
  await page.click('.diaporama-pause');
  await page.clock.runFor(DUREE + 100);
  e = await etatDiaporama(page);
  r.ok(e.active === 0 && !e.arrete && e.pause === 'Mettre le diaporama en pause', 'Reprise : après la dernière, retour à la photo 1');
  r.ok(env.journal.erreurs.length === 0, 'Aucune erreur console', env.journal.erreurs.join(' ; '));
  await env.ctx.close();

  const reduit = await ouvrir(390, 844, { horloge: true, reducedMotion: 'reduce' });
  await reduit.page.clock.runFor(DUREE * 3);
  e = await etatDiaporama(reduit.page);
  r.ok(e.active === 0 && e.pause === 'Lancer le diaporama', 'Mouvement réduit : aucun défilement automatique');
  await reduit.ctx.close();
}

// ---------------------------------------------------------------- Réalisations et avant · après
const etatVisionneuse = (page) =>
  page.evaluate(() => {
    const im = document.querySelector('#visionneuse-cadre img');
    return {
      ouvert: document.querySelector('#visionneuse').open,
      compteur: document.querySelector('#visionneuse-compteur').textContent,
      legende: document.querySelector('#visionneuse-legende').textContent,
      alt: im?.alt, charge: im?.complete && im?.naturalWidth > 0,
      l: im?.getBoundingClientRect().width, nat: im?.naturalWidth,
      fige: getComputedStyle(document.documentElement).overflowY === 'hidden',
      focusDedans: document.querySelector('#visionneuse').contains(document.activeElement),
    };
  });
const focusDans = (page, collection) =>
  page.evaluate((c) => {
    const liste = [...document.querySelectorAll(`[data-collection="${c}"] a.tuile`)];
    const i = liste.indexOf(document.activeElement);
    if (i < 0) return { i };
    const t = liste[i].getBoundingClientRect();
    const p = liste[i].closest('[data-collection]').getBoundingClientRect();
    return { i, visible: t.left >= p.left - 1 && t.right <= p.right + 1 };
  }, collection);

for (const [l, h, mode] of [[390, 844, 'toucher'], [1440, 900, 'souris']]) {
  r.section(`Réalisations et avant · après : rangées, visionneuse (${l} px, ${mode})`);
  const env = await ouvrir(l, h);
  const { page } = env;
  const attendreImage = () => page.waitForFunction(() => { const im = document.querySelector('#visionneuse-cadre img'); return document.querySelector('#visionneuse').open && im?.complete && im.naturalWidth > 0; });

  const info = await page.evaluate(() => [...document.querySelectorAll('.rangee')].map((g) => {
    const p = g.querySelector('.piste');
    return { id: p.dataset.collection, defile: p.scrollWidth > p.clientWidth + 1, fleches: g.querySelector('.rangee-fleches').getClientRects().length > 0, snap: getComputedStyle(p).scrollSnapType };
  }));
  r.ok(info.length === rangees.length && info.every((g) => g.snap.startsWith('x')), `${rangees.length} rangées qui défilent horizontalement`, info.map((g) => `${g.id}${g.defile ? ' (déborde)' : ''}`).join(', '));
  if (env.tactile) {
    r.ok(info.every((g) => !g.fleches), 'Petit écran tactile : défilement au doigt, sans flèches');
  } else {
    r.ok(info.every((g) => g.fleches === g.defile), 'Flèches affichées seulement sur les rangées qui débordent');
    const fleches = () => page.evaluate(() => { const g = document.querySelector('.rangee'); return { sl: g.querySelector('.piste').scrollLeft, prec: g.querySelector('[data-sens="-1"]').getAttribute('aria-disabled') }; });
    const avant = await fleches();
    const suivant = page.locator('.rangee [data-sens="1"]').first();
    await suivant.scrollIntoViewIfNeeded();
    await suivant.click();
    await page.waitForFunction(() => document.querySelector('.piste').scrollLeft > 100);
    await page.waitForTimeout(700);
    const apres = await fleches();
    r.ok(avant.sl === 0 && avant.prec === 'true' && apres.sl > 100 && apres.prec === 'false', '« Photos suivantes » fait défiler la rangée', `${Math.round(apres.sl)} px`);
  }

  // Visionneuse sur une rangée : la 3e photo de « Twists & boucles ».
  const g = rangees.find((x) => x.id === 'twists');
  const n = 2;
  const compte = (i) => norm(`${g.libelle} · ${i} / ${g.photos.length}`);
  const tuile = (i) => `.piste[data-collection="${g.id}"] .piste-item:nth-child(${i + 1}) .tuile`;
  await page.locator(tuile(n)).scrollIntoViewIfNeeded();
  await appuyer(env, tuile(n));
  await attendreImage();
  let x = await etatVisionneuse(page);
  r.ok(x.ouvert && norm(x.compteur) === compte(n + 1) && norm(x.alt) === norm(g.photos[n].alt) && norm(x.legende) === norm(g.photos[n].legende) && x.charge, `Visionneuse ouverte sur la photo ${n + 1} de « ${g.libelle} »`, `${norm(x.compteur)} — ${norm(x.legende)}`);
  r.ok(x.l <= x.nat * 1.6 + 1 && x.fige && x.focusDedans, 'Photo agrandie au plus 1,6 fois, page figée, focus dans la visionneuse', `${Math.round(x.l)} px pour ${x.nat} px`);
  await appuyer(env, '.visionneuse-suivant');
  await attendreImage();
  x = await etatVisionneuse(page);
  r.ok(norm(x.compteur) === compte(n + 2) && norm(x.alt) === norm(g.photos[n + 1].alt), '« Photo suivante » : reste dans la même rangée', norm(x.compteur));
  if (env.tactile) {
    await page.evaluate(() => {
      const d = document.querySelector('#visionneuse');
      d.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 80, clientY: 400, pointerType: 'touch' }));
      d.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: 300, clientY: 410, pointerType: 'touch' }));
    });
    x = await etatVisionneuse(page);
    r.ok(x.ouvert && norm(x.compteur) === compte(n + 1), 'Glisser vers la droite : photo précédente', norm(x.compteur));
  } else {
    await page.keyboard.press('ArrowLeft');
    x = await etatVisionneuse(page);
    r.ok(norm(x.compteur) === compte(n + 1), 'Flèche gauche : photo précédente', norm(x.compteur));
  }
  await appuyer(env, '.visionneuse-fermer');
  let f = await focusDans(page, g.id);
  r.ok(!(await etatVisionneuse(page)).ouvert && f.i === n, 'Fermer : retour sur la vignette', `focus ${f.i}`);
  // Clavier : Entrée ouvre, flèches, Échap ferme sur la vignette de la photo affichée, amenée à l’écran.
  await page.keyboard.press('Enter');
  await attendreImage();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  x = await etatVisionneuse(page);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(100);
  f = await focusDans(page, g.id);
  r.ok(norm(x.compteur) === compte(n + 3) && !(await etatVisionneuse(page)).ouvert && f.i === n + 2 && f.visible, 'Clavier : Entrée, flèches, Échap (focus sur la photo affichée, visible dans sa rangée)', `${norm(x.compteur)}, focus ${f.i}`);

  // Avant · après : collection séparée, légende préfixée, boucle de la première à la dernière.
  const premiere = '.avap:first-child .tuile';
  await page.locator(premiere).scrollIntoViewIfNeeded();
  await appuyer(env, premiere);
  await attendreImage();
  x = await etatVisionneuse(page);
  r.ok(norm(x.compteur) === norm(`Avant · après · 1 / ${avantApres.length}`) && norm(x.legende) === norm(`Avant · après — ${avantApres[0].legende}`) && norm(x.alt) === norm(avantApres[0].alt), 'Avant · après : visionneuse limitée aux photos en deux volets', `${norm(x.compteur)} — ${norm(x.legende)}`);
  await page.keyboard.press('ArrowLeft');
  x = await etatVisionneuse(page);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(100);
  f = await focusDans(page, 'avant-apres');
  r.ok(norm(x.compteur) === norm(`Avant · après · ${avantApres.length} / ${avantApres.length}`) && f.i === avantApres.length - 1, 'De la première, « précédente » mène à la dernière ; Échap y ramène le focus', `${norm(x.compteur)}, focus ${f.i}`);

  r.ok(env.journal.erreurs.length === 0, 'Aucune erreur console', env.journal.erreurs.join(' ; '));
  const hors = env.journal.requetes.filter((u) => !u.startsWith(new URL(URL_SITE).origin));
  r.ok(hors.length === 0, 'Aucune requête hors du serveur local', hors.join(', '));
  await env.ctx.close();
}

// ---------------------------------------------------------------- 7 × Choisir
for (const [l, h, mode] of [[390, 844, 'toucher'], [1440, 900, 'souris']]) {
  r.section(`« Choisir » → Rendez-vous pour chaque prestation (${l} px, ${mode})`);
  const env = await ouvrir(l, h);
  for (const s of services) {
    await env.page.evaluate(() => window.scrollTo(0, document.querySelector('#prestations').offsetTop));
    await stabiliser(env.page);
    await env.page.locator(`[data-choisir="${s.id}"]`).scrollIntoViewIfNeeded();
    await appuyer(env, `[data-choisir="${s.id}"]`);
    await stabiliser(env.page);
    const e = await env.page.evaluate((id) => {
      const radio = document.querySelector(`input[name="prestation"][value="${id}"]`);
      const ligne = radio.closest('label').getBoundingClientRect();
      const h = document.querySelector('.entete').getBoundingClientRect().bottom;
      return {
        coche: document.querySelector('input[name="prestation"]:checked')?.value,
        focus: document.activeElement === radio,
        nom: document.querySelector('#recap-prestation').textContent,
        duree: document.querySelector('#recap-duree').textContent,
        catalogue: document.querySelector(`#prestation-${id} .duree`).textContent,
        ligneVisible: ligne.top >= h - 1 && ligne.bottom <= innerHeight + 1,
      };
    }, s.id);
    const ok = e.coche === s.id && e.focus && norm(e.nom) === s.nom && norm(e.duree) === s.duree && norm(e.catalogue) === s.duree && e.ligneVisible;
    r.ok(ok, `${s.nom} — ${s.duree}`, ok ? 'présélectionnée, mise au point, ligne visible' : JSON.stringify(e));
  }
  await env.ctx.close();
}

// ---------------------------------------------------------------- Parcours par l’en-tête (toucher)
{
  r.section('Entrée directe par l’en-tête, 390 px tactile');
  const env = await ouvrir(390, 844);
  const { page } = env;
  await page.tap('.bouton-entete');
  await stabiliser(page);
  r.ok(await visibleSousEntete(page, '#rdv-titre'), 'Titre « Rendez-vous » visible');
  const depart = await page.evaluate(() => ({
    options: document.querySelectorAll('input[name="prestation"]').length,
    coche: document.querySelectorAll('input[name="prestation"]:checked').length,
    aide: document.querySelector('#aide-prestation').textContent,
    recap: document.querySelector('#recap-prestation').textContent,
  }));
  r.ok(depart.options === 7 && depart.coche === 0, 'Les 7 prestations proposées, aucune présélection');
  r.ok(norm(depart.aide).startsWith('Choisissez-en une'), 'Consigne de choix affichée', norm(depart.aide));
  await page.tap('#action-rdv');
  await stabiliser(page);
  const err = await page.evaluate(() => ({ t: document.querySelector('#erreur-prestation').textContent, f: document.activeElement?.name, v: document.activeElement?.value }));
  r.ok(err.t === 'Choisissez une prestation pour continuer.' && err.f === 'prestation', 'Sans prestation : consigne en français et mise au point sur la liste', `${err.t} (${err.v})`);
  const recap = () => page.evaluate(() => ['prestation', 'duree', 'moment'].map((k) => document.querySelector(`#recap-${k}`).textContent.replace(/[ ]/g, ' ')).join(' | '));
  await page.tap('label:has(input[value="entretien-racines"])');
  r.ok((await recap()) === 'Entretien des racines | 1 h 30 à 2 h | Sans préférence', 'Choix : Entretien des racines', await recap());
  r.ok((await page.textContent('#erreur-prestation')) === '', 'Consigne effacée après un choix');
  await page.tap('label:has(input[value="depart-locks"])');
  r.ok((await recap()) === 'Départ de locks | 2 h 30 à 4 h | Sans préférence', 'Changement : Départ de locks', await recap());
  for (const [id, lib] of [['matin', 'Matin'], ['apres-midi', 'Après-midi'], ['sans-preference', 'Sans préférence'], ['matin', 'Matin']]) {
    await page.tap(`label:has(input[value="${id}"])`);
    r.ok((await recap()).endsWith(`| ${lib}`), `Moment : ${lib}`);
  }
  const avant = env.journal.requetes.length;
  await page.tap('#action-rdv');
  await stabiliser(page);
  await page.waitForTimeout(300);
  const res = await page.evaluate(() => ({
    visible: !document.querySelector('#resultat').hidden && document.querySelector('#form-rdv').hidden,
    titre: document.querySelector('#resultat-titre').textContent,
    fictif: document.querySelector('.resultat-fictif').textContent,
    prestation: document.querySelector('#resultat-prestation').textContent,
    duree: document.querySelector('#resultat-duree').textContent,
    moment: document.querySelector('#resultat-moment').textContent,
    focus: document.activeElement?.id,
  }));
  r.ok(res.visible && res.titre === 'Simulation terminée' && res.fictif === 'Cette demande est fictive.', '« Simulation terminée » et « Cette demande est fictive. »');
  r.ok(res.prestation === 'Départ de locks' && norm(res.duree) === '2 h 30 à 4 h' && res.moment === 'Matin', 'Récapitulatif : Départ de locks, 2 h 30 à 4 h, Matin');
  r.ok(res.focus === 'resultat-titre', 'Mise au point sur le résultat');
  r.ok(env.journal.requetes.length === avant, 'Aucune requête réseau pendant la simulation', `${env.journal.requetes.length - avant} requête(s)`);
  await page.tap('#recommencer');
  await stabiliser(page);
  const reprise = await page.evaluate(() => ({
    form: !document.querySelector('#form-rdv').hidden, resultat: document.querySelector('#resultat').hidden,
    coche: document.querySelectorAll('input[name="prestation"]:checked').length,
    moment: document.querySelector('input[name="moment"]:checked').value,
    recap: document.querySelector('#recap-prestation').textContent, focus: document.activeElement?.name,
  }));
  r.ok(reprise.form && reprise.resultat && reprise.coche === 0 && reprise.moment === 'sans-preference' && reprise.recap === 'Aucune prestation choisie' && reprise.focus === 'prestation', '« Choisir une autre prestation » : état précédent effacé, retour au choix');
  const hors = env.journal.requetes.filter((u) => !u.startsWith(new URL(URL_SITE).origin));
  r.ok(hors.length === 0, 'Aucune requête hors du serveur local sur tout le parcours', hors.join(', '));
  r.ok(env.journal.erreurs.length === 0, 'Aucune erreur console', env.journal.erreurs.join(' ; '));
  await env.ctx.close();
}

// ---------------------------------------------------------------- Clavier
for (const [l, h] of [[1440, 900], [390, 844]]) {
  r.section(`Parcours au clavier (${l} px)`);
  const env = await ouvrir(l, h, { tactile: false });
  const { page } = env;
  const actif = () => page.evaluate(() => ({ id: document.activeElement?.id, name: document.activeElement?.name, value: document.activeElement?.value, cls: document.activeElement?.className, texte: document.activeElement?.textContent?.trim().replace(/\s+/g, ' '), outline: getComputedStyle(document.activeElement).outlineStyle }));
  let a;
  for (let n = 0; n < 8; n++) { await page.keyboard.press('Tab'); a = await actif(); if (String(a.cls).includes('bouton-entete')) break; }
  r.ok(String(a.cls).includes('bouton-entete') && a.outline === 'solid', 'Tab atteint « Prendre rendez-vous » avec un anneau visible', a.texte);
  await page.keyboard.press('Enter');
  await stabiliser(page);
  r.ok(await visibleSousEntete(page, '#rdv-titre'), 'Entrée : section Rendez-vous, titre visible');
  await page.keyboard.press('Tab');
  a = await actif();
  r.ok(a.name === 'prestation', 'Tab suivant : liste des prestations', a.value);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  a = await actif();
  const coche = await page.evaluate(() => document.querySelector('input[name="prestation"]:checked')?.value);
  r.ok(coche === a.value && coche, 'Flèches : sélection au clavier', coche);
  await page.keyboard.press('Tab');
  await page.keyboard.press('ArrowRight');
  a = await actif();
  r.ok(a.name === 'moment' && a.value === 'matin', 'Moment souhaité : Matin au clavier');
  await page.keyboard.press('Tab');
  a = await actif();
  r.ok(a.id === 'action-rdv', 'Tab suivant : « Simuler la demande »');
  await page.keyboard.press('Enter');
  await stabiliser(page);
  a = await actif();
  r.ok(a.id === 'resultat-titre' && (await page.textContent('#resultat-titre')) === 'Simulation terminée', 'Entrée : « Simulation terminée », mise au point sur le résultat');
  await page.keyboard.press('Tab');
  a = await actif();
  r.ok(a.id === 'recommencer', 'Tab : « Choisir une autre prestation »');
  await page.keyboard.press('Enter');
  await stabiliser(page);
  a = await actif();
  r.ok(a.name === 'prestation' && (await page.evaluate(() => !document.querySelector('input[name="prestation"]:checked'))), 'Entrée : nouveau choix, sélection précédente effacée');
  // « Choisir » au clavier
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.focus('[data-choisir="reparation-ciblee"]');
  await page.keyboard.press('Enter');
  await stabiliser(page);
  a = await actif();
  r.ok(a.value === 'reparation-ciblee' && norm(await page.textContent('#recap-prestation')) === 'Réparation ciblée', '« Choisir » au clavier : Réparation ciblée présélectionnée');
  r.ok(env.journal.erreurs.length === 0, 'Aucune erreur console', env.journal.erreurs.join(' ; '));
  await env.ctx.close();
}

// ---------------------------------------------------------------- Mouvement réduit
{
  r.section('Préférence « mouvement réduit »');
  const env = await ouvrir(390, 844, { reducedMotion: 'reduce' });
  const v = await env.page.evaluate(() => ({ defil: getComputedStyle(document.documentElement).scrollBehavior, transition: getComputedStyle(document.querySelector('.bouton')).transitionDuration }));
  r.ok(v.defil === 'auto' && parseFloat(v.transition) < 0.001, 'Défilement instantané et transitions neutralisées', `${v.defil}, ${v.transition}`);
  await env.ctx.close();
}

await browser.close();
serveur.fermer();
process.exitCode = r.fin() ? 1 : 0;
