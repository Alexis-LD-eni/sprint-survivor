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
  const boutonFermerModale = document.getElementById("bouton-fermer-modale");
  const modaleEvenement = document.getElementById("modale-evenement");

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
    bouton.disabled = !selectionnee && ticket.points > pointsRestants;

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

    const listeEffets = document.createElement("span");
    listeEffets.className = "effets-carte";
    formaterEffets(ticket.effets).forEach(function (effet) {
      const etiquette = document.createElement("span");
      etiquette.className = "etiquette-effet " + (effet.valeur < 0 ? "effet-negatif" : "effet-positif");
      etiquette.textContent = effet.texte;
      listeEffets.append(etiquette);
    });

    bouton.append(entete, titre, description, listeEffets);
    return bouton;
  }

  function afficherCartes(partie) {
    zoneCartes.replaceChildren.apply(
      zoneCartes,
      partie.cartesDisponibles.map(function (ticket) {
        return creerCarte(ticket, partie);
      })
    );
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
    boutonExecuterSprint.disabled = nombreTickets === 0;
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

    jauge.value = valeur;
    jauge.textContent = valeur + " %";
    jauge.setAttribute("aria-label", libelle + " : " + valeur + " %");
    valeurJauge.firstChild.textContent = String(valeur);
  }

  function afficherJournal(partie) {
    const entrees = partie.journal.slice().reverse().map(function (entree) {
      const element = document.createElement("li");
      element.className = "journal-entree";

      const entete = document.createElement("div");
      entete.className = "journal-entree-entete";
      const titre = document.createElement("strong");
      titre.textContent = "Sprint " + entree.sprint;
      const depense = document.createElement("span");
      depense.textContent = entree.pointsDepenses + "/" + partie.capaciteEquipe + " pts";
      entete.append(titre, depense);

      const tickets = document.createElement("p");
      tickets.className = "journal-tickets";
      tickets.textContent = entree.tickets.map(function (ticket) {
        return ticket.titre;
      }).join(" · ");

      const resume = document.createElement("ul");
      resume.className = "journal-effets";
      [
        ["client", "Client"],
        ["qualite", "Qualité"],
        ["equipe", "Moral"]
      ].forEach(function (indicateur) {
        const nom = indicateur[0];
        const evolution = entree.jaugesApres[nom] - entree.jaugesAvant[nom];
        const signe = evolution > 0 ? "+" : "";
        const ligne = document.createElement("li");
        ligne.textContent = indicateur[1] + " : " + entree.jaugesAvant[nom] + " % → "
          + entree.jaugesApres[nom] + " % (" + signe + evolution + " %)";
        resume.append(ligne);
      });

      element.append(entete, tickets, resume);
      return element;
    });

    if (entrees.length === 0) {
      const vide = document.createElement("li");
      vide.className = "journal-vide";
      vide.textContent = "Votre aventure commence. Les bilans de sprint apparaîtront ici.";
      entrees.push(vide);
    }

    document.getElementById("journal-sprint").replaceChildren.apply(
      document.getElementById("journal-sprint"),
      entrees
    );
  }

  function afficherPartie(partie) {
    afficherJauges(partie);
    afficherCartes(partie);
    afficherSelection(partie);
    afficherJournal(partie);
  }

  function afficherFin(partie) {
    const titre = document.getElementById("titre-fin");
    const message = document.getElementById("message-fin");
    const icone = document.getElementById("icone-fin");

    if (partie.resultat === "victoire") {
      titre.textContent = "Projet livré !";
      message.textContent = "Victoire : vous avez traversé les quatre sprints en préservant "
        + "la satisfaction client, la qualité technique et le moral de l’équipe.";
      icone.textContent = "✦";
      ecranFin.classList.remove("fin-defaite");
    } else {
      titre.textContent = "Game Over — projet à l’arrêt";
      message.textContent = "Défaite au Sprint " + partie.sprint + " : "
        + partie.causesFin.map(function (cause) {
          return cause.titre + ". " + cause.description;
        }).join(" ");
      icone.textContent = "!";
      ecranFin.classList.add("fin-defaite");
    }

    ecranAccueil.hidden = true;
    plateauJeu.hidden = true;
    ecranFin.hidden = false;
    titre.focus();
  }

  function demarrerNouvellePartie() {
    partieEnCours = global.MoteurJeu.creerPartie(global.DonneesJeu.cartesTaches);
    ecranAccueil.hidden = true;
    ecranFin.hidden = true;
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
    }
  }

  zoneCartes.addEventListener("click", function (evenement) {
    const boutonCarte = evenement.target.closest("[data-carte-id]");
    if (boutonCarte && zoneCartes.contains(boutonCarte)) {
      basculerSelection(boutonCarte.dataset.carteId);
    }
  });
  boutonNouvellePartie.addEventListener("click", demarrerNouvellePartie);
  boutonRejouer.addEventListener("click", demarrerNouvellePartie);
  boutonExecuterSprint.addEventListener("click", resoudreSprint);
  boutonFermerModale.addEventListener("click", function () {
    modaleEvenement.close();
  });

  global.InterfaceJeu = Object.freeze({
    demarrerNouvellePartie: demarrerNouvellePartie
  });
})(window);
