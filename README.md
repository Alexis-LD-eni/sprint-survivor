# Sprint Survivor

Sprint Survivor est un jeu éducatif de gestion de projet agile. Incarnez un Scrum Master ou un Product Owner et guidez un projet logiciel pendant quatre sprints, sans laisser tomber à zéro la satisfaction client, la qualité technique ou le moral de l’équipe.

## Lancer le jeu

Aucune installation, compilation ou connexion réseau n’est nécessaire :

1. Téléchargez ou clonez le dépôt.
2. Ouvrez `index.html` directement dans un navigateur récent.
3. Cliquez sur **Nouvelle partie**.

Le jeu fonctionne entièrement dans le navigateur, sans serveur ni backend.

## Comment jouer

### Règles en bref

1. Choisissez des tickets dans la limite de la capacité disponible.
2. Exécutez le sprint en gardant les trois jauges au-dessus de zéro.
3. Après les Sprints 1 à 3, choisissez une amélioration Kaizen ; répondez aussi à un aléa au début des Sprints 2 à 4.

Le jeu illustre aussi la **Definition of Done** (un travail n’est fini que s’il respecte les tests et critères convenus) et la **sécurité psychologique** (l’équipe peut signaler risques et erreurs sans crainte de blâme).

### Choisir la difficulté

- **Startup (Normal)** : jauges initiales à 50 %. À la fin de chaque sprint, le marché érode 8 % de satisfaction client et la fatigue retire 5 % de moral.
- **Grand Groupe en crise (Difficile)** : jauges initiales à 40 %, avec une érosion de 18 % Client et 13 % Moral par sprint.

### Composer et exécuter un sprint

1. Au début de chaque sprint, quatre tickets sont tirés aléatoirement parmi le backlog. Une carte « Bug Critique Bloquant » s’ajoute à la main si la qualité technique est sous 35 %.
2. Cliquez sur les tickets pour les sélectionner ou les désélectionner. Chaque ticket coûte des points de capacité ; la sélection ne peut pas dépasser le budget affiché.
3. La capacité de base est de **10 points par sprint**. Sous 35 % de qualité, elle tombe à 7 points ; sous 35 % de moral, elle devient aléatoire entre 6 et 9 points. Ces pénalités se cumulent, et certains aléas peuvent réduire la capacité davantage.
4. Si vous ignorez le Bug Critique Bloquant, la satisfaction client perd 20 %. La carte coûte 3 points et évite cette perte.
5. Cliquez sur **Exécuter le Sprint** pour appliquer les effets des tickets et l’érosion naturelle. Les jauges restent bornées entre **0 % et 100 %**.
6. Consultez le journal pour voir les tickets exécutés, les risques tirés, les combos et les variations des jauges.

### Risques et combos agiles

- **Déploiement vendredi soir** : le jet de D100 a 60 % de chance de réussir (+25 % Client) et 40 % de risque de crash (-25 % Qualité, -15 % Client).
- **Definition of Done** : jouer au même sprint une carte de développement et une carte de qualité déclenche **COMBO !** (+5 % Client, +5 % Moral).
- Les effets sonores synthétiques sont désactivés par défaut ; utilisez le bouton **Son : OFF/ON** en haut de l’écran pour les activer ou les couper.

### Aléas agiles

Au début des Sprints 2, 3 et 4, un aléa aléatoire apparaît dans une modale. Choisissez l’une des deux réponses : chacune a des conséquences différentes sur le client, la qualité ou l’équipe. Les six scénarios ne se répètent pas au cours d’une même partie.

Par exemple, le binômage face à un **Bus Factor = 1** améliore la qualité et le moral, mais réduit la capacité du sprint concerné de deux points.

### Rétrospective Kaizen

Après les Sprints 1, 2 et 3, choisissez une action d’amélioration continue parmi trois propositions : limiter le travail en cours, automatiser la CI/CD ou sanctuariser le support. Son bonus s’applique automatiquement au début du sprint suivant.

### Victoire et défaite

- **Victoire :** terminer les quatre sprints en gardant les trois jauges au-dessus de 0 % et atteindre au moins **65 % de satisfaction client** à l’échéance.
- **Défaite :** si une jauge atteint 0 %, la partie s’arrête immédiatement. L’écran de fin explique la cause agile ; cliquez sur **Rejouer** pour recommencer.
- **Échec commercial :** après le Sprint 4, une satisfaction client sous 65 % signifie que le contrat n’est pas signé.
- **Bilan pédagogique :** après une victoire, découvrez votre style de management, vos indicateurs finaux et une piste d’amélioration adaptée à la partie.

Le diagnostic privilégie les profils spécialisés : satisfaction client **≥ 70 %** avec qualité **< 30 %** pour le Feature Rush, puis qualité **≥ 70 %** avec client **< 30 %** pour le Perfectionniste Technique. Sinon, trois jauges **≥ 60 %** donnent le profil Coach Agile Équilibré ; un moral **> 75 %** donne le profil Manager Bienveillant. Les autres résultats sont qualifiés selon la jauge la plus élevée.

## Structure du projet

- `index.html` : écrans, plateau, jauges, journal et modales.
- `style.css` : présentation responsive et animations.
- `js/data.js` : tickets, aléas agiles et actions Kaizen.
- `js/engine.js` : état et règles du jeu, sans manipulation du DOM.
- `js/ui.js` : interactions et affichage dans le navigateur.
