// Modes de prise de rendez-vous — logique partagée par build.mjs et la page.
// Toute configuration incomplète ou invalide revient à la démonstration privée.
import { remplir } from './texte.js';

export const LIBELLES_ACTION = {
  demo: 'Simuler la demande',
  lien: 'Prendre rendez-vous',
  canal: 'Demander un rendez-vous',
};

const CANAUX = {
  whatsapp: { nom: 'WhatsApp', court: 'WhatsApp', brouillon: true },
  messenger: { nom: 'Messenger', court: 'Messenger', brouillon: false },
  telephone: { nom: 'votre application Téléphone', court: 'téléphone', brouillon: false },
  email: { nom: 'votre messagerie', court: 'e-mail', brouillon: true },
};

function urlHttps(valeur) {
  try {
    const url = new URL(String(valeur ?? '').trim());
    return url.protocol === 'https:' && url.hostname ? url.href : null;
  } catch {
    return null;
  }
}

function chiffres(valeur) {
  const c = String(valeur ?? '').replace(/[^\d]/g, '');
  return c.length >= 8 && c.length <= 15 ? c : null;
}

function normaliserCanal(canal = {}) {
  const type = String(canal.type ?? '').trim().toLowerCase();
  const dest = String(canal.destination ?? '').trim();
  if (!CANAUX[type] || !dest) return null;
  const info = { type, ...CANAUX[type] };

  if (type === 'whatsapp') {
    const n = chiffres(dest);
    return n ? { ...info, base: `https://wa.me/${n}` } : null;
  }
  if (type === 'messenger') {
    const nomPage = dest.replace(/^https?:\/\/(www\.)?m\.me\//i, '').replace(/\/.*$/, '');
    return /^[A-Za-z0-9.]{3,}$/.test(nomPage) ? { ...info, base: `https://m.me/${nomPage}` } : null;
  }
  if (type === 'telephone') {
    const n = chiffres(dest);
    return n ? { ...info, base: `tel:+${n}` } : null;
  }
  if (type === 'email') {
    return /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(dest) ? { ...info, base: `mailto:${dest}` } : null;
  }
  return null;
}

/**
 * Résout le mode effectif.
 * @returns {{mode:'demo'|'lien'|'canal', libelleAction:string, url?:string, canal?:object, avertissement?:string}}
 */
export function resoudreReservation(reservation = {}) {
  const demande = reservation.mode ?? 'demo';
  const demo = (avertissement) => ({ mode: 'demo', libelleAction: LIBELLES_ACTION.demo, avertissement });

  if (demande === 'lien') {
    const url = urlHttps(reservation.lienExterne);
    return url
      ? { mode: 'lien', libelleAction: LIBELLES_ACTION.lien, url }
      : demo('Mode « lien » sans adresse https valide : la démonstration est utilisée.');
  }
  if (demande === 'canal') {
    const canal = normaliserCanal(reservation.canal);
    return canal
      ? { mode: 'canal', libelleAction: LIBELLES_ACTION.canal, canal }
      : demo('Mode « canal » sans destination valide : la démonstration est utilisée.');
  }
  if (demande !== 'demo') return demo(`Mode « ${demande} » inconnu : la démonstration est utilisée.`);
  return demo();
}

/**
 * Construit la destination d’un mode en direct pour la prestation choisie.
 * Le nom de la prestation (en français) est encodé dans l’URL quand le canal
 * accepte un message prérempli (WhatsApp, e-mail).
 */
export function construireDestination(resolution, reservation, service, momentLibelle) {
  if (!service) return null;
  if (resolution.mode === 'lien') return resolution.url;
  if (resolution.mode !== 'canal') return null;

  const { canal } = resolution;
  const valeurs = { prestation: service.nom, duree: service.duree, moment: momentLibelle };
  const message = remplir(reservation.modeleMessage, valeurs);

  if (canal.type === 'whatsapp') return `${canal.base}?text=${encodeURIComponent(message)}`;
  if (canal.type === 'email') {
    const objet = remplir(reservation.objetEmail, valeurs);
    return `${canal.base}?subject=${encodeURIComponent(objet)}&body=${encodeURIComponent(message)}`;
  }
  return canal.base; // Messenger et téléphone : pas de brouillon possible.
}
