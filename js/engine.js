/* Logique pure de préparation, de sélection et de résolution des sprints. */
(function (global) {
  "use strict";

  const NOMBRE_SPRINTS = 4;
  const CAPACITE_PAR_SPRINT = 10;
  const CARTES_PAR_SPRINT = 4;
  const JAUGES_INITIALES = Object.freeze({
    client: 50,
    qualite: 50,
    equipe: 50
  });

  function melanger(cartes, aleatoire) {
    const resultat = cartes.slice();

    for (let index = resultat.length - 1; index > 0; index -= 1) {
      const position = Math.min(Math.floor(aleatoire() * (index + 1)), index);
      const carteTemporaire = resultat[index];
      resultat[index] = resultat[position];
      resultat[position] = carteTemporaire;
    }

    return resultat;
  }

  function tirerCartes(cartes, aleatoire) {
    if (!Array.isArray(cartes) || cartes.length < CARTES_PAR_SPRINT) {
      throw new Error("Le backlog doit contenir au moins quatre tickets.");
    }

    return melanger(cartes, aleatoire).slice(0, CARTES_PAR_SPRINT);
  }

  function calculerPointsSelectionnes(partie) {
    return partie.cartesSelectionnees.reduce(function (total, carte) {
      return total + carte.points;
    }, 0);
  }

  function creerPartie(cartes, aleatoire) {
    const sourceAleatoire = aleatoire || Math.random;

    return {
      sprint: 1,
      nombreSprints: NOMBRE_SPRINTS,
      capaciteEquipe: CAPACITE_PAR_SPRINT,
      jauges: {
        client: JAUGES_INITIALES.client,
        qualite: JAUGES_INITIALES.qualite,
        equipe: JAUGES_INITIALES.equipe
      },
      poolCartes: cartes.slice(),
      cartesDisponibles: tirerCartes(cartes, sourceAleatoire),
      cartesSelectionnees: [],
      journal: [],
      terminee: false,
      resultat: null,
      causesFin: []
    };
  }

  function basculerCarte(partie, identifiantCarte) {
    const carte = partie.cartesDisponibles.find(function (element) {
      return element.id === identifiantCarte;
    });

    if (!carte) {
      return { partie: partie, erreur: "Ce ticket n’est pas disponible pour ce sprint." };
    }

    const estSelectionnee = partie.cartesSelectionnees.some(function (element) {
      return element.id === identifiantCarte;
    });

    if (estSelectionnee) {
      return {
        partie: Object.assign({}, partie, {
          cartesSelectionnees: partie.cartesSelectionnees.filter(function (element) {
            return element.id !== identifiantCarte;
          })
        }),
        erreur: null
      };
    }

    const pointsRestants = partie.capaciteEquipe - calculerPointsSelectionnes(partie);
    if (carte.points > pointsRestants) {
      return {
        partie: partie,
        erreur: "Capacité insuffisante : il reste " + pointsRestants + " point(s)."
      };
    }

    return {
      partie: Object.assign({}, partie, {
        cartesSelectionnees: partie.cartesSelectionnees.concat(carte)
      }),
      erreur: null
    };
  }

  function evaluerCausesDefaite(jauges) {
    const causes = [];

    if (jauges.client <= 0) {
      causes.push({
        jauge: "client",
        titre: "Résiliation du contrat client",
        description: "La satisfaction client est tombée à 0 % : le produit ne répond plus aux attentes."
      });
    }
    if (jauges.qualite <= 0) {
      causes.push({
        jauge: "qualite",
        titre: "Dette technique fatale / bugs en production",
        description: "La qualité technique est tombée à 0 % : l’équipe ne peut plus livrer de façon fiable."
      });
    }
    if (jauges.equipe <= 0) {
      causes.push({
        jauge: "equipe",
        titre: "Burn-out de l’équipe",
        description: "Le moral est tombé à 0 % : le collectif est épuisé et ne peut plus poursuivre."
      });
    }

    return causes;
  }

  function bornerJauge(valeur) {
    return Math.max(0, Math.min(100, valeur));
  }

  function executerSprint(partie, aleatoire) {
    if (partie.terminee) {
      return { partie: partie, erreur: "Cette partie est déjà terminée." };
    }
    if (partie.cartesSelectionnees.length === 0) {
      return { partie: partie, erreur: "Sélectionnez au moins un ticket avant d’exécuter le sprint." };
    }

    const effets = { client: 0, qualite: 0, equipe: 0 };
    partie.cartesSelectionnees.forEach(function (carte) {
      Object.keys(effets).forEach(function (nomJauge) {
        effets[nomJauge] += carte.effets[nomJauge];
      });
    });

    const jaugesApres = {
      client: bornerJauge(partie.jauges.client + effets.client),
      qualite: bornerJauge(partie.jauges.qualite + effets.qualite),
      equipe: bornerJauge(partie.jauges.equipe + effets.equipe)
    };
    const causesFin = evaluerCausesDefaite(jaugesApres);
    const entreeJournal = {
      sprint: partie.sprint,
      pointsDepenses: calculerPointsSelectionnes(partie),
      tickets: partie.cartesSelectionnees.map(function (carte) {
        return {
          id: carte.id,
          titre: carte.titre,
          points: carte.points,
          effets: Object.assign({}, carte.effets)
        };
      }),
      effets: effets,
      jaugesAvant: Object.assign({}, partie.jauges),
      jaugesApres: jaugesApres,
      causesFin: causesFin
    };
    const journal = partie.journal.concat(entreeJournal);

    if (causesFin.length > 0) {
      return {
        partie: Object.assign({}, partie, {
          jauges: jaugesApres,
          journal: journal,
          terminee: true,
          resultat: "defaite",
          causesFin: causesFin
        }),
        erreur: null
      };
    }

    if (partie.sprint === partie.nombreSprints) {
      return {
        partie: Object.assign({}, partie, {
          jauges: jaugesApres,
          journal: journal,
          terminee: true,
          resultat: "victoire",
          causesFin: []
        }),
        erreur: null
      };
    }

    return {
      partie: Object.assign({}, partie, {
        sprint: partie.sprint + 1,
        jauges: jaugesApres,
        cartesDisponibles: tirerCartes(partie.poolCartes, aleatoire || Math.random),
        cartesSelectionnees: [],
        journal: journal,
        resultat: null,
        causesFin: []
      }),
      erreur: null
    };
  }

  global.MoteurJeu = Object.freeze({
    creerPartie: creerPartie,
    basculerCarte: basculerCarte,
    calculerPointsSelectionnes: calculerPointsSelectionnes,
    executerSprint: executerSprint
  });
})(window);
