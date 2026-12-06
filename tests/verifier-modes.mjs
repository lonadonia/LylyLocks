// Vérifie les modes de rendez-vous « en direct » avec des données de test
// (tests/fixtures/) : libellés, destinations, encodage du nom de prestation,
// et retour à la démonstration quand la destination manque.
//
//   node tests/verifier-modes.mjs
import path from 'node:path';
import fs from 'node:fs';
import { servir, navigateur, generer, rapport, racine } from './outils.mjs';

const r = rapport('Vérification des modes de rendez-vous (données de test)');
const SERVICE = { id: 'reparation-ciblee', nom: 'Réparation ciblée', duree: '1 h à 1 h 30' };
const message =
  'Bonjour, je souhaite demander un rendez-vous pour la prestation « Réparation ciblée » (durée estimée : 1 h à 1 h 30). Moment souhaité : matin.';

const CAS = [
  { f: 'mode-lien.mjs', mode: 'lien', action: 'Prendre rendez-vous', href: 'https://reservation.exemple.test/lylylocks', nouvelOnglet: true, info: 'Réservation en ligne', momentMasque: true },
  { f: 'mode-whatsapp.mjs', mode: 'canal', action: 'Demander un rendez-vous', href: `https://wa.me/33600000001?text=${encodeURIComponent(message)}`, nouvelOnglet: true, info: 'Demande par WhatsApp' },
  { f: 'mode-messenger.mjs', mode: 'canal', action: 'Demander un rendez-vous', href: 'https://m.me/lylylocks.demo', nouvelOnglet: true, info: 'Demande par Messenger' },
  { f: 'mode-telephone.mjs', mode: 'canal', action: 'Demander un rendez-vous', href: 'tel:+33600000002', nouvelOnglet: false, info: 'Demande par téléphone' },
  {
    f: 'mode-email.mjs', mode: 'canal', action: 'Demander un rendez-vous', nouvelOnglet: false, info: 'Demande par e-mail',
    href: `mailto:rdv@lylylocks.example?subject=${encodeURIComponent('Demande de rendez-vous : Réparation ciblée')}&body=${encodeURIComponent(message)}`,
  },
  { f: 'mode-canal-sans-destination.mjs', mode: 'demo', action: 'Simuler la demande', avertissement: true, info: 'Simulation sur la page' },
  { f: 'mode-lien-non-securise.mjs', mode: 'demo', action: 'Simuler la demande', avertissement: true, info: 'Simulation sur la page' },
];

const browser = await navigateur();
const sorties = path.join(racine, 'tests', '.sorties');

for (const cas of CAS) {
  r.section(cas.f);
  const sortie = path.join(sorties, cas.f.replace('.mjs', ''));
  const build = generer(path.join('tests', 'fixtures', cas.f), sortie);
  r.ok(Boolean(cas.avertissement) === build.avertissements.includes('⚠'), cas.avertissement ? 'Avertissement de repli affiché à la génération' : 'Génération sans avertissement', build.avertissements.trim());

  const serveur = await servir(sortie);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
  const requetes = [];
  ctx.on('request', (q) => requetes.push(q.url()));
  // Aucune sortie réelle : toute requête hors du serveur local est bloquée et notée.
  await ctx.route((u) => !u.href.startsWith(serveur.url), (route) => route.abort());
  const page = await ctx.newPage();
  const erreurs = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
  await page.goto(serveur.url, { waitUntil: 'networkidle' });

  const etat = await page.evaluate(() => ({
    mode: document.querySelector('#rendez-vous').dataset.mode,
    tag: document.querySelector('#action-rdv').tagName,
    action: document.querySelector('#action-rdv').textContent.trim(),
    info: [...document.querySelectorAll('.info')].find((d) => d.querySelector('dt').textContent === 'Rendez-vous').querySelector('dd').textContent,
    momentVisible: getComputedStyle(document.querySelector('#champ-moment')).display !== 'none',
  }));
  r.ok(etat.mode === cas.mode, `Mode effectif : ${cas.mode}`, etat.mode);
  r.ok(etat.action === cas.action, `Bouton principal : « ${cas.action} »`, etat.action);
  r.ok(etat.info === cas.info, `Informations pratiques : « ${cas.info} »`, etat.info);

  if (cas.mode === 'demo') {
    // Repli : la simulation complète fonctionne.
    await page.tap(`[data-choisir="${SERVICE.id}"]`);
    await page.tap('#action-rdv');
    const fin = await page.evaluate(() => document.querySelector('#resultat-titre').textContent);
    r.ok(fin === 'Simulation terminée', 'Repli sur la démonstration : simulation complète');
  } else {
    // 1. Sans prestation : consigne, aucune navigation.
    // Observe le bouton principal sans quitter la page (le clic réel est testé plus bas).
    await page.evaluate(() => document.addEventListener('click', (e) => {
      if (!e.target.closest('#action-rdv')) return;
      window.__evite = e.defaultPrevented;
      e.preventDefault();
    }));
    await page.tap('#action-rdv');
    const sans = await page.evaluate(() => ({ evite: window.__evite, erreur: document.querySelector('#erreur-prestation').textContent }));
    r.ok(sans.evite === true && sans.erreur === 'Choisissez une prestation pour continuer.', 'Sans prestation : consigne affichée, aucune ouverture');

    // 2. Prestation + moment : destination construite et encodée.
    await page.tap(`[data-choisir="${SERVICE.id}"]`);
    if (!cas.momentMasque) await page.tap('label:has(input[value="matin"])');
    const lien = await page.evaluate(() => ({ href: document.querySelector('#action-rdv').getAttribute('href'), target: document.querySelector('#action-rdv').target, rel: document.querySelector('#action-rdv').rel }));
    r.ok(lien.href === cas.href, 'Destination exacte', lien.href);
    if (cas.href.includes('?')) r.ok(lien.href.includes('R%C3%A9paration%20cibl%C3%A9e'), 'Nom français de la prestation encodé dans l’URL');
    r.ok(cas.nouvelOnglet ? lien.target === '_blank' && lien.rel.includes('noopener') : lien.target === '', cas.nouvelOnglet ? 'Ouverture dans un nouvel onglet (noopener)' : 'Ouverture par l’application du système');
    r.ok(etat.momentVisible === !cas.momentMasque, cas.momentMasque ? 'Moment souhaité masqué (le créneau se choisit sur l’outil de réservation)' : 'Moment souhaité proposé');
    await page.tap('#action-rdv');
    const apres = await page.evaluate(() => ({ evite: window.__evite, statut: document.querySelector('#rdv-statut').textContent }));
    r.ok(apres.evite === false && apres.statut.length > 0, 'Avec prestation : le lien s’ouvre (non bloqué par la page)', apres.statut);

    // 3. Pour les liens web, clic réel : l’onglet demande bien l’adresse attendue (requête interceptée).
    if (cas.nouvelOnglet) {
      const page2 = await ctx.newPage();
      await page2.goto(serveur.url, { waitUntil: 'networkidle' });
      await page2.tap(`[data-choisir="${SERVICE.id}"]`);
      if (!cas.momentMasque) await page2.tap('label:has(input[value="matin"])');
      const [onglet] = await Promise.all([ctx.waitForEvent('page'), page2.tap('#action-rdv')]);
      await onglet.waitForLoadState('domcontentloaded').catch(() => {});
      const demandee = requetes.find((u) => !u.startsWith(serveur.url));
      r.ok(demandee === cas.href, 'Clic réel : nouvel onglet vers la destination (interceptée)', demandee);
    }
  }
  r.ok(erreurs.length === 0, 'Aucune erreur JavaScript', erreurs.join(' ; '));
  await ctx.close();
  serveur.fermer();
}

await browser.close();
fs.rmSync(sorties, { recursive: true, force: true });
process.exitCode = r.fin() ? 1 : 0;
