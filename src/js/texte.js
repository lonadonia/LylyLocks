// Typographie française partagée par la génération (build.mjs) et la page.
const NBSP = ' ';
const NNBSP = ' ';

/** Ajoute les espaces insécables françaises à un texte saisi avec des espaces normales. */
export function typo(texte) {
  return String(texte ?? '')
    .replace(/(\d) (h|min)\b/g, `$1${NBSP}$2`) // 1 h, 45 min
    .replace(/\b(h) (\d)/g, `$1${NBSP}$2`) // 1 h 30
    .replace(/(\d) (\d)/g, `$1${NBSP}$2`) // 12 345
    .replace(/« /g, `«${NBSP}`)
    .replace(/ »/g, `${NBSP}»`)
    .replace(/ :/g, `${NBSP}:`)
    .replace(/ ([;!?])/g, `${NNBSP}$1`);
}

/** Texte qui ne doit jamais se couper (numéro de téléphone, durée). */
export const insecable = (texte) => String(texte ?? '').replace(/ /g, NBSP);

/** Échappe un texte pour l’insérer dans du HTML. */
export function echapper(texte) {
  return String(texte ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Texte prêt pour le HTML : typographie puis échappement. */
export const t = (texte) => echapper(typo(texte));

/** Remplace {cle} dans un modèle. */
export function remplir(modele, valeurs) {
  return String(modele ?? '').replace(/\{(\w+)\}/g, (m, cle) => (cle in valeurs ? valeurs[cle] : m));
}
