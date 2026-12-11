/* Relie les interactions de l’interface à l’état géré par le moteur. */
(function (global) {
  "use strict";

  let partieEnCours = null;

  const ecranAccueil = document.getElementById("ecran-accueil");
  const ecranRegles = document.getElementById("ecran-regles");
  const plateauJeu = document.getElementById("plateau-jeu");
  const ecranFin = document.getElementById("ecran-fin");
  const boutonNouvellePartie = document.getElementById("bouton-nouvelle-partie");
  const boutonRejouer = document.getElementById("bouton-rejouer");
  const boutonSon = document.getElementById("bouton-son");
  const boutonExecuterSprint = document.getElementById("bouton-executer-sprint");
  const selecteurDifficulte = document.getElementById("difficulte-partie");
  const descriptionDifficulte = document.getElementById("description-difficulte");
  const statutSelection = document.getElementById("statut-selection");
  const zoneCartes = document.getElementById("zone-cartes");
  const retourSprint = document.getElementById("retour-sprint");
  const modaleEvenement = document.getElementById("modale-evenement");
  const modaleRetrospective = document.getElementById("modale-retrospective");
  const choixEvenement = document.getElementById("choix-evenement");
  const choixRetrospective = document.getElementById("choix-retrospective");
  const minuteriesJauges = new WeakMap();
  let contexteAudio = null;
  let sonActif = false;
  let minuterieRetour = null;
  let minuterieCombo = null;
  let minuterieSecousse = null;
  let minuterieFin = null;

  function actualiserBoutonSon() {
    boutonSon.textContent = sonActif ? "♫ Son : ON" : "♫ Son : OFF";
    boutonSon.setAttribute("aria-pressed", String(sonActif));
    boutonSon.classList.toggle("son-actif", sonActif);
  }

  function basculerSon() {
    if (sonActif) {
      sonActif = false;
      actualiserBoutonSon();
      return;
    }

    const ConstructeurAudio = global.AudioContext || global.webkitAudioContext;
    if (!ConstructeurAudio) {
      boutonSon.disabled = true;
      boutonSon.textContent = "Son indisponible";
      boutonSon.title = "Ce navigateur ne prend pas en charge l’API Web Audio.";
      return;
    }

    try {
      if (!contexteAudio) {
        contexteAudio = new ConstructeurAudio();
      }
      sonActif = true;
      boutonSon.title = "";
      actualiserBoutonSon();
      if (contexteAudio.state === "suspended") {
        contexteAudio.resume().catch(function () {
          sonActif = false;
          actualiserBoutonSon();
          boutonSon.title = "Le navigateur n’a pas autorisé la lecture audio.";
        });
      }
    } catch (erreur) {
      sonActif = false;
      actualiserBoutonSon();
      boutonSon.title = "Impossible d’activer l’audio : " + erreur.message;
    }
  }

  function jouerSon(type) {
    if (!sonActif || !contexteAudio) {
      return;
    }

    const sons = {
      carte: [{ frequence: 660, delai: 0, duree: 0.045, forme: "square" }],
      alerte: [
        { frequence: 165, delai: 0, duree: 0.18, forme: "triangle" },
        { frequence: 110, delai: 0.16, duree: 0.24, forme: "triangle" }
      ],
      combo: [
        { frequence: 523, delai: 0, duree: 0.12, forme: "triangle" },
        { frequence: 659, delai: 0.11, duree: 0.13, forme: "triangle" },
        { frequence: 784, delai: 0.23, duree: 0.2, forme: "triangle" }
      ],
      victoire: [
        { frequence: 392, delai: 0, duree: 0.16, forme: "triangle" },
        { frequence: 494, delai: 0.14, duree: 0.16, forme: "triangle" },
        { frequence: 587, delai: 0.28, duree: 0.16, forme: "triangle" },
        { frequence: 784, delai: 0.42, duree: 0.3, forme: "triangle" }
      ]
    };
    const instant = contexteAudio.currentTime;

    sons[type].forEach(function (note) {
      const oscillateur = contexteAudio.createOscillator();
      const volume = contexteAudio.createGain();
      const debut = instant + note.delai;
      oscillateur.type = note.forme;
      oscillateur.frequency.setValueAtTime(note.frequence, debut);
      volume.gain.setValueAtTime(0.0001, debut);
      volume.gain.exponentialRampToValueAtTime(0.055, debut + 0.012);
      volume.gain.exponentialRampToValueAtTime(0.0001, debut + note.duree);
      oscillateur.connect(volume);
      volume.connect(contexteAudio.destination);
      oscillateur.start(debut);
      oscillateur.stop(debut + note.duree + 0.01);
    });
  }

  function formaterEffets(effets) {
    const nomsJauges = {
      client: "Client",
      qualite: "Qualité",
      equipe: "Moral"
    };

    return Object.keys(nomsJauges)
      .filter(function (nom) { return effets[nom] !== 0; })
      .map(function (nom) {
        return {
          texte: nomsJauges[nom] + " " + (effets[nom] > 0 ? "+" : "") + effets[nom] + " %",
          valeur: effets[nom]
        };
      });
  }

  function creerEtiquettesEffets(effets) {
    const liste = document.createElement("span");
    liste.className = "effets-carte";

    formaterEffets(effets).forEach(function (effet) {
      const etiquette = document.createElement("span");
      etiquette.className = "etiquette-effet " + (effet.valeur < 0 ? "effet-negatif" : "effet-positif");
      etiquette.textContent = effet.texte;
      liste.append(etiquette);
    });

    return liste;
  }

  function creerCarte(ticket, partie) {
    const selectionnee = partie.cartesSelectionnees.some(function (carte) {
      return carte.id === ticket.id;
    });
    const pointsRestants = partie.capaciteEquipe - global.MoteurJeu.calculerPointsSelectionnes(partie);
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "carte-tache";
    bouton.dataset.carteId = ticket.id;
    bouton.setAttribute("aria-pressed", String(selectionnee));
    bouton.disabled = partie.phase !== "planification"
      || (!selectionnee && ticket.points > pointsRestants);

    const entete = document.createElement("span");
    entete.className = "carte-tache-entete";
    const categorie = document.createElement("span");
    categorie.className = "categorie-carte";
    categorie.textContent = ticket.categorie;
    const cout = document.createElement("span");
    cout.className = "cout-carte";
    cout.textContent = ticket.points + " pts";
    entete.append(categorie, cout);

    const titre = document.createElement("span");
    titre.className = "titre-carte";
    titre.textContent = ticket.titre;
    const description = document.createElement("span");
    description.className = "description-carte";
    description.textContent = ticket.description;

    bouton.append(entete, titre, description);
    if (ticket.risque) {
      const badgeRisque = document.createElement("span");
      badgeRisque.className = "badge-risque";
      badgeRisque.textContent = "🎲 " + ticket.risque.probabiliteSucces + " % de réussite";
      bouton.append(badgeRisque);
    }
    if (ticket.ajoutObligatoire) {
      const badgeBloquant = document.createElement("span");
      badgeBloquant.className = "badge-bloquant";
      badgeBloquant.textContent = "Obligatoire dans la main";
      bouton.append(badgeBloquant);
    }
    bouton.append(creerEtiquettesEffets(ticket.effets));
    return bouton;
  }

  function afficherCartes(partie) {
    const cartes = partie.cartesDisponibles.map(function (ticket) {
      return creerCarte(ticket, partie);
    });
    zoneCartes.replaceChildren.apply(zoneCartes, cartes);
  }

  function afficherSelection(partie) {
    const pointsUtilises = global.MoteurJeu.calculerPointsSelectionnes(partie);
    const pointsRestants = partie.capaciteEquipe - pointsUtilises;
    const nombreTickets = partie.cartesSelectionnees.length;
    const motTicket = nombreTickets === 1 ? "ticket sélectionné" : "tickets sélectionnés";
    const motPointRestant = pointsRestants === 1 ? "point restant" : "points restants";

    statutSelection.textContent = nombreTickets + " " + motTicket + " — "
      + pointsUtilises + "/" + partie.capaciteEquipe + " points utilisés, "
      + pointsRestants + " " + motPointRestant + ".";
    boutonExecuterSprint.disabled = nombreTickets === 0 || partie.phase !== "planification";
  }

  function afficherJauges(partie) {
    document.getElementById("numero-sprint").textContent = String(partie.sprint);
    document.getElementById("total-sprints").textContent = String(partie.nombreSprints);
    const capaciteEnAttente = partie.phase === "evenement";
    document.getElementById("capacite-equipe").textContent = capaciteEnAttente
      ? "—"
      : String(partie.capaciteEquipe);
    document.querySelector(".capacite small").textContent = capaciteEnAttente
      ? "après l’aléa"
      : "points de capacité";
    document.getElementById("mode-partie").textContent = partie.difficulte === "crise"
      ? "Grand Groupe en crise · Difficile"
      : "Startup · Normal";
    const alertesCapacite = [];
    if (partie.cartesDisponibles.some(function (carte) {
      return carte.id === "bug-critique-bloquant";
    })) {
      alertesCapacite.push("Bugs en production · dette technique active");
    }
    if (partie.jauges.equipe < 35) {
      alertesCapacite.push("Burn-out · vélocité instable");
    }
    const etatCapacite = document.getElementById("etat-capacite");
    etatCapacite.textContent = alertesCapacite.join(" · ");
    etatCapacite.hidden = alertesCapacite.length === 0;

    mettreAJourJauge("client", partie.jauges.client, "Satisfaction client");
    mettreAJourJauge("qualite", partie.jauges.qualite, "Qualité technique");
    mettreAJourJauge("equipe", partie.jauges.equipe, "Moral de l’équipe");
  }

  function mettreAJourJauge(nom, valeur, libelle) {
    const jauge = document.getElementById("jauge-" + nom);
    const valeurJauge = document.getElementById("valeur-" + nom);
    const ancienneValeur = jauge.value;

    jauge.value = valeur;
    jauge.textContent = valeur + " %";
    jauge.setAttribute("aria-label", libelle + " : " + valeur + " %");
    valeurJauge.firstChild.textContent = String(valeur);
    const carteJauge = jauge.closest(".carte-jauge");
    carteJauge.classList.remove("niveau-vert", "niveau-orange", "niveau-critique");
    carteJauge.classList.add(valeur < 30 ? "niveau-critique" : valeur < 60 ? "niveau-orange" : "niveau-vert");

    if (ancienneValeur !== valeur) {
      animerVariationJauge(carteJauge, valeur > ancienneValeur ? "jauge-hausse" : "jauge-baisse");
    }
  }

  function animerVariationJauge(carte, classeVariation) {
    const animationPrecedente = minuteriesJauges.get(carte);
    if (animationPrecedente) {
      global.cancelAnimationFrame(animationPrecedente.cadre);
      global.clearTimeout(animationPrecedente.minuterie);
    }

    carte.classList.remove("jauge-hausse", "jauge-baisse");
    const animation = { cadre: null, minuterie: null };
    minuteriesJauges.set(carte, animation);
    animation.cadre = global.requestAnimationFrame(function () {
      if (minuteriesJauges.get(carte) !== animation) {
        return;
      }

      carte.classList.add(classeVariation);
      animation.minuterie = global.setTimeout(function () {
        if (minuteriesJauges.get(carte) === animation) {
          carte.classList.remove("jauge-hausse", "jauge-baisse");
          minuteriesJauges.delete(carte);
        }
      }, 850);
    });
  }

  function creerResumeJauges(jaugesAvant, jaugesApres) {
    const resume = document.createElement("ul");
    resume.className = "journal-effets";
    [
      ["client", "Client"],
      ["qualite", "Qualité"],
      ["equipe", "Moral"]
    ].forEach(function (indicateur) {
      const nom = indicateur[0];
      const evolution = jaugesApres[nom] - jaugesAvant[nom];
      const signe = evolution > 0 ? "+" : "";
      const ligne = document.createElement("li");
      ligne.textContent = indicateur[1] + " : " + jaugesAvant[nom] + " % → "
        + jaugesApres[nom] + " % (" + signe + evolution + " %)";
      resume.append(ligne);
    });
    return resume;
  }

  function creerEnteteJournal(titreTexte, detailTexte) {
    const entete = document.createElement("div");
    entete.className = "journal-entree-entete";
    const titre = document.createElement("strong");
    titre.textContent = titreTexte;
    entete.append(titre);

    if (detailTexte) {
      const detail = document.createElement("span");
      detail.textContent = detailTexte;
      entete.append(detail);
    }

    return entete;
  }

  function creerNoteJournal(texte, classe) {
    const note = document.createElement("p");
    note.className = classe;
    note.textContent = texte;
    return note;
  }

  function creerEntreeJournal(entree) {
    const element = document.createElement("li");
    element.className = "journal-entree journal-" + entree.type;

    if (entree.type === "sprint") {
      const tickets = document.createElement("p");
      tickets.className = "journal-tickets";
      tickets.textContent = entree.tickets.map(function (ticket) {
        return ticket.titre;
      }).join(" · ");
      element.append(creerEnteteJournal(
        "Sprint " + entree.sprint,
        entree.pointsDepenses + "/" + entree.capaciteEquipe + " pts"
      ), tickets);
      entree.tickets.filter(function (ticket) {
        return ticket.risque;
      }).forEach(function (ticket) {
        element.append(creerNoteJournal(
          "🎲 D100 " + ticket.risque.de + " · "
            + (ticket.risque.succes ? "Déploiement réussi" : "Crash en production"),
          ticket.risque.succes ? "journal-risque reussi" : "journal-risque echoue"
        ));
      });
      if (entree.bonusCombo) {
        element.append(creerNoteJournal(
          "COMBO ! Definition of Done respectée · Client +5 % · Moral +5 %",
          "journal-combo"
        ));
      }
      if (entree.bugCritique) {
        element.append(creerNoteJournal(
          entree.bugCritique.traite
            ? "Bug critique traité : la perte de 20 % Client est évitée."
            : "Bug critique ignoré : Client -20 %.",
          entree.bugCritique.traite ? "journal-bonus" : "journal-risque echoue"
        ));
      }
      element.append(
        creerNoteJournal(
          "Érosion " + (entree.difficulte === "crise" ? "crise" : "marché et fatigue")
            + " : Client " + entree.erosion.client + " % · Moral " + entree.erosion.equipe + " %.",
          "journal-erosion"
        ),
        creerResumeJauges(entree.jaugesAvant, entree.jaugesApres)
      );
      return element;
    }

    if (entree.type === "retrospective") {
      const action = document.createElement("p");
      action.className = "journal-tickets";
      action.textContent = "Action retenue : " + entree.action;
      const bonus = document.createElement("p");
      bonus.className = "journal-bonus";
      bonus.textContent = "Bonus appliqué au sprint suivant : "
        + formaterEffets(entree.bonus).map(function (effet) { return effet.texte; }).join(" · ");
      element.append(
        creerEnteteJournal("Kaizen · Sprint " + entree.sprint),
        action,
        bonus,
        creerResumeJauges(entree.jaugesAvant, entree.jaugesApres)
      );
      return element;
    }

    const decision = document.createElement("p");
    decision.className = "journal-tickets";
    decision.textContent = entree.evenement + " — " + entree.choix;
    const resume = creerResumeJauges(entree.jaugesAvant, entree.jaugesApres);
    if (entree.capaciteAvant !== entree.capaciteApres) {
      const ligneCapacite = document.createElement("li");
      ligneCapacite.textContent = "Capacité du sprint : " + entree.capaciteAvant
        + " → " + entree.capaciteApres + " points.";
      resume.append(ligneCapacite);
    }
    element.append(
      creerEnteteJournal("Aléa Agile · Sprint " + entree.sprint),
      decision,
      resume
    );
    return element;
  }

  function afficherJournal(partie) {
    const entrees = partie.journal.slice().reverse().map(function (entree) {
      return creerEntreeJournal(entree);
    });

    if (entrees.length === 0) {
      const vide = document.createElement("li");
      vide.className = "journal-vide";
      vide.textContent = "Votre aventure commence. Les bilans de sprint apparaîtront ici.";
      entrees.push(vide);
    }

    const journal = document.getElementById("journal-sprint");
    journal.replaceChildren.apply(journal, entrees);
  }

  function animerChangementsSprint(entree) {
    let secousseNecessaire = false;
    [
      ["client", "jauge-client"],
      ["qualite", "jauge-qualite"],
      ["equipe", "jauge-equipe"]
    ].forEach(function (indicateur) {
      const nom = indicateur[0];
      const variation = entree.jaugesApres[nom] - entree.jaugesAvant[nom];
      if (variation === 0) {
        return;
      }

      const carteJauge = document.getElementById(indicateur[1]).closest(".carte-jauge");
      const nombre = document.createElement("span");
      nombre.className = "nombre-flottant " + (variation > 0 ? "nombre-positif" : "nombre-negatif");
      nombre.textContent = (variation > 0 ? "+" : "") + variation + "%";
      nombre.setAttribute("aria-hidden", "true");
      carteJauge.append(nombre);
      global.setTimeout(function () { nombre.remove(); }, 1100);

      if (variation < -15) {
        secousseNecessaire = true;
      }
    });

    if (secousseNecessaire) {
      plateauJeu.classList.remove("plateau-secoue");
      global.requestAnimationFrame(function () {
        plateauJeu.classList.add("plateau-secoue");
      });
      global.clearTimeout(minuterieSecousse);
      minuterieSecousse = global.setTimeout(function () {
        plateauJeu.classList.remove("plateau-secoue");
      }, 520);
    }

    if (entree.bonusCombo) {
      plateauJeu.classList.add("combo-declenche");
      global.clearTimeout(minuterieCombo);
      minuterieCombo = global.setTimeout(function () {
        plateauJeu.classList.remove("combo-declenche");
      }, 2100);
    }
  }

  function afficherRetourSprint(entree) {
    global.clearTimeout(minuterieRetour);
    const contenu = [];
    entree.tickets.filter(function (ticket) {
      return ticket.risque;
    }).forEach(function (ticket) {
      const resultatDe = document.createElement("div");
      resultatDe.className = "resultat-de " + (ticket.risque.succes ? "de-reussi" : "de-echoue");
      const de = document.createElement("span");
      de.className = "face-de";
      de.setAttribute("aria-hidden", "true");
      de.textContent = String(ticket.risque.de);
      const detail = document.createElement("span");
      detail.className = "detail-de";
      const etiquette = document.createElement("small");
      etiquette.textContent = "JET DE D100";
      const resultat = document.createElement("strong");
      resultat.textContent = ticket.risque.succes
        ? "Déploiement réussi · +25 % Client"
        : "Crash en production · -25 % Qualité, -15 % Client";
      detail.append(etiquette, resultat);
      resultatDe.append(de, detail);
      contenu.push(resultatDe);
    });

    if (entree.bonusCombo) {
      const combo = document.createElement("strong");
      combo.className = "retour-combo";
      combo.textContent = "COMBO ! Definition of Done respectée · +5 % Client · +5 % Moral";
      contenu.push(combo);
    }

    if (contenu.length === 0) {
      retourSprint.hidden = true;
      retourSprint.replaceChildren();
      return;
    }

    retourSprint.replaceChildren.apply(retourSprint, contenu);
    retourSprint.hidden = false;
    retourSprint.classList.remove("retour-actif");
    global.requestAnimationFrame(function () {
      retourSprint.classList.add("retour-actif");
    });
    minuterieRetour = global.setTimeout(function () {
      retourSprint.classList.remove("retour-actif");
      retourSprint.hidden = true;
    }, 2800);
  }

  function afficherPartie(partie) {
    afficherJauges(partie);
    afficherCartes(partie);
    afficherSelection(partie);
    afficherJournal(partie);
  }

  function creerBoutonChoix(titreTexte, descriptionTexte, effets, identifiantAttribut, identifiant) {
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "choix-modale-item";
    bouton.dataset[identifiantAttribut] = identifiant;

    const titre = document.createElement("span");
    titre.className = "titre-choix";
    titre.textContent = titreTexte;
    const description = document.createElement("span");
    description.className = "description-choix";
    description.textContent = descriptionTexte;
    bouton.append(titre, description, creerEtiquettesEffets(effets));
    return bouton;
  }

  function afficherModaleEvenement(partie) {
    const evenement = partie.evenementEnCours;
    document.getElementById("sprint-evenement").textContent = "Sprint " + partie.sprint;
    document.getElementById("titre-modale").textContent = evenement.titre;
    document.getElementById("description-evenement").textContent = evenement.contexte;

    const boutons = evenement.choix.map(function (choix) {
      const bouton = creerBoutonChoix(
        choix.titre,
        choix.description,
        choix.effets,
        "choixEvenement",
        choix.id
      );

      if (choix.variationCapacite !== 0) {
        const capacite = document.createElement("span");
        capacite.className = "etiquette-effet effet-negatif";
        capacite.textContent = choix.variationCapacite + " pts de capacité ce sprint";
        bouton.append(capacite);
      }

      return bouton;
    });
    choixEvenement.replaceChildren.apply(choixEvenement, boutons);
    jouerSon("alerte");
    modaleEvenement.showModal();
  }

  function afficherModaleRetrospective(partie) {
    document.getElementById("sprint-retrospective").textContent = String(partie.sprint);
    const boutons = partie.actionsKaizen.map(function (action) {
      return creerBoutonChoix(
        action.titre,
        action.description,
        action.bonus,
        "actionKaizen",
        action.id
      );
    });
    choixRetrospective.replaceChildren.apply(choixRetrospective, boutons);
    modaleRetrospective.showModal();
  }

  function afficherFin(partie) {
    const titre = document.getElementById("titre-fin");
    const message = document.getElementById("message-fin");
    const icone = document.getElementById("icone-fin");
    const diagnosticVictoire = document.getElementById("diagnostic-victoire");

    if (partie.resultat === "victoire") {
      titre.textContent = "Projet livré !";
      message.textContent = "Victoire : vous avez traversé les quatre sprints en préservant "
        + "la satisfaction client, la qualité technique et le moral de l’équipe.";
      icone.textContent = "✦";
      ecranFin.classList.remove("fin-defaite");
      ecranFin.classList.remove("fin-secousse");
      afficherDiagnostic(global.MoteurJeu.diagnostiquerManagement(partie));
      diagnosticVictoire.hidden = false;
      jouerSon("victoire");
    } else {
      titre.textContent = "Game Over — projet à l’arrêt";
      message.textContent = "Défaite au Sprint " + partie.sprint + " : "
        + partie.causesFin.map(function (cause) {
          return cause.titre + ". " + cause.description;
        }).join(" ");
      icone.textContent = "!";
      ecranFin.classList.add("fin-defaite");
      diagnosticVictoire.hidden = true;
      jouerSon("alerte");
      const dernierBilan = partie.journal.slice().reverse().find(function (entree) {
        return entree.jaugesAvant && entree.jaugesApres;
      });
      const perteImportante = dernierBilan && ["client", "qualite", "equipe"].some(function (nom) {
        return dernierBilan.jaugesApres[nom] - dernierBilan.jaugesAvant[nom] < -15;
      });
      if (perteImportante) {
        ecranFin.classList.remove("fin-secousse");
        global.requestAnimationFrame(function () { ecranFin.classList.add("fin-secousse"); });
        global.clearTimeout(minuterieFin);
        minuterieFin = global.setTimeout(function () { ecranFin.classList.remove("fin-secousse"); }, 520);
      }
    }

    ecranAccueil.hidden = true;
    plateauJeu.hidden = true;
    ecranFin.hidden = false;
    titre.focus();
  }

  function afficherDiagnostic(diagnostic) {
    document.getElementById("profil-management").textContent = diagnostic.profil;
    document.getElementById("description-profil").textContent = diagnostic.description;
    document.getElementById("lecon-positive").textContent = diagnostic.pointsForts;
    document.getElementById("lecon-progression").textContent = diagnostic.axesProgression;

    const indicateurs = diagnostic.indicateurs.map(function (indicateur) {
      const carte = document.createElement("article");
      carte.className = "indicateur-final indicateur-" + indicateur.id;

      const entete = document.createElement("div");
      entete.className = "indicateur-final-entete";
      const nom = document.createElement("span");
      nom.textContent = indicateur.nom;
      const valeur = document.createElement("strong");
      valeur.textContent = indicateur.valeur + " %";
      entete.append(nom, valeur);

      const jauge = document.createElement("progress");
      jauge.max = 100;
      jauge.value = indicateur.valeur;
      jauge.textContent = indicateur.valeur + " %";
      jauge.setAttribute("aria-label", indicateur.nom + " : " + indicateur.valeur + " %");
      carte.append(entete, jauge);
      return carte;
    });

    const conteneur = document.getElementById("indicateurs-finaux");
    conteneur.replaceChildren.apply(conteneur, indicateurs);
  }

  function actualiserDescriptionDifficulte() {
    descriptionDifficulte.textContent = selecteurDifficulte.value === "crise"
      ? "Départ à 40 % · érosion de crise : 18 % Client et 13 % Moral à chaque sprint."
      : "Départ à 50 % · érosion de 8 % Client et 5 % Moral à chaque sprint.";
  }

  function demarrerNouvellePartie() {
    if (modaleEvenement.open) {
      modaleEvenement.close();
    }
    if (modaleRetrospective.open) {
      modaleRetrospective.close();
    }

    global.clearTimeout(minuterieRetour);
    retourSprint.hidden = true;
    retourSprint.replaceChildren();
    plateauJeu.classList.remove("combo-declenche", "plateau-secoue");
    partieEnCours = global.MoteurJeu.creerPartie(
      global.DonneesJeu.cartesTaches,
      global.DonneesJeu.evenementsAgiles,
      global.DonneesJeu.actionsKaizen,
      null,
      selecteurDifficulte.value
    );
    ecranAccueil.hidden = true;
    ecranRegles.hidden = true;
    ecranFin.hidden = true;
    document.getElementById("diagnostic-victoire").hidden = true;
    plateauJeu.hidden = false;
    afficherPartie(partieEnCours);
    document.getElementById("titre-plateau").focus();
  }

  function basculerSelection(identifiantCarte) {
    const resultat = global.MoteurJeu.basculerCarte(partieEnCours, identifiantCarte);
    if (resultat.erreur) {
      statutSelection.textContent = resultat.erreur;
      return;
    }

    partieEnCours = resultat.partie;
    afficherCartes(partieEnCours);
    afficherSelection(partieEnCours);
    jouerSon("carte");
  }

  function resoudreSprint() {
    const resultat = global.MoteurJeu.executerSprint(partieEnCours);
    if (resultat.erreur) {
      statutSelection.textContent = resultat.erreur;
      return;
    }

    partieEnCours = resultat.partie;
    const entreeSprint = partieEnCours.journal[partieEnCours.journal.length - 1];
    afficherPartie(partieEnCours);
    animerChangementsSprint(entreeSprint);
    afficherRetourSprint(entreeSprint);

    if (partieEnCours.terminee) {
      afficherFin(partieEnCours);
    } else if (partieEnCours.phase === "retrospective") {
      if (entreeSprint.bonusCombo) {
        jouerSon("combo");
      }
      afficherModaleRetrospective(partieEnCours);
    }
  }

  function appliquerActionKaizen(identifiantAction) {
    const resultat = global.MoteurJeu.choisirActionKaizen(partieEnCours, identifiantAction);
    if (resultat.erreur) {
      statutSelection.textContent = resultat.erreur;
      return;
    }

    modaleRetrospective.close();
    partieEnCours = resultat.partie;
    afficherPartie(partieEnCours);

    if (partieEnCours.evenementEnCours) {
      afficherModaleEvenement(partieEnCours);
    }
  }

  function appliquerChoixEvenement(identifiantChoix) {
    const resultat = global.MoteurJeu.resoudreEvenement(partieEnCours, identifiantChoix);
    if (resultat.erreur) {
      statutSelection.textContent = resultat.erreur;
      return;
    }

    modaleEvenement.close();
    partieEnCours = resultat.partie;
    afficherPartie(partieEnCours);
    const entreeEvenement = partieEnCours.journal[partieEnCours.journal.length - 1];
    animerChangementsSprint(entreeEvenement);

    if (partieEnCours.terminee) {
      afficherFin(partieEnCours);
    }
  }

  zoneCartes.addEventListener("click", function (evenement) {
    const boutonCarte = evenement.target.closest("[data-carte-id]");
    if (boutonCarte && zoneCartes.contains(boutonCarte)) {
      basculerSelection(boutonCarte.dataset.carteId);
    }
  });
  choixRetrospective.addEventListener("click", function (evenement) {
    const bouton = evenement.target.closest("[data-action-kaizen]");
    if (bouton && choixRetrospective.contains(bouton)) {
      appliquerActionKaizen(bouton.dataset.actionKaizen);
    }
  });
  choixEvenement.addEventListener("click", function (evenement) {
    const bouton = evenement.target.closest("[data-choix-evenement]");
    if (bouton && choixEvenement.contains(bouton)) {
      appliquerChoixEvenement(bouton.dataset.choixEvenement);
    }
  });
  boutonNouvellePartie.addEventListener("click", demarrerNouvellePartie);
  boutonRejouer.addEventListener("click", demarrerNouvellePartie);
  boutonExecuterSprint.addEventListener("click", resoudreSprint);
  boutonSon.addEventListener("click", basculerSon);
  selecteurDifficulte.addEventListener("change", actualiserDescriptionDifficulte);
  [modaleEvenement, modaleRetrospective].forEach(function (modale) {
    modale.addEventListener("cancel", function (evenement) {
      evenement.preventDefault();
    });
  });
  actualiserDescriptionDifficulte();

  global.InterfaceJeu = Object.freeze({
    demarrerNouvellePartie: demarrerNouvellePartie
  });
})(window);
