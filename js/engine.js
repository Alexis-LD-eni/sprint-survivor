/* Logique pure de préparation, de sélection et de résolution des sprints. */
(function (global) {
  "use strict";

  const NOMBRE_SPRINTS = 4;
  const CAPACITE_PAR_SPRINT = 10;
  const CARTES_PAR_SPRINT = 4;
  const JAUGES_STARTUP = Object.freeze({
    client: 50,
    qualite: 50,
    equipe: 50
  });
  const JAUGES_CRISE = Object.freeze({
    client: 40,
    qualite: 40,
    equipe: 40
  });
  const CARTES_BLOQUANTES = Object.freeze({
    client: -20
  });

  function melanger(cartes, aleatoire) {
    const resultat = cartes.slice();

    for (let index = resultat.length - 1; index > 0; index -= 1) {
      const position = Math.max(0, Math.min(Math.floor(aleatoire() * (index + 1)), index));
      const carteTemporaire = resultat[index];
      resultat[index] = resultat[position];
      resultat[position] = carteTemporaire;
    }

    return resultat;
  }

  function tirerCartes(cartes, aleatoire) {
    const cartesTirables = Array.isArray(cartes)
      ? cartes.filter(function (carte) { return !carte.ajoutObligatoire; })
      : [];
    if (cartesTirables.length < CARTES_PAR_SPRINT) {
      throw new Error("Le backlog doit contenir au moins quatre tickets.");
    }

    return melanger(cartesTirables, aleatoire).slice(0, CARTES_PAR_SPRINT);
  }

  function tirerEvenement(evenements, aleatoire) {
    if (evenements.length === 0) {
      return { evenement: null, evenementsRestants: [] };
    }

    const index = Math.max(0, Math.min(Math.floor(aleatoire() * evenements.length), evenements.length - 1));
    return {
      evenement: evenements[index],
      evenementsRestants: evenements.filter(function (_, position) {
        return position !== index;
      })
    };
  }

  function calculerPointsSelectionnes(partie) {
    return partie.cartesSelectionnees.reduce(function (total, carte) {
      return total + carte.points;
    }, 0);
  }

  function creerPartie(cartes, evenements, actionsKaizen, aleatoire, difficulte) {
    const cartesTirables = Array.isArray(cartes)
      ? cartes.filter(function (carte) { return !carte.ajoutObligatoire; })
      : [];
    if (cartesTirables.length < CARTES_PAR_SPRINT) {
      throw new Error("Le backlog doit contenir au moins quatre tickets.");
    }
    if (!Array.isArray(evenements) || evenements.length < NOMBRE_SPRINTS - 1) {
      throw new Error("La partie doit disposer d’au moins trois aléas agiles.");
    }
    if (!Array.isArray(actionsKaizen) || actionsKaizen.length !== 3) {
      throw new Error("La rétrospective doit proposer exactement trois actions Kaizen.");
    }
    if (difficulte && difficulte !== "startup" && difficulte !== "crise") {
      throw new Error("Le mode de difficulté doit être « startup » ou « crise ».");
    }

    const sourceAleatoire = aleatoire || Math.random;
    const mode = difficulte || "startup";
    const jaugesInitiales = mode === "crise" ? JAUGES_CRISE : JAUGES_STARTUP;

    return {
      sprint: 1,
      nombreSprints: NOMBRE_SPRINTS,
      capaciteEquipe: CAPACITE_PAR_SPRINT,
      difficulte: mode,
      jauges: {
        client: jaugesInitiales.client,
        qualite: jaugesInitiales.qualite,
        equipe: jaugesInitiales.equipe
      },
      poolCartes: cartesTirables.slice(),
      carteBugCritique: cartes.find(function (carte) {
        return carte.id === "bug-critique-bloquant";
      }) || null,
      evenementsDisponibles: evenements.slice(),
      actionsKaizen: actionsKaizen.slice(),
      cartesDisponibles: tirerCartes(cartesTirables, sourceAleatoire),
      cartesSelectionnees: [],
      evenementEnCours: null,
      journal: [],
      phase: "planification",
      terminee: false,
      resultat: null,
      causesFin: []
    };
  }

  function basculerCarte(partie, identifiantCarte) {
    if (partie.terminee || partie.phase !== "planification") {
      return { partie: partie, erreur: "La sélection des tickets n’est pas ouverte." };
    }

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

  function appliquerEffets(jauges, effets) {
    return {
      client: bornerJauge(jauges.client + effets.client),
      qualite: bornerJauge(jauges.qualite + effets.qualite),
      equipe: bornerJauge(jauges.equipe + effets.equipe)
    };
  }

  function bornerJauge(valeur) {
    return Math.max(0, Math.min(100, valeur));
  }

  function calculerCapaciteSprint(jauges, aleatoire) {
    const capaciteDette = jauges.qualite < 35 ? 7 : CAPACITE_PAR_SPRINT;
    if (jauges.equipe >= 35) {
      return capaciteDette;
    }

    const tirage = Math.max(0, Math.min(0.999999, aleatoire()));
    // Quand dette et burn-out se cumulent, la pénalité la plus forte prévaut.
    return Math.min(capaciteDette, 6 + Math.floor(tirage * 4));
  }

  function evaluerCausesDefaite(jauges, verifierContrat) {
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
    if (verifierContrat && causes.length === 0 && jauges.client < 65) {
      causes.push({
        jauge: "client",
        titre: "Échec commercial : produit insuffisant à l’échéance",
        description: "Après le Sprint 4, la satisfaction client doit atteindre au moins 65 % pour signer le contrat."
      });
    }

    return causes;
  }

  function terminerSiNecessaire(partie, jauges, journal, verifierContrat) {
    const causesFin = evaluerCausesDefaite(jauges, verifierContrat);

    if (causesFin.length > 0) {
      return Object.assign({}, partie, {
        jauges: jauges,
        journal: journal,
        phase: "terminee",
        terminee: true,
        resultat: "defaite",
        causesFin: causesFin
      });
    }

    return null;
  }

  function executerSprint(partie, aleatoire) {
    if (partie.terminee || partie.phase !== "planification") {
      return { partie: partie, erreur: "Le sprint ne peut pas être exécuté à cette étape." };
    }
    if (partie.cartesSelectionnees.length === 0) {
      return { partie: partie, erreur: "Sélectionnez au moins un ticket avant d’exécuter le sprint." };
    }

    const sourceAleatoire = aleatoire || Math.random;
    const effetsCartes = { client: 0, qualite: 0, equipe: 0 };
    const cartesResolues = partie.cartesSelectionnees.map(function (carte) {
      let effetsCarte = carte.effets;
      let risque = null;

      if (carte.risque) {
        const tirage = Math.max(0, Math.min(0.999999, sourceAleatoire()));
        const de = Math.floor(tirage * 100) + 1;
        const succes = de <= carte.risque.probabiliteSucces;
        effetsCarte = succes ? carte.risque.effetsSucces : carte.risque.effetsEchec;
        risque = {
          de: de,
          probabiliteSucces: carte.risque.probabiliteSucces,
          succes: succes,
          effets: Object.assign({}, effetsCarte)
        };
      }

      Object.keys(effetsCartes).forEach(function (nomJauge) {
        effetsCartes[nomJauge] += effetsCarte[nomJauge];
      });

      return {
        id: carte.id,
        titre: carte.titre,
        points: carte.points,
        effets: Object.assign({}, effetsCarte),
        risque: risque
      };
    });

    const comboActif = partie.cartesSelectionnees.some(function (carte) {
      return (carte.tags || []).includes("developpement");
    }) && partie.cartesSelectionnees.some(function (carte) {
      return (carte.tags || []).includes("qualite");
    });
    const bonusCombo = comboActif
      ? { client: 5, qualite: 0, equipe: 5 }
      : { client: 0, qualite: 0, equipe: 0 };
    const carteBloquante = partie.cartesDisponibles.find(function (carte) {
      return partie.carteBugCritique && carte.id === partie.carteBugCritique.id;
    });
    const bugTraite = carteBloquante && partie.cartesSelectionnees.some(function (carte) {
      return carte.id === carteBloquante.id;
    });
    const penaliteBug = carteBloquante && !bugTraite
      ? Object.assign({}, CARTES_BLOQUANTES)
      : { client: 0 };
    const erosion = partie.difficulte === "crise"
      ? { client: -18, qualite: 0, equipe: -13 }
      : { client: -8, qualite: 0, equipe: -5 };
    const effets = {
      client: effetsCartes.client + bonusCombo.client + penaliteBug.client + erosion.client,
      qualite: effetsCartes.qualite + bonusCombo.qualite + erosion.qualite,
      equipe: effetsCartes.equipe + bonusCombo.equipe + erosion.equipe
    };
    const jaugesApres = appliquerEffets(partie.jauges, effets);
    const entreeJournal = {
      type: "sprint",
      sprint: partie.sprint,
      capaciteEquipe: partie.capaciteEquipe,
      pointsDepenses: calculerPointsSelectionnes(partie),
      tickets: cartesResolues,
      effets: effets,
      bonusCombo: comboActif ? bonusCombo : null,
      bugCritique: carteBloquante ? {
        traite: Boolean(bugTraite),
        penaliteClient: penaliteBug.client
      } : null,
      erosion: erosion,
      difficulte: partie.difficulte,
      jaugesAvant: Object.assign({}, partie.jauges),
      jaugesApres: jaugesApres
    };
    const journal = partie.journal.concat(entreeJournal);
    const dernierSprint = partie.sprint === partie.nombreSprints;
    const defaite = terminerSiNecessaire(partie, jaugesApres, journal, dernierSprint);

    if (defaite) {
      return { partie: defaite, erreur: null };
    }

    if (partie.sprint === partie.nombreSprints) {
      return {
        partie: Object.assign({}, partie, {
          jauges: jaugesApres,
          journal: journal,
          phase: "terminee",
          terminee: true,
          resultat: "victoire",
          causesFin: []
        }),
        erreur: null
      };
    }

    return {
      partie: Object.assign({}, partie, {
        jauges: jaugesApres,
        journal: journal,
        phase: "retrospective"
      }),
      erreur: null
    };
  }

  function ajouterCarteBloquante(cartes, carte, jauges) {
    if (!carte || jauges.qualite >= 35 || cartes.some(function (element) {
      return element.id === carte.id;
    })) {
      return cartes;
    }

    return cartes.concat(carte);
  }

  function choisirActionKaizen(partie, identifiantAction, aleatoire) {
    if (partie.terminee || partie.phase !== "retrospective") {
      return { partie: partie, erreur: "La rétrospective n’est pas ouverte." };
    }

    const action = partie.actionsKaizen.find(function (element) {
      return element.id === identifiantAction;
    });
    if (!action) {
      return { partie: partie, erreur: "Cette action Kaizen n’est pas disponible." };
    }

    const sourceAleatoire = aleatoire || Math.random;
    const jaugesApresBonus = appliquerEffets(partie.jauges, action.bonus);
    const entreeJournal = {
      type: "retrospective",
      sprint: partie.sprint,
      action: action.titre,
      bonus: Object.assign({}, action.bonus),
      jaugesAvant: Object.assign({}, partie.jauges),
      jaugesApres: jaugesApresBonus
    };
    const tirageEvenement = tirerEvenement(partie.evenementsDisponibles, sourceAleatoire);
    const cartesDisponibles = tirerCartes(partie.poolCartes, sourceAleatoire);
    const jauges = jaugesApresBonus;
    const capaciteEquipe = tirageEvenement.evenement
      ? CAPACITE_PAR_SPRINT
      : calculerCapaciteSprint(jauges, sourceAleatoire);

    return {
      partie: Object.assign({}, partie, {
        sprint: partie.sprint + 1,
        capaciteEquipe: capaciteEquipe,
        jauges: jaugesApresBonus,
        cartesDisponibles: tirageEvenement.evenement
          ? cartesDisponibles
          : ajouterCarteBloquante(cartesDisponibles, partie.carteBugCritique, jauges),
        cartesSelectionnees: [],
        evenementsDisponibles: tirageEvenement.evenementsRestants,
        evenementEnCours: tirageEvenement.evenement,
        journal: partie.journal.concat(entreeJournal),
        phase: tirageEvenement.evenement ? "evenement" : "planification",
        resultat: null,
        causesFin: []
      }),
      erreur: null
    };
  }

  function resoudreEvenement(partie, identifiantChoix, aleatoire) {
    if (partie.terminee || partie.phase !== "evenement" || !partie.evenementEnCours) {
      return { partie: partie, erreur: "Aucun aléa n’attend de décision." };
    }

    const choix = partie.evenementEnCours.choix.find(function (element) {
      return element.id === identifiantChoix;
    });
    if (!choix) {
      return { partie: partie, erreur: "Ce choix n’appartient pas à l’aléa en cours." };
    }

    const jaugesApres = appliquerEffets(partie.jauges, choix.effets);
    const sourceAleatoire = aleatoire || Math.random;
    const capaciteAvant = calculerCapaciteSprint(jaugesApres, sourceAleatoire);
    const capaciteApres = Math.max(0, Math.min(
      CAPACITE_PAR_SPRINT,
      capaciteAvant + choix.variationCapacite
    ));
    const entreeJournal = {
      type: "evenement",
      sprint: partie.sprint,
      evenement: partie.evenementEnCours.titre,
      choix: choix.titre,
      effets: Object.assign({}, choix.effets),
      jaugesAvant: Object.assign({}, partie.jauges),
      jaugesApres: jaugesApres,
      capaciteAvant: capaciteAvant,
      capaciteApres: capaciteApres
    };
    const journal = partie.journal.concat(entreeJournal);
    const defaite = terminerSiNecessaire(partie, jaugesApres, journal);

    if (defaite) {
      return {
        partie: Object.assign({}, defaite, {
          capaciteEquipe: capaciteApres,
          evenementEnCours: null
        }),
        erreur: null
      };
    }

    return {
      partie: Object.assign({}, partie, {
        jauges: jaugesApres,
        capaciteEquipe: capaciteApres,
        cartesDisponibles: ajouterCarteBloquante(
          partie.cartesDisponibles,
          partie.carteBugCritique,
          jaugesApres
        ),
        evenementEnCours: null,
        journal: journal,
        phase: "planification"
      }),
      erreur: null
    };
  }

  function diagnostiquerManagement(partie) {
    const indicateurs = [
      { id: "client", nom: "Satisfaction client", valeur: partie.jauges.client },
      { id: "qualite", nom: "Qualité technique", valeur: partie.jauges.qualite },
      { id: "equipe", nom: "Moral de l’équipe", valeur: partie.jauges.equipe }
    ];
    const client = partie.jauges.client;
    const qualite = partie.jauges.qualite;
    const equipe = partie.jauges.equipe;
    let profil;

    if (client >= 70 && qualite < 30) {
      profil = {
        nom: "Adepte du Feature Rush / Waterfagile",
        description: "La valeur client a progressé, mais la qualité a été sacrifiée. Les livraisons rapides ne sont durables que si elles restent testées et intégrées."
      };
    } else if (qualite >= 70 && client < 30) {
      profil = {
        nom: "Perfectionniste Technique",
        description: "Le produit est techniquement solide, mais la valeur client est restée en retrait. Confrontez plus tôt les choix techniques aux besoins réels."
      };
    } else if (client >= 60 && qualite >= 60 && equipe >= 60) {
      profil = {
        nom: "Coach Agile Équilibré",
        description: "Vous avez préservé la valeur, la qualité et l’énergie collective. Cet équilibre permet d’apprendre et de livrer de façon soutenable."
      };
    } else if (equipe > 75) {
      profil = {
        nom: "Manager Bienveillant",
        description: "L’équipe a conservé un moral remarquable. Continuez à protéger cette sécurité psychologique tout en gardant la valeur client et la qualité visibles."
      };
    } else {
      const indicateurFort = indicateurs.reduce(function (meilleur, indicateur) {
        return indicateur.valeur > meilleur.valeur ? indicateur : meilleur;
      }, indicateurs[0]);
      const profilsParAxe = {
        client: {
          nom: "Pilote orienté valeur",
          description: "La satisfaction client est votre meilleur levier. Continuez à valider les priorités avec les utilisateurs."
        },
        qualite: {
          nom: "Artisan Technique en progression",
          description: "La qualité est votre meilleur levier. Faites-en un appui pour livrer régulièrement de la valeur utile."
        },
        equipe: {
          nom: "Facilitateur d’équipe en progression",
          description: "Le moral est votre meilleur levier. Appuyez-vous sur cette confiance pour améliorer aussi le produit et sa valeur."
        }
      };
      profil = profilsParAxe[indicateurFort.id];
    }

    const valeurForte = Math.max.apply(null, indicateurs.map(function (indicateur) {
      return indicateur.valeur;
    }));
    const axesForts = indicateurs.filter(function (indicateur) {
      return indicateur.valeur === valeurForte;
    });
    const valeurFaible = Math.min.apply(null, indicateurs.map(function (indicateur) {
      return indicateur.valeur;
    }));
    const axesFaibles = indicateurs.filter(function (indicateur) {
      return indicateur.valeur === valeurFaible;
    });
    const leconsParAxe = {
      client: "recueillir souvent les retours et reprioriser via le backlog",
      qualite: "protéger la Definition of Done, les tests et le temps de réduction de la dette technique",
      equipe: "limiter le travail en cours, pratiquer le binômage et préserver la sécurité psychologique"
    };
    const retrospectives = partie.journal.filter(function (entree) {
      return entree.type === "retrospective";
    }).length;
    const sprints = partie.journal.filter(function (entree) {
      return entree.type === "sprint";
    }).length;
    const nomActions = retrospectives === 1 ? "action Kaizen" : "actions Kaizen";
    const detailRetrospective = retrospectives > 0
      ? " Vous avez aussi choisi " + retrospectives + " " + nomActions + "."
      : "";

    return {
      profil: profil.nom,
      description: profil.description,
      indicateurs: indicateurs,
      pointsForts: "Sur " + sprints + " sprints, votre jauge la plus élevée est " + axesForts.map(function (indicateur) {
        return indicateur.nom;
      }).join(" et ") + " (" + valeurForte + " %)." + detailRetrospective,
      axesProgression: "Votre jauge la plus basse est " + axesFaibles.map(function (indicateur) {
        return indicateur.nom;
      }).join(" et ") + " (" + valeurFaible + " %). Pour progresser, vous pouvez "
        + axesFaibles.map(function (indicateur) {
          return leconsParAxe[indicateur.id];
        }).join(" ; ") + ".",
      sprintsTermines: sprints
    };
  }

  global.MoteurJeu = Object.freeze({
    creerPartie: creerPartie,
    basculerCarte: basculerCarte,
    calculerPointsSelectionnes: calculerPointsSelectionnes,
    executerSprint: executerSprint,
    choisirActionKaizen: choisirActionKaizen,
    resoudreEvenement: resoudreEvenement,
    diagnostiquerManagement: diagnostiquerManagement
  });
})(window);
