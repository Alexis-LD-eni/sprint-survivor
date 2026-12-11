/* Données pédagogiques du jeu : tickets du backlog et aléas agiles. */
window.DonneesJeu = Object.freeze({
  cartesTaches: Object.freeze([
    Object.freeze({
      id: "fonctionnalite-prioritaire",
      titre: "Développer une fonctionnalité client prioritaire",
      description: "Livrer le besoin le plus important pour les utilisateurs, même si cela laisse moins de temps au soin technique.",
      categorie: "Valeur client",
      points: 4,
      effets: Object.freeze({ client: 15, qualite: -5, equipe: 0 })
    }),
    Object.freeze({
      id: "tests-automatises",
      titre: "Écrire les tests automatisés et refactorer",
      description: "Sécuriser le comportement du produit tout en améliorant la structure du code.",
      categorie: "Qualité",
      points: 3,
      effets: Object.freeze({ client: 0, qualite: 15, equipe: 5 })
    }),
    Object.freeze({
      id: "feature-rush",
      titre: "Livrer en urgence sans tests (Feature Rush)",
      description: "Gagner rapidement en valeur visible, au prix d’un risque accru de régressions et de pression sur l’équipe.",
      categorie: "Raccourci risqué",
      points: 3,
      effets: Object.freeze({ client: 20, qualite: -20, equipe: -10 })
    }),
    Object.freeze({
      id: "atelier-affinage",
      titre: "Atelier d’affinage avec le client (refinement)",
      description: "Clarifier les besoins et découper les éléments du backlog avant leur développement.",
      categorie: "Collaboration",
      points: 2,
      effets: Object.freeze({ client: 10, qualite: 5, equipe: 0 })
    }),
    Object.freeze({
      id: "dette-technique",
      titre: "Corriger la dette technique critique",
      description: "Résorber un point de fragilité qui ralentit les changements et menace la stabilité.",
      categorie: "Qualité",
      points: 4,
      effets: Object.freeze({ client: 0, qualite: 20, equipe: 0 })
    }),
    Object.freeze({
      id: "pair-programming",
      titre: "Faire du pair programming",
      description: "Résoudre un problème à deux et partager les connaissances dans l’équipe.",
      categorie: "Équipe",
      points: 2,
      effets: Object.freeze({ client: 0, qualite: 5, equipe: 10 })
    }),
    Object.freeze({
      id: "ameliorer-parcours",
      titre: "Simplifier le parcours d’inscription",
      description: "Réduire les frictions dans un parcours utilisé par les nouveaux clients.",
      categorie: "Expérience client",
      points: 3,
      effets: Object.freeze({ client: 10, qualite: 0, equipe: 5 })
    }),
    Object.freeze({
      id: "corriger-bug-production",
      titre: "Corriger un bug signalé en production",
      description: "Rétablir un comportement attendu et ajouter une vérification pour éviter sa réapparition.",
      categorie: "Fiabilité",
      points: 3,
      effets: Object.freeze({ client: 5, qualite: 10, equipe: 0 })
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
