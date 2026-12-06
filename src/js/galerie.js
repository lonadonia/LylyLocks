// LylyLocks — photos : rangées défilantes par style, section « Avant · après »
// et visionneuse partagée (fenêtre <dialog> : clavier, toucher, Échap, retour du focus).
// La visionneuse parcourt la collection de la photo ouverte ([data-collection]).
// Sans JavaScript, chaque rangée défile au doigt ou à la molette et chaque photo
// ouvre simplement l’image.

const mouvementReduit = window.matchMedia('(prefers-reduced-motion: reduce)');
for (const rangee of document.querySelectorAll('.rangee')) initialiserRangee(rangee);
initialiserVisionneuse();

/** Flèches « précédentes / suivantes » d’une rangée, affichées seulement si elle déborde. */
function initialiserRangee(rangee) {
  const piste = rangee.querySelector('.piste');
  const fleches = rangee.querySelector('.rangee-fleches');
  if (!piste || !fleches) return;
  const boutons = [...fleches.querySelectorAll('.rangee-fleche')];

  const mettreAJour = () => {
    const max = piste.scrollWidth - piste.clientWidth;
    fleches.hidden = max < 2;
    for (const b of boutons) {
      const bout = Number(b.dataset.sens) < 0 ? piste.scrollLeft <= 1 : piste.scrollLeft >= max - 1;
      b.setAttribute('aria-disabled', String(bout)); // reste focalisable : le focus n’est jamais perdu
    }
  };

  for (const b of boutons) {
    b.addEventListener('click', () => {
      if (b.getAttribute('aria-disabled') === 'true') return;
      const pas = Math.max(piste.clientWidth * 0.8, 160) * Number(b.dataset.sens);
      piste.scrollBy({ left: pas, behavior: mouvementReduit.matches ? 'auto' : 'smooth' });
    });
  }
  piste.addEventListener('scroll', mettreAJour, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(mettreAJour).observe(piste);
  mettreAJour();
}

function initialiserVisionneuse() {
  const dialogue = document.getElementById('visionneuse');
  if (!dialogue || typeof dialogue.showModal !== 'function') return; // le lien vers l’image reste valable

  const cadre = dialogue.querySelector('#visionneuse-cadre');
  const legende = dialogue.querySelector('#visionneuse-legende');
  const compteur = dialogue.querySelector('#visionneuse-compteur');
  let liste = [];
  let nom = '';
  let index = 0;
  let image = null; // créée à la première ouverture

  function montrer() {
    const tuile = liste[index];
    const vignette = tuile.querySelector('img');
    const largeur = Number(tuile.dataset.largeur);
    const hauteur = Number(tuile.dataset.hauteur);
    if (!image) {
      image = document.createElement('img');
      image.decoding = 'async';
      cadre.append(image);
    }
    image.width = largeur;
    image.height = hauteur;
    // Petits originaux (206 px) : agrandis au plus de 1,6 fois pour rester lisibles.
    image.style.setProperty('--l', `${Math.round(largeur > 400 ? largeur : largeur * 1.6)}px`);
    image.style.setProperty('--ratio', `${largeur} / ${hauteur}`);
    image.src = tuile.href;
    image.alt = vignette.alt;
    legende.textContent = ('avantApres' in tuile.dataset ? 'Avant · après — ' : '') + tuile.dataset.legende;
    compteur.textContent = `${nom} · ${index + 1} / ${liste.length}`;
    for (const pas of [-1, 1]) new Image().src = liste[(index + pas + liste.length) % liste.length].href; // préchargement local
  }

  const aller = (pas) => {
    index = (index + pas + liste.length) % liste.length;
    montrer();
  };

  document.addEventListener('click', (evenement) => {
    const tuile = evenement.target.closest('a.tuile');
    const collection = tuile?.closest('[data-collection]');
    if (!collection || evenement.button !== 0 || evenement.metaKey || evenement.ctrlKey || evenement.shiftKey || evenement.altKey) return;
    evenement.preventDefault();
    liste = [...collection.querySelectorAll('a.tuile')];
    nom = collection.dataset.nom ?? '';
    index = liste.indexOf(tuile);
    montrer();
    dialogue.showModal();
  });

  dialogue.querySelector('.visionneuse-precedent').addEventListener('click', () => aller(-1));
  dialogue.querySelector('.visionneuse-suivant').addEventListener('click', () => aller(1));
  dialogue.querySelector('.visionneuse-fermer').addEventListener('click', () => dialogue.close());

  dialogue.addEventListener('keydown', (evenement) => {
    if (evenement.key === 'ArrowLeft' || evenement.key === 'ArrowRight') {
      evenement.preventDefault();
      aller(evenement.key === 'ArrowLeft' ? -1 : 1);
    }
  });

  // Glisser à gauche / à droite ; un toucher hors de la photo ferme.
  let depart = null;
  let glisse = false;
  dialogue.addEventListener('pointerdown', (evenement) => {
    depart = { x: evenement.clientX, y: evenement.clientY };
    glisse = false;
  });
  dialogue.addEventListener('pointerup', (evenement) => {
    if (!depart) return;
    const dx = evenement.clientX - depart.x;
    const dy = evenement.clientY - depart.y;
    depart = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      glisse = true;
      aller(dx < 0 ? 1 : -1);
    }
  });
  dialogue.addEventListener('click', (evenement) => {
    if (glisse) {
      glisse = false;
      return;
    }
    if (evenement.target === dialogue || evenement.target.classList.contains('visionneuse-scene')) dialogue.close();
  });

  // À la fermeture : focus sur la vignette de la photo affichée (amenée à l’écran dans sa rangée).
  dialogue.addEventListener('close', () => {
    const cible = liste[index];
    if (!cible) return;
    cible.focus({ preventScroll: true });
    cible.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
}
