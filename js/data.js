/* Données pédagogiques du jeu : cartes du backlog et aléas agiles. */
window.DonneesJeu = Object.freeze({
  cartesTaches: Object.freeze([
    Object.freeze({
      id: "retour-client",
      titre: "Clarifier un besoin client",
      description: "Échanger avec les utilisateurs pour comprendre le problème à résoudre.",
      categorie: "Découverte",
      points: 3
    }),
    Object.freeze({
      id: "tests-automatises",
      titre: "Ajouter des tests automatisés",
      description: "Sécuriser le comportement existant avant de faire évoluer le produit.",
      categorie: "Qualité",
      points: 5
    }),
    Object.freeze({
      id: "prototype",
      titre: "Tester un prototype",
      description: "Recueillir tôt des retours sur une solution avant de l’industrialiser.",
      categorie: "Valeur produit",
      points: 3
    }),
    Object.freeze({
      id: "refactorisation",
      titre: "Réduire la dette technique",
      description: "Simplifier une zone complexe pour faciliter les changements à venir.",
      categorie: "Amélioration",
      points: 5
    })
  ]),
  cartesEvenements: Object.freeze([
    Object.freeze({
      id: "retour-tardif",
      titre: "Un retour client tardif",
      description: "Une partie prenante découvre une fonctionnalité et demande des ajustements."
    }),
    Object.freeze({
      id: "incident-production",
      titre: "Un incident en production",
      description: "Un défaut touche les utilisateurs et demande une réponse collective."
    }),
    Object.freeze({
      id: "absence-imprevue",
      titre: "Une absence imprévue",
      description: "La capacité de l’équipe est temporairement réduite."
    }),
    Object.freeze({
      id: "demande-urgente",
      titre: "Une demande urgente",
      description: "Une nouvelle priorité vient perturber le plan du sprint."
    })
  ])
});
