/* Logique pure : création de l’état initial et évaluation de fin de partie. */
(function (global) {
  "use strict";

  const NOMBRE_SPRINTS = 4;
  const JAUGES_INITIALES = Object.freeze({
    client: 50,
    qualite: 50,
    equipe: 50
  });

  function creerPartie() {
    return {
      sprint: 1,
      nombreSprints: NOMBRE_SPRINTS,
      capaciteEquipe: 10,
      jauges: {
        client: JAUGES_INITIALES.client,
        qualite: JAUGES_INITIALES.qualite,
        equipe: JAUGES_INITIALES.equipe
      },
      journal: [],
      terminee: false,
      resultat: null
    };
  }

  function evaluerFin(partie) {
    const jauges = partie.jauges;
    const jaugeEpuisee = jauges.client <= 0 || jauges.qualite <= 0 || jauges.equipe <= 0;

    if (jaugeEpuisee) {
      return { terminee: true, resultat: "defaite" };
    }

    if (partie.sprint > partie.nombreSprints) {
      return { terminee: true, resultat: "victoire" };
    }

    return { terminee: false, resultat: null };
  }

  global.MoteurJeu = Object.freeze({
    creerPartie: creerPartie,
    evaluerFin: evaluerFin
  });
})(window);
