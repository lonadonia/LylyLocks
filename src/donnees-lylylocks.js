/**
 * LylyLocks — DONNÉES DU SITE (le seul fichier de contenu à modifier)
 * ---------------------------------------------------------------------------
 * Tout ce qui est propre à l’activité se trouve ici : marque, catalogue des
 * prestations et durées, photos, coordonnées, mode de prise de rendez-vous.
 *
 * Après modification :   node build.mjs      (régénère le dossier dist/)
 *
 * ⚠ Les prestations, durées, coordonnées et le parcours de rendez-vous
 *   ci-dessous sont des DONNÉES DE DÉMONSTRATION. Remplacez-les par des
 *   informations validées par LylyLocks avant toute mise en ligne publique,
 *   puis passez `apercu.actif` à false.
 *
 * Écriture : tapez des espaces normales, le site ajoute lui-même les espaces
 * insécables françaises (« 1 h 30 », « 45 min », « : »…).
 */
export default {
  marque: {
    nom: 'LylyLocks',
    // Texte présent dans le logo d’origine.
    logo: {
      webp: 'images/logo-lyly-coiff-locks.webp',
      png: 'images/logo-lyly-coiff-locks.png',
      largeur: 206,
      hauteur: 206,
      alt: 'Logo Lyly Coiff Locks',
    },
  },

  // Bandeau d’aperçu : visible tant que les données ne sont pas validées.
  apercu: {
    actif: true,
    libelle: 'Aperçu · Données fictives',
  },

  page: {
    titre: 'LylyLocks — Coiffure et entretien des locks',
    description:
      'LylyLocks : coupes, coiffage et prestations techniques pour locks, avec la durée estimée de chaque prestation.',
  },

  accueil: {
    surtitre: 'Lyly Coiff Locks', // nom inscrit sur le logo
    // Une ligne par élément : contrôle la coupe du grand titre.
    // *mot* : en italique doré.
    titre: ['Coiffure et', '*entretien*', 'des locks'],
    introduction:
      'Coupes, coiffage et prestations techniques, avec la durée estimée de chaque rendez-vous.',
    action: 'Voir les prestations',
    lienRealisations: 'Voir les réalisations',
    // Trois photos de la galerie (par `id`) montrées en pastilles sous les boutons.
    pastilles: ['chignon-bordeaux-profil', 'locks-torsadees-encadrant-visage', 'chignon-haut-boucle'],

    // Diaporama plein écran (fondu enchaîné, pause possible). Photos d’ambiance
    // fournies par Growmaz — elles ne proviennent pas de la page de LylyLocks ;
    // décoratives, donc sans texte alternatif.
    // Fichiers : images/ouverture/<nom>-800|1200|1672.webp et <nom>-800|1672.jpg
    // `position` : point de l’image gardé visible quand elle est recadrée (écran en hauteur).
    diapositives: [
      { nom: 'chignon-fond-beige', position: '78% 22%' },      // chignon volumineux, mur beige
      { nom: 'locks-longues-fond-brun', position: '74% 28%' }, // locks longues de profil, fond brun
      { nom: 'locks-longues-mur-ombre', position: '80% 26%' }, // de dos, mur ocre et ombre de feuillage
    ],
    dureeDiapositive: 6500, // millisecondes
  },

  prestations: {
    titre: 'Prestations',
    introduction:
      'Chaque prestation indique sa durée estimée. Choisissez-en une pour préparer votre demande de rendez-vous.',
    // Prix masqués par défaut. Pour les afficher : renseignez `prix`
    // (ex. 'À partir de 40 €') sur chaque prestation et passez ceci à true.
    afficherPrix: false,
    groupes: [
      {
        id: 'coupes-coiffage',
        titre: 'Coupes & coiffage',
        photo: 'locks-relevees-profil', // vignette tirée de la galerie (par `id`)
        services: [
          {
            id: 'coupe-mise-en-forme',
            nom: 'Coupe et mise en forme',
            description: 'Ajustement des longueurs et mise en forme adaptée au volume des locks.',
            duree: '45 min',
            prix: null,
          },
          {
            id: 'finitions-contours',
            nom: 'Finitions et contours',
            description: 'Finitions autour du visage et de la nuque.',
            duree: '30 min',
            prix: null,
          },
          {
            id: 'coiffage-locks',
            nom: 'Coiffage des locks',
            description: 'Mise en forme des locks selon la silhouette souhaitée.',
            duree: '45 min à 1 h',
            prix: null,
          },
        ],
      },
      {
        id: 'prestations-techniques',
        titre: 'Prestations techniques',
        photo: 'racines-reprises-nuque',
        services: [
          {
            id: 'entretien-racines',
            nom: 'Entretien des racines',
            description: 'Reprise des repousses et remise en forme des séparations.',
            duree: '1 h 30 à 2 h',
            prix: null,
          },
          {
            id: 'entretien-twist',
            nom: 'Entretien et twist',
            description: 'Entretien des racines suivi d’une finition en twists.',
            duree: '1 h 45 à 2 h 30',
            prix: null,
          },
          {
            id: 'depart-locks',
            nom: 'Départ de locks',
            description: 'Préparation des sections et création du départ de locks.',
            duree: '2 h 30 à 4 h',
            prix: null,
          },
          {
            id: 'reparation-ciblee',
            nom: 'Réparation ciblée',
            description: 'Reprise de quelques locks fragilisées, selon leur état.',
            duree: '1 h à 1 h 30',
            prix: null,
          },
        ],
      },
    ],
  },

  realisations: {
    titre: 'Réalisations',
    introduction: 'Les photos publiées sur la page Facebook de LylyLocks, rangées par style. Faites défiler chaque rangée.',
    // Les photos marquées `avantApres: true` forment la section « Avant · après » ;
    // les autres sont rangées par catégorie, dans l’ordre ci-dessous.
    avantApres: {
      titre: 'Avant · après',
      introduction: 'Des photos en deux volets publiées par LylyLocks : à gauche avant, à droite après.',
    },
    // Originaux de 206 × 206 px, copiés tels quels dans images/realisations/<id>.jpg.
    // Une photo peut indiquer src, largeur, hauteur et une version grand.
    dossier: 'images/realisations',
    categories: [
      { id: 'chignons', libelle: 'Chignons' },
      { id: 'twists', libelle: 'Twists & boucles' },
      { id: 'coiffes', libelle: 'Coiffés & tresses' },
      { id: 'entretien', libelle: 'Entretien & départs' },
      { id: 'seance', libelle: 'Séance photo' },
    ],
    photos: [
      { id: 'locks-relevees-profil', categorie: 'chignons', legende: 'Locks relevées, de profil', alt: 'Locks courtes relevées sur le dessus de la tête, séparations en croisillons et bague dorée, vue de profil.' },
      { id: 'locks-longues-tressees-dos', categorie: 'coiffes', legende: 'Locks longues tressées, de dos', alt: 'Locks longues réunies en tresses, séparations en losanges à l’arrière de la tête, vue de dos.' },
      { id: 'locks-torsadees-encadrant-visage', categorie: 'twists', legende: 'Twists encadrant le visage', alt: 'Locks torsadées mi-longues encadrant un visage souriant, vue de face.' },
      { id: 'chignon-bordeaux-profil', categorie: 'chignons', legende: 'Chignon bordeaux, de profil', alt: 'Chignon de locks couleur bordeaux à l’arrière de la tête, séparations nettes, vue de profil devant des fleurs rouges.' },
      { id: 'avant-apres-reprise-racines', categorie: 'entretien', avantApres: true, legende: 'Reprise des racines', alt: 'Avant et après : à gauche, repousses volumineuses au-dessus des locks ; à droite, racines reprises et séparations nettes, vue de dessus.' },
      { id: 'seance-photo-portrait-sourire', categorie: 'seance', legende: 'Séance photo, locks longues', alt: 'Portrait en séance photo : visage souriant, yeux fermés, locks longues retenues par un bandeau.' },
      { id: 'chignon-haut-boucle', categorie: 'chignons', legende: 'Chignon haut bouclé', alt: 'Locks relevées en chignon haut aux pointes bouclées, séparations visibles sur le côté, vue de profil.' },
      { id: 'twists-boucles-vue-de-dessus', categorie: 'twists', legende: 'Twists aux pointes bouclées', alt: 'Locks courtes en twists aux pointes bouclées, séparations dessinées, vue de dessus.' },
      { id: 'twists-rabattues-arriere', categorie: 'coiffes', legende: 'Twists rabattues vers l’arrière', alt: 'Locks épaisses torsadées et rabattues vers l’arrière, séparations en croisillons, vue de profil.' },
      { id: 'chignon-bagues-dorees-fleurs', categorie: 'chignons', legende: 'Chignon orné de bagues dorées', alt: 'Chignon de locks orné de petites bagues dorées, nuque dégagée, devant des fleurs roses.' },
      { id: 'locks-plaquees-cote', categorie: 'coiffes', legende: 'Locks plaquées sur le côté', alt: 'Locks plaquées sur le côté de la tête en motif de séparations, vue de profil.' },
      { id: 'avant-apres-pointes-blondes', categorie: 'entretien', avantApres: true, legende: 'Racines reprises, pointes blondes', alt: 'Avant et après : à gauche, repousses au sommet de la tête et locks aux pointes blondes ; à droite, racines reprises en motif étoilé.' },
      { id: 'chignon-spirale-vue-de-dessus', categorie: 'chignons', legende: 'Chignon en spirale', alt: 'Locks enroulées en chignon spirale sur le dessus de la tête, vue de dessus.' },
      { id: 'boucles-vue-de-dessus', categorie: 'twists', legende: 'Locks bouclées en couronne', alt: 'Locks courtes bouclées en spirales tout autour de la tête, séparations nettes, vue de dessus.' },
      { id: 'seance-photo-sentier', categorie: 'seance', legende: 'Séance photo en forêt', alt: 'Séance photo sur un sentier en forêt, locks longues portées sur l’épaule.' },
      { id: 'queue-haute-separations', categorie: 'chignons', legende: 'Queue haute, séparations dessinées', alt: 'Locks attachées en queue haute, séparations dessinées sur le côté, vue de profil.' },
      { id: 'locks-roulees-cote', categorie: 'coiffes', legende: 'Locks roulées sur le côté', alt: 'Locks châtain clair roulées et rabattues sur le côté, vue de profil.' },
      { id: 'racines-reprises-nuque', categorie: 'entretien', legende: 'Racines reprises à la nuque', alt: 'Main soulevant des locks fines pour montrer des racines reprises et des séparations nettes à la nuque.' },
      { id: 'locks-bouclees-vue-de-dessus', src: 'images/locks-bouclees-vue-de-dessus-480.jpg', largeur: 480, hauteur: 480, grand: 'images/locks-bouclees-vue-de-dessus-960.jpg', grandLargeur: 960, grandHauteur: 959, categorie: 'twists', legende: 'Locks bouclées, vue de dessus', alt: 'Locks bouclées vues de dessus, séparations nettes et racines visibles au sommet de la tête, sur fond de verdure.' },
      { id: 'chignon-separations-etoile', categorie: 'chignons', legende: 'Chignon, séparations en étoile', alt: 'Locks relevées en chignon, séparations en étoile sur le côté de la tête, vue de profil.' },
      { id: 'twists-rabattues-cote', categorie: 'coiffes', legende: 'Twists rabattues sur le côté', alt: 'Locks torsadées rabattues sur le côté, séparations dessinées, vue de profil.' },
      { id: 'twists-pointes-blondes', categorie: 'twists', legende: 'Twists aux pointes blondes', alt: 'Locks courtes en twists aux pointes blondes, vue de dessus.' },
      { id: 'seance-photo-portrait', categorie: 'seance', legende: 'Séance photo, chignon', alt: 'Portrait en séance photo : sourire, locks relevées en chignon, vue de trois quarts.' },
      { id: 'avant-apres-locks-mi-longues', categorie: 'entretien', avantApres: true, legende: 'Locks mi-longues reprises', alt: 'Avant et après : à gauche, locks mi-longues aux racines gonflées ; à droite, locks lissées et séparations nettes, vue de dos.' },
      { id: 'chignon-bagues-dorees-profil', categorie: 'chignons', legende: 'Chignon et bagues dorées', alt: 'Locks relevées en chignon ornées de bagues dorées, séparations en croisillons, vue de profil.' },
      { id: 'locks-longues-tressees-dos-2', categorie: 'coiffes', legende: 'Locks longues tressées en épis', alt: 'Locks longues tressées en épis, séparations en losanges, vue de dos.' },
      { id: 'twists-longues-assis', categorie: 'twists', legende: 'Twists longues', alt: 'Personne assise, locks longues torsadées tombant sur les épaules.' },
      { id: 'chignon-torsade-profil', categorie: 'chignons', legende: 'Chignon torsadé, de profil', alt: 'Locks torsadées relevées en chignon, séparations visibles au-dessus de l’oreille, vue de profil.' },
      { id: 'avant-apres-twists', categorie: 'entretien', avantApres: true, legende: 'Locks reprises en twists', alt: 'Avant et après : à gauche, locks aux racines gonflées ; à droite, locks reprises en twists, séparations nettes, vue de dos.' },
      { id: 'locks-rabattues-motif', categorie: 'coiffes', legende: 'Locks rabattues, motif dessiné', alt: 'Locks rabattues vers l’arrière, séparations dessinées en motif sur le côté de la tête, vue de profil.' },
      { id: 'twists-courtes-vue-de-dessus', categorie: 'twists', legende: 'Twists courtes', alt: 'Locks courtes en twists, séparations en croisillons, vue de dessus.' },
      { id: 'chignon-bordeaux-cote', categorie: 'chignons', legende: 'Chignon bordeaux, de côté', alt: 'Chignon de locks couleur bordeaux et locks fines dans la nuque, séparations en losanges, vue de côté.' },
      { id: 'seance-photo-riviere', categorie: 'seance', legende: 'Coiffage au bord de la rivière', alt: 'Séance photo en extérieur : une femme arrange les locks longues d’une autre, assise au bord d’une rivière.' },
      { id: 'locks-torsadees-rabattues', categorie: 'coiffes', legende: 'Locks torsadées vers l’arrière', alt: 'Locks torsadées rabattues sur le côté et vers l’arrière, séparations en croisillons, vue de profil.' },
      { id: 'twists-motif-vue-de-dessus', categorie: 'twists', legende: 'Twists, séparations en étoile', alt: 'Locks en twists, séparations dessinées en étoiles, vue de dessus.' },
      { id: 'locks-fines-nuque', categorie: 'entretien', legende: 'Locks fines à la nuque', alt: 'Main tenant des locks fines à la nuque, séparations nettes à la racine.' },
      { id: 'queue-haute-volume', categorie: 'chignons', legende: 'Queue haute volumineuse', alt: 'Locks relevées en queue haute volumineuse, séparations nettes sur le côté, vue de dos.' },
      { id: 'twists-epaisses-profil', categorie: 'coiffes', legende: 'Twists épaisses, de profil', alt: 'Locks épaisses torsadées rabattues vers l’arrière, vue de profil.' },
      { id: 'twists-mi-longues-assis', categorie: 'twists', legende: 'Twists mi-longues', alt: 'Personne assise, locks mi-longues en twists, séparations nettes, vue de dessus.' },
      { id: 'locks-relevees-trois-quarts', categorie: 'chignons', legende: 'Locks relevées, de trois quarts', alt: 'Locks courtes relevées sur le dessus de la tête, bague dorée, vue de trois quarts dos.' },
      { id: 'avant-apres-depart-twists', categorie: 'entretien', avantApres: true, legende: 'Départ de locks en twists', alt: 'Avant et après : à gauche, cheveux naturels courts ; à droite, départ de locks en twists, séparations nettes.' },
      { id: 'locks-plaquees-profil', categorie: 'coiffes', legende: 'Locks plaquées, de profil', alt: 'Locks plaquées vers l’arrière, séparations en croisillons sur le côté, vue de profil.' },
      { id: 'locks-torsadees-sourire', categorie: 'twists', legende: 'Twists mi-longues, de face', alt: 'Locks torsadées mi-longues encadrant un visage souriant, lunettes, vue de trois quarts.' },
      { id: 'chignon-torsade-cote', categorie: 'chignons', legende: 'Chignon torsadé, de côté', alt: 'Locks torsadées relevées en chignon, séparations en croisillons, vue de côté.' },
      { id: 'seance-photo-mise-en-beaute', categorie: 'seance', legende: 'Mise en beauté en séance photo', alt: 'Mise en beauté pendant une séance photo, locks fines relevées.' },
      { id: 'locks-pointes-blondes-dos', categorie: 'entretien', legende: 'Locks aux pointes blondes', alt: 'Locks courtes aux pointes blondes, vue de dos.' },
      { id: 'tresse-laterale', categorie: 'coiffes', legende: 'Tresse sur le côté', alt: 'Locks réunies en tresse sur le côté, séparations dessinées, vue de trois quarts.' },
      { id: 'twists-vue-de-dessus', categorie: 'twists', legende: 'Twists, vue de dessus', alt: 'Locks en twists, séparations en croisillons, vue de dessus.' },
      { id: 'chignon-bagues-dorees-dos', categorie: 'chignons', legende: 'Chignon et bagues dorées, de dos', alt: 'Chignon de locks orné de bagues dorées, nuque dégagée, vue de dos.' },
      { id: 'locks-longues-dos', categorie: 'entretien', legende: 'Locks longues, de dos', alt: 'Locks longues et fines tombant dans le dos, vue de dos.' },
      { id: 'locks-plaquees-motif', categorie: 'coiffes', legende: 'Locks plaquées, motif sur le côté', alt: 'Locks plaquées en motif de séparations sur le côté de la tête, vue de trois quarts.' },
      { id: 'twists-boucles-vue-de-dessus-2', categorie: 'twists', legende: 'Twists bouclées, vue de dessus', alt: 'Locks courtes en twists aux pointes bouclées, séparations en croisillons, vue de dessus.' },
      { id: 'chignon-bagues-dorees-fleurs-dos', categorie: 'chignons', legende: 'Chignon orné, de dos', alt: 'Chignon de locks orné de bagues dorées, nuque dégagée, vue de dos devant des fleurs.' },
      { id: 'locks-longues-brunes-dos', categorie: 'entretien', legende: 'Locks longues aux pointes brunes', alt: 'Locks longues et lisses aux pointes brunes, vue de dos.' },
      { id: 'twists-rabattues-vue-de-dessus', categorie: 'coiffes', legende: 'Twists rabattues, vue de dessus', alt: 'Locks torsadées rabattues vers l’arrière, séparations en croisillons, vue de dessus.' },
      { id: 'twists-mi-longues-dos', categorie: 'twists', legende: 'Twists, de dos', alt: 'Locks mi-longues en twists, séparations en croisillons, vue de dos.' },
      { id: 'chignon-haut-boucle-2', categorie: 'chignons', legende: 'Chignon haut, de trois quarts', alt: 'Locks relevées en chignon haut aux pointes bouclées, perles dans les mèches, vue de trois quarts.' },
      { id: 'cheveux-naturels-dos', categorie: 'entretien', legende: 'Cheveux naturels, de dos', alt: 'Cheveux naturels crépus et volumineux, vue de dos.' },
      { id: 'locks-longues-tressees-dos-3', categorie: 'coiffes', legende: 'Locks tressées, de trois quarts', alt: 'Locks longues tressées en épis, séparations en losanges, vue de trois quarts dos.' },
      { id: 'twists-longues-vue-de-dessus', categorie: 'twists', legende: 'Twists longues, vue de dessus', alt: 'Locks longues torsadées, séparations en croisillons, vue de dessus.' },
      { id: 'chignon-locks-bordeaux', categorie: 'chignons', legende: 'Chignon de locks bordeaux', alt: 'Chignon de locks couleur bordeaux sur le haut de la tête, séparations nettes, vue de trois quarts dos.' },
      { id: 'locks-longues-chatain-dos', categorie: 'entretien', legende: 'Locks longues châtain', alt: 'Locks longues aux reflets châtain, vue de dos.' },
      { id: 'chignon-bas-boucle', categorie: 'chignons', legende: 'Chignon bas bouclé', alt: 'Locks plaquées en motif étoilé et réunies en chignon bas bouclé, vue de profil.' },
      { id: 'twists-longues-assis-2', categorie: 'twists', legende: 'Twists longues, de profil', alt: 'Personne assise, locks longues torsadées, vue de profil.' },
      { id: 'deux-coiffures-dos', categorie: 'chignons', legende: 'Deux coiffures, de dos', alt: 'Deux personnes de dos : l’une porte un chignon de locks, l’autre des twists.' },
      { id: 'twists-vue-de-dessus-terrasse', categorie: 'twists', legende: 'Twists mi-longues reprises', alt: 'Locks reprises en twists mi-longues, séparations nettes, vue de dessus.' },
      { id: 'chignon-bordeaux-fleurs', categorie: 'chignons', legende: 'Chignon bordeaux et fleurs', alt: 'Chignon de locks couleur bordeaux, locks fines dans la nuque, vue de côté devant des fleurs.' },
      { id: 'boucles-vue-de-dessus-2', categorie: 'twists', legende: 'Locks bouclées, tête inclinée', alt: 'Locks courtes bouclées en spirales, séparations nettes, tête inclinée vers l’avant.' },
      { id: 'chignon-bagues-dorees-dos-2', categorie: 'chignons', legende: 'Chignon bas orné', alt: 'Chignon bas de locks orné de bagues dorées, vue de dos.' },
      { id: 'queue-haute-profil', categorie: 'chignons', legende: 'Queue haute, de profil', alt: 'Locks relevées en queue haute volumineuse, séparations en arc sur le côté, vue de profil.' },
      { id: 'chignon-bas-profil', categorie: 'chignons', legende: 'Chignon bas, de profil', alt: 'Locks plaquées en croisillons et réunies en chignon bas, vue de profil.' },
      { id: 'chignon-separations-arc', categorie: 'chignons', legende: 'Chignon, séparations en arc', alt: 'Locks relevées en chignon, séparations dessinées en arc, vue de dessus.' },
    ],
  },
  infos: {
    titre: 'Informations pratiques',
    // Affichées en texte simple (pas de liens d’appel ni d’e-mail).
    adresse: '12, rue de l’Atelier · Ville Démo',
    horaires: 'Du mardi au samedi, de 10 h à 19 h',
    telephone: '+33 6 XX XX XX XX',
    email: 'bonjour@lylylocks.example',
  },

  reservation: {
    titre: 'Rendez-vous',

    /**
     * MODE DE PRISE DE RENDEZ-VOUS
     *   'demo'  → simulation sur la page (aucun envoi, aucune donnée stockée)
     *   'lien'  → bouton « Prendre rendez-vous » vers un outil de réservation
     *             approuvé (renseigner `lienExterne`, adresse en https://)
     *   'canal' → bouton « Demander un rendez-vous » vers un canal approuvé
     *             (renseigner `canal.type` et `canal.destination`)
     * Si la destination manque ou est invalide, le site revient
     * automatiquement à la démonstration.
     */
    mode: 'demo',

    lienExterne: '', // ex. 'https://reservation.exemple/lylylocks'

    canal: {
      type: '', //       'whatsapp' | 'messenger' | 'telephone' | 'email'
      destination: '', // whatsapp : numéro international, ex. '+33 6 12 34 56 78'
      //                  messenger : nom de la page, ex. 'lylylocks'
      //                  telephone : numéro, ex. '+33 6 12 34 56 78'
      //                  email     : adresse, ex. 'contact@exemple.fr'
    },

    // Message prérempli (WhatsApp et e-mail). {prestation}, {duree}, {moment}
    // sont remplacés ; le texte est encodé dans le lien automatiquement.
    modeleMessage:
      'Bonjour, je souhaite demander un rendez-vous pour la prestation « {prestation} » (durée estimée : {duree}). Moment souhaité : {moment}.',
    objetEmail: 'Demande de rendez-vous : {prestation}',

    moments: [
      { id: 'sans-preference', libelle: 'Sans préférence' },
      { id: 'matin', libelle: 'Matin' },
      { id: 'apres-midi', libelle: 'Après-midi' },
    ],

    textes: {
      demo: 'Choisissez une prestation et, si vous le souhaitez, un moment de la journée. La demande est simulée sur cette page : rien n’est envoyé.',
      lien: 'Choisissez une prestation, puis poursuivez sur la page de réservation de LylyLocks.',
      canal: 'Choisissez une prestation et, si vous le souhaitez, un moment de la journée. Votre demande s’ouvrira dans {canal}.',
      infoMode: {
        demo: 'Simulation sur la page',
        lien: 'Réservation en ligne',
        canal: 'Demande par {canal}',
      },
    },
  },
};
