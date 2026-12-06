// LylyLocks — diaporama de l’ouverture : fondu enchaîné, points, bouton pause.
// Pas de défilement automatique si l’utilisateur préfère moins de mouvement ;
// arrêt quand l’onglet est masqué ou que l’ouverture n’est plus à l’écran.
// Sans JavaScript, la première photo reste affichée.

const hero = document.querySelector('.hero');
const diaporama = hero?.querySelector('.diaporama');
const commandes = hero?.querySelector('.diaporama-commandes');
if (diaporama && commandes) initialiser();

function initialiser() {
  const diapositives = [...diaporama.querySelectorAll('.diapositive')];
  if (diapositives.length < 2) return;
  const points = [...commandes.querySelectorAll('.diaporama-point')];
  const pause = commandes.querySelector('.diaporama-pause');
  const duree = Number(diaporama.dataset.duree) || 6500;
  const FONDU = 1600; // ms, doit couvrir la transition d’opacité du CSS

  let index = 0;
  let enPause = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = true;
  let minuterie = 0;
  let nettoyage = 0;

  /** (Re)lance la minuterie et le trait de progression de la photo affichée. */
  function programmer() {
    clearTimeout(minuterie);
    const actif = !enPause && visible && !document.hidden;
    hero.classList.toggle('diaporama-arrete', !actif); // fige le lent zoom
    for (const p of points) p.classList.remove('en-cours');
    if (!actif) return;
    void points[index].offsetWidth; // redémarre l’animation du trait
    points[index].classList.add('en-cours');
    minuterie = setTimeout(() => aller(index + 1), duree);
  }

  function aller(cible) {
    const suivant = (cible + diapositives.length) % diapositives.length;
    if (suivant !== index) {
      const sortante = diapositives[index];
      clearTimeout(nettoyage);
      for (const d of diapositives) d.classList.remove('est-sortante');
      // La sortante garde son lent zoom pendant le fondu (même animation, pas de saut).
      sortante.classList.replace('est-active', 'est-sortante');
      diapositives[suivant].classList.add('est-active');
      nettoyage = setTimeout(() => sortante.classList.remove('est-sortante'), FONDU);
      index = suivant;
      points.forEach((p, n) => (n === index ? p.setAttribute('aria-current', 'true') : p.removeAttribute('aria-current')));
    }
    programmer();
  }

  function majPause() {
    diaporama.classList.toggle('en-pause', enPause);
    pause.dataset.etat = enPause ? 'pause' : 'lecture';
    pause.setAttribute('aria-label', enPause ? 'Lancer le diaporama' : 'Mettre le diaporama en pause');
  }

  for (const p of points) p.addEventListener('click', () => aller(Number(p.dataset.index)));
  pause.addEventListener('click', () => {
    enPause = !enPause;
    majPause();
    programmer();
  });
  document.addEventListener('visibilitychange', programmer);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entree]) => {
      visible = entree.isIntersecting;
      programmer();
    }).observe(hero);
  }

  commandes.hidden = false;
  majPause();
  programmer();
}
