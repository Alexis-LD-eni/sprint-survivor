/* Relie les interactions de l’interface à l’état géré par le moteur. */
(function (global) {
  "use strict";

  let partieEnCours = null;

  const ecranAccueil = document.getElementById("ecran-accueil");
  const plateauJeu = document.getElementById("plateau-jeu");
  const ecranFin = document.getElementById("ecran-fin");
  const boutonNouvellePartie = document.getElementById("bouton-nouvelle-partie");
  const boutonRejouer = document.getElementById("bouton-rejouer");
  const boutonExecuterSprint = document.getElementById("bouton-executer-sprint");
  const statutSelection = document.getElementById("statut-selection");
  const zoneCartes = document.getElementById("zone-cartes");
  const modaleEvenement = document.getElementById("modale-evenement");
  const modaleRetrospective = document.getElementById("modale-retrospective");
  const choixEvenement = document.getElementById("choix-evenement");
  const choixRetrospective = document.getElementById("choix-retrospective");
  const minuteriesJauges = new WeakMap();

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

    bouton.append(entete, titre, description, creerEtiquettesEffets(ticket.effets));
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
    document.getElementById("capacite-equipe").textContent = String(partie.capaciteEquipe);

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

    if (ancienneValeur !== valeur) {
      animerVariationJauge(jauge.closest(".carte-jauge"), valeur > ancienneValeur ? "jauge-hausse" : "jauge-baisse");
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

  function creerEntreeJournal(entree) {
    const element = document.createElement("li");
    element.className = "journal-entree journal-" + entree.type;

    if (entree.type === "sprint") {
      const tickets = document.createElement("p");
      tickets.className = "journal-tickets";
      tickets.textContent = entree.tickets.map(function (ticket) {
        return ticket.titre;
      }).join(" · ");
      element.append(
        creerEnteteJournal("Sprint " + entree.sprint, entree.pointsDepenses + "/" + entree.capaciteEquipe + " pts"),
        tickets,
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
      afficherDiagnostic(global.MoteurJeu.diagnostiquerManagement(partie));
      diagnosticVictoire.hidden = false;
    } else {
      titre.textContent = "Game Over — projet à l’arrêt";
      message.textContent = "Défaite au Sprint " + partie.sprint + " : "
        + partie.causesFin.map(function (cause) {
          return cause.titre + ". " + cause.description;
        }).join(" ");
      icone.textContent = "!";
      ecranFin.classList.add("fin-defaite");
      diagnosticVictoire.hidden = true;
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

  function demarrerNouvellePartie() {
    if (modaleEvenement.open) {
      modaleEvenement.close();
    }
    if (modaleRetrospective.open) {
      modaleRetrospective.close();
    }

    partieEnCours = global.MoteurJeu.creerPartie(
      global.DonneesJeu.cartesTaches,
      global.DonneesJeu.evenementsAgiles,
      global.DonneesJeu.actionsKaizen
    );
    ecranAccueil.hidden = true;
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
  }

  function resoudreSprint() {
    const resultat = global.MoteurJeu.executerSprint(partieEnCours);
    if (resultat.erreur) {
      statutSelection.textContent = resultat.erreur;
      return;
    }

    partieEnCours = resultat.partie;
    afficherPartie(partieEnCours);

    if (partieEnCours.terminee) {
      afficherFin(partieEnCours);
    } else if (partieEnCours.phase === "retrospective") {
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
  [modaleEvenement, modaleRetrospective].forEach(function (modale) {
    modale.addEventListener("cancel", function (evenement) {
      evenement.preventDefault();
    });
  });

  global.InterfaceJeu = Object.freeze({
    demarrerNouvellePartie: demarrerNouvellePartie
  });
})(window);
