/* Relie les interactions de l’interface à l’état géré par le moteur. */
(function (global) {
  "use strict";

  let partieEnCours = null;

  const ecranAccueil = document.getElementById("ecran-accueil");
  const plateauJeu = document.getElementById("plateau-jeu");
  const ecranFin = document.getElementById("ecran-fin");
  const boutonNouvellePartie = document.getElementById("bouton-nouvelle-partie");
  const boutonFermerModale = document.getElementById("bouton-fermer-modale");
  const modaleEvenement = document.getElementById("modale-evenement");

  function afficherPartie(partie) {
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
    jauge.setAttribute("aria-label", libelle + " : " + valeur + " %");
    valeurJauge.firstChild.textContent = String(valeur);
  }

  function demarrerNouvellePartie() {
    partieEnCours = global.MoteurJeu.creerPartie();
    afficherPartie(partieEnCours);
    ecranAccueil.hidden = true;
    ecranFin.hidden = true;
    plateauJeu.hidden = false;
    document.getElementById("titre-plateau").focus();
  }

  boutonNouvellePartie.addEventListener("click", demarrerNouvellePartie);
  boutonFermerModale.addEventListener("click", function () {
    modaleEvenement.close();
  });

  global.InterfaceJeu = Object.freeze({
    demarrerNouvellePartie: demarrerNouvellePartie
  });
})(window);
