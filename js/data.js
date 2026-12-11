/* Données pédagogiques du jeu : tickets du backlog et aléas agiles. */
window.DonneesJeu = Object.freeze({
  cartesTaches: Object.freeze([
    Object.freeze({
      id: "fonctionnalite-prioritaire",
      titre: "Développer une fonctionnalité client prioritaire",
      description: "Livrer le besoin le plus important pour les utilisateurs, même si cela laisse moins de temps au soin technique.",
      categorie: "Valeur client",
      tags: Object.freeze(["developpement"]),
      points: 4,
      effets: Object.freeze({ client: 15, qualite: -5, equipe: 0 })
    }),
    Object.freeze({
      id: "tests-automatises",
      titre: "Écrire les tests automatisés et refactorer",
      description: "Sécuriser le comportement du produit tout en améliorant la structure du code.",
      categorie: "Qualité",
      tags: Object.freeze(["qualite"]),
      points: 3,
      effets: Object.freeze({ client: 0, qualite: 15, equipe: 5 })
    }),
    Object.freeze({
      id: "feature-rush",
      titre: "Livrer en urgence sans tests (Feature Rush)",
      description: "Gagner rapidement en valeur visible, au prix d’un risque accru de régressions et de pression sur l’équipe.",
      categorie: "Raccourci risqué",
      tags: Object.freeze(["developpement"]),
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
      tags: Object.freeze(["qualite"]),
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
      tags: Object.freeze(["developpement"]),
      points: 3,
      effets: Object.freeze({ client: 10, qualite: 0, equipe: 5 })
    }),
    Object.freeze({
      id: "corriger-bug-production",
      titre: "Corriger un bug signalé en production",
      description: "Rétablir un comportement attendu et ajouter une vérification pour éviter sa réapparition.",
      categorie: "Fiabilité",
      tags: Object.freeze(["qualite"]),
      points: 3,
      effets: Object.freeze({ client: 5, qualite: 10, equipe: 0 })
    }),
    Object.freeze({
      id: "deploiement-vendredi",
      titre: "Déploiement vendredi soir",
      description: "Déployer avant le week-end : 60 % de chance de gagner la confiance du marché, 40 % de risque de crash en production.",
      categorie: "Risque calculé",
      tags: Object.freeze(["developpement"]),
      points: 3,
      effets: Object.freeze({ client: 0, qualite: 0, equipe: 0 }),
      risque: Object.freeze({
        probabiliteSucces: 60,
        effetsSucces: Object.freeze({ client: 25, qualite: 0, equipe: 0 }),
        effetsEchec: Object.freeze({ client: -15, qualite: -25, equipe: 0 })
      })
    }),
    Object.freeze({
      id: "bug-critique-bloquant",
      titre: "Bug Critique Bloquant",
      description: "Cette carte apparaît quand la qualité passe sous 35 %. Dépensez 3 points pour éviter une perte de 20 % de satisfaction client.",
      categorie: "Obligation critique",
      tags: Object.freeze(["qualite"]),
      points: 3,
      ajoutObligatoire: true,
      effets: Object.freeze({ client: 0, qualite: 0, equipe: 0 })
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
  ]),
  evenementsAgiles: Object.freeze([
    Object.freeze({
      id: "scope-creep",
      titre: "Demande hors-scope du Directeur Commercial dans les couloirs (Scope Creep)",
      contexte: "Le Directeur Commercial vous demande directement une fonctionnalité urgente, sans passer par le Product Owner.",
      choix: Object.freeze([
        Object.freeze({
          id: "accepter-demande-directe",
          titre: "Accepter en direct",
          description: "Répondre immédiatement à la demande du Directeur Commercial.",
          effets: Object.freeze({ client: 10, qualite: -10, equipe: -15 }),
          variationCapacite: 0
        }),
        Object.freeze({
          id: "passer-par-po",
          titre: "Passer par le Product Owner et le backlog",
          description: "Rendre la demande visible, la prioriser et la comparer au travail déjà prévu.",
          effets: Object.freeze({ client: -5, qualite: 0, equipe: 10 }),
          variationCapacite: 0
        })
      ])
    }),
    Object.freeze({
      id: "re-ecriture-totale",
      titre: "Le CTO exige un gel des fonctionnalités pour tout réécrire",
      contexte: "Le CTO propose de suspendre toute livraison afin de réécrire entièrement le produit.",
      choix: Object.freeze([
        Object.freeze({
          id: "tout-reecrire",
          titre: "Tout réécrire",
          description: "Geler les fonctionnalités et recommencer le produit depuis zéro.",
          effets: Object.freeze({ client: -20, qualite: 15, equipe: 0 }),
          variationCapacite: 0
        }),
        Object.freeze({
          id: "correctif-cible",
          titre: "Appliquer un correctif ciblé de deux jours",
          description: "Traiter le risque principal et réserver 20 % de capacité à la dette technique.",
          effets: Object.freeze({ client: 5, qualite: 10, equipe: 5 }),
          variationCapacite: 0
        })
      ])
    }),
    Object.freeze({
      id: "manager-retrospective",
      titre: "Un manager veut assister à la rétrospective pour « écouter » et noter la vélocité",
      contexte: "Sa présence et la prise de notes risquent de transformer un espace de confiance en séance d’évaluation.",
      choix: Object.freeze([
        Object.freeze({
          id: "accepter-manager",
          titre: "Accepter sa présence",
          description: "Laisser le manager observer et noter la vélocité (effet cargo cult).",
          effets: Object.freeze({ client: 0, qualite: 0, equipe: -20 }),
          variationCapacite: 0
        }),
        Object.freeze({
          id: "regle-vegas",
          titre: "Rappeler la Règle de Vegas et la sécurité psychologique",
          description: "Protéger la confidentialité des échanges et inviter le manager à partager ses besoins autrement.",
          effets: Object.freeze({ client: 0, qualite: 0, equipe: 15 }),
          variationCapacite: 0
        })
      ])
    }),
    Object.freeze({
      id: "definition-of-done",
      titre: "Pression pour passer des stories en Done sans tests pour tenir la date",
      contexte: "La date approche et une partie prenante demande de déclarer terminées des stories non testées.",
      choix: Object.freeze([
        Object.freeze({
          id: "done-sans-tests",
          titre: "Forcer le passage en Done",
          description: "Annoncer la livraison aujourd’hui et reporter le risque de régression.",
          effets: Object.freeze({ client: 15, qualite: -25, equipe: 0 }),
          variationCapacite: 0
        }),
        Object.freeze({
          id: "respecter-dod",
          titre: "Respecter la Definition of Done",
          description: "Ne livrer que du travail testé et conforme aux critères de qualité partagés.",
          effets: Object.freeze({ client: -10, qualite: 10, equipe: 0 }),
          variationCapacite: 0
        })
      ])
    }),
    Object.freeze({
      id: "bus-factor",
      titre: "Un développeur clé est le seul à connaître le module mobile (Bus Factor = 1)",
      contexte: "Une absence de cette personne pourrait bloquer les corrections et les évolutions du module mobile.",
      choix: Object.freeze([
        Object.freeze({
          id: "ignorer-bus-factor",
          titre: "Ne rien faire",
          description: "Garder le plan actuel et accepter cette dépendance à une seule personne.",
          effets: Object.freeze({ client: 0, qualite: -10, equipe: 0 }),
          variationCapacite: 0
        }),
        Object.freeze({
          id: "pair-programming-bus-factor",
          titre: "Mettre en place du binômage et du pair programming",
          description: "Partager la connaissance, en réservant deux points de capacité à cette pratique.",
          effets: Object.freeze({ client: 0, qualite: 15, equipe: 10 }),
          variationCapacite: -2
        })
      ])
    }),
    Object.freeze({
      id: "cahier-des-charges",
      titre: "Le client demande un cahier des charges de 120 pages",
      contexte: "Le client souhaite figer les besoins dans un long document avant de pouvoir échanger sur le produit.",
      choix: Object.freeze([
        Object.freeze({
          id: "rediger-120-pages",
          titre: "Rédiger les 120 pages",
          description: "Produire le document détaillé demandé avant de valider les usages réels.",
          effets: Object.freeze({ client: -10, qualite: 0, equipe: -15 }),
          variationCapacite: 0
        }),
        Object.freeze({
          id: "story-map",
          titre: "Construire une Story Map visuelle partagée",
          description: "Co-construire une vision des parcours et prioriser les premiers incréments de valeur.",
          effets: Object.freeze({ client: 15, qualite: 0, equipe: 10 }),
          variationCapacite: 0
        })
      ])
    })
  ]),
  actionsKaizen: Object.freeze([
    Object.freeze({
      id: "limiter-wip",
      titre: "Limiter le travail en cours (WIP)",
      description: "Dès le prochain sprint, limiter à deux tickets en cours par développeur pour réduire les changements de contexte.",
      bonus: Object.freeze({ client: 0, qualite: 0, equipe: 5 })
    }),
    Object.freeze({
      id: "automatiser-ci-cd",
      titre: "Automatiser la CI/CD",
      description: "Dès le prochain sprint, automatiser un contrôle de non-régression du parcours prioritaire.",
      bonus: Object.freeze({ client: 0, qualite: 5, equipe: 0 })
    }),
    Object.freeze({
      id: "sanctuariser-support",
      titre: "Sanctuariser le support",
      description: "Au prochain sprint, réserver deux points au support et trier les retours utilisateurs chaque jour.",
      bonus: Object.freeze({ client: 5, qualite: 0, equipe: 0 })
    })
  ])
});
