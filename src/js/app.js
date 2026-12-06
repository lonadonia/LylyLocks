// LylyLocks — interactions de la page (choix d’une prestation et demande de rendez-vous).
// Mode « demo » : tout reste dans la mémoire du navigateur ; aucune requête,
// aucun stockage, aucune donnée personnelle demandée.
import { resoudreReservation, construireDestination } from './reservation.js';
import { typo, insecable } from './texte.js';

const donnees = JSON.parse(document.getElementById('donnees-site').textContent);
const { reservation } = donnees;
const resolution = resoudreReservation(reservation);
const services = new Map(donnees.prestations.groupes.flatMap((g) => g.services).map((s) => [s.id, s]));
const moments = new Map(reservation.moments.map((m) => [m.id, m]));
const mouvementReduit = window.matchMedia('(prefers-reduced-motion: reduce)');

const $ = (selecteur) => document.querySelector(selecteur);
const section = $('#rendez-vous');
const form = $('#form-rdv');
const champPrestation = $('#champ-prestation');
const erreur = $('#erreur-prestation');
const action = $('#action-rdv');
const statut = $('#rdv-statut');
const resultat = $('#resultat');
const conclusion = $('#rdv-conclusion');
const radios = () => [...form.querySelectorAll('input[name="prestation"]')];

const comportement = () => (mouvementReduit.matches ? 'auto' : 'smooth');
const serviceChoisi = () => services.get(form.elements.prestation.value) ?? null;
const momentChoisi = () => moments.get(form.elements.moment.value) ?? reservation.moments[0];
const minusculeInitiale = (texte) => texte.charAt(0).toLowerCase() + texte.slice(1);

function remplirRecap(prefixe, service, moment) {
  $(`#${prefixe}-prestation`).textContent = service ? typo(service.nom) : 'Aucune prestation choisie';
  $(`#${prefixe}-duree`).textContent = service ? insecable(service.duree) : '—';
  $(`#${prefixe}-moment`).textContent = typo(moment.libelle);
}

function mettreAJour() {
  const service = serviceChoisi();
  const moment = momentChoisi();
  remplirRecap('recap', service, moment);
  if (service) erreur.textContent = '';
  statut.textContent = '';

  if (resolution.mode !== 'demo') {
    const destination = construireDestination(resolution, reservation, service, minusculeInitiale(moment.libelle));
    action.href = destination ?? '#champ-prestation';
    if (destination?.startsWith('https:')) {
      action.target = '_blank';
      action.rel = 'noopener noreferrer';
    } else {
      action.removeAttribute('target');
      action.removeAttribute('rel');
    }
  }
}

function signalerErreur() {
  erreur.textContent = 'Choisissez une prestation pour continuer.';
  champPrestation.scrollIntoView({ block: 'start', behavior: comportement() });
  radios()[0].focus({ preventScroll: true });
}

function afficherFormulaire() {
  resultat.hidden = true;
  form.hidden = false;
  conclusion.hidden = false;
}

/** Amène la section Rendez-vous à l’écran, titre visible, et la ligne choisie lisible. */
function allerAuChoix(radio) {
  const hauteurEntete = $('.entete').offsetHeight;
  const ligne = radio.closest('label');
  let cible = section.getBoundingClientRect().top + window.scrollY - hauteurEntete;
  const basLigne = ligne.getBoundingClientRect().bottom + window.scrollY + 24;
  if (basLigne > cible + window.innerHeight) cible = basLigne - window.innerHeight;
  window.scrollTo({ top: Math.max(0, cible), behavior: comportement() });
  radio.focus({ preventScroll: true });
}

// « Choisir » dans le catalogue : présélection de la prestation exacte.
document.addEventListener('click', (evenement) => {
  const lien = evenement.target.closest('[data-choisir]');
  if (!lien) return;
  const radio = radios().find((r) => r.value === lien.dataset.choisir);
  if (!radio) return; // le lien d’ancre classique reste valable
  evenement.preventDefault();
  afficherFormulaire();
  radio.checked = true;
  mettreAJour();
  allerAuChoix(radio);
});

form.addEventListener('change', mettreAJour);

if (resolution.mode === 'demo') {
  form.addEventListener('submit', (evenement) => {
    evenement.preventDefault();
    const service = serviceChoisi();
    if (!service) {
      signalerErreur();
      return;
    }
    remplirRecap('resultat', service, momentChoisi());
    form.hidden = true;
    conclusion.hidden = true;
    resultat.hidden = false;
    section.scrollIntoView({ block: 'start', behavior: comportement() }); // titre + résultat visibles
    $('#resultat-titre').focus({ preventScroll: true });
  });

  $('#recommencer').addEventListener('click', () => {
    form.reset();
    afficherFormulaire();
    erreur.textContent = '';
    mettreAJour();
    champPrestation.scrollIntoView({ block: 'start', behavior: comportement() });
    radios()[0].focus({ preventScroll: true });
  });
} else {
  // Modes en direct : le bouton principal est un lien vers la destination approuvée.
  form.addEventListener('submit', (evenement) => evenement.preventDefault());
  action.addEventListener('click', (evenement) => {
    if (!serviceChoisi()) {
      evenement.preventDefault();
      signalerErreur();
      return;
    }
    statut.textContent =
      resolution.mode === 'lien'
        ? 'La page de réservation s’ouvre dans un nouvel onglet.'
        : typo(`Votre demande s’ouvre dans ${resolution.canal.nom}.`);
  });
}

// État initial (y compris après un retour arrière qui restaure le formulaire).
mettreAJour();
window.addEventListener('pageshow', mettreAJour);
