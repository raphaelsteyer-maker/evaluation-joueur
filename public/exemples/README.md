# Fichiers CSV d'exemple pour l'import

Ce dossier contient des fichiers CSV d'exemple pour chaque type d'import possible dans l'application d'évaluation de joueurs de rugby.

## 📋 Types de fichiers disponibles

### 1. exemple-evaluations.csv
Fichier d'import complet des évaluations de joueurs avec toutes les compétences.

**Colonnes principales:**
- ID: Identifiant unique de l'évaluation
- Horodateur: Date et heure au format "DD/MM/YYYY HH:MM:SS"
- Évaluateur: Nom complet de l'évaluateur (ex: "Fred ARNIAUD")
- Catégorie: Catégorie du joueur (Crabos, Cadettes, Alamercery, Gaudermen)
- Nom du joueur: Nom complet du joueur
- Photo URL: URL de la photo du joueur (optionnel)
- Blessé: "OUI" ou "NON"
- Notes: Valeurs de 1 à 5 pour chaque sous-compétence
- Observations: Commentaires texte (optionnels)
- Superpouvoirs: Liste séparée par des points-virgules (ex: "Hyperactif;Duelliste")

**Compétences évaluées:**

1. **Intelligence de jeu** (5 sous-compétences + 1 évaluation globale)
   - Jeu vert
   - Jeu rouge
   - Lancement off
   - Lancement def
   - Rapport force
   - Eval Jeu (note globale)

2. **Manipulation** (3 sous-compétences + 1 évaluation globale)
   - Passe gauche
   - Passe droite
   - Offload
   - Eval Manipulation (note globale)

3. **Duel Offensif** (5 sous-compétences + 1 évaluation globale)
   - Joue duel
   - Gagne contacts
   - Joue debout
   - Attitude sol
   - Soutien
   - Eval Duel (note globale)

4. **Défense** (5 sous-compétences + 1 évaluation globale)
   - Identifie rôle
   - Chop
   - Plaqueur bas
   - Contest
   - Chasse
   - Eval Défense (note globale)

5. **Spécificités au poste** (variables selon le poste + 1 évaluation globale)
   - **Piliers (1-3)**: meleeBas, meleeImpact, meleePousse, toucheLift, toucheStructure, toucheRCE
   - **Talonneurs (2)**: meleeBas, meleeImpact, meleePousse, meleeTalonnage, toucheAnnonce, toucheZone, toucheLancer, toucheBallon
   - **2ème lignes (4-5)**: toucheAnnonce, toucheSauteur, toucheLift, toucheRCE, meleePousse, ballonLift, ballonSaute
   - **3ème lignes (6-7)**: toucheLift, toucheSauteur, meleePousse, defRideau
   - **N°8 (8)**: meleeControle, toucheLift, toucheSauteur, defRideau
   - **Demi de mêlée (9)**: passeSol, passeJoue, meleeIntro, boxKick, defRideau
   - **Ouvreur (10)**: lancementJeu, pivotDef, piedCourt, piedDebord, piedSortie
   - **Ailiers (11-14)**: replacement, reception, vitesse, orgaDef, chasse
   - **Arrière (15)**: replacement, reception, vitesse, orgaDef, chasse, piedRenvoi
   - Eval Poste (note globale)

6. **État d'esprit** (6 sous-compétences + 1 évaluation globale)
   - Volonté dominer
   - Solidarité/Respect
   - Leadership/Positionnement
   - Engagement/Dur
   - Concentration/Reconcentration
   - Préparation compétition
   - Eval État d'esprit (note globale)

7. **Note globale finale** (moyenne générale du joueur)

**⚠️ Important pour les sous-compétences de poste:**
Les colonnes des sous-compétences de poste sont **dynamiques** et dépendent du poste du joueur:
- Pour un pilier, ajoutez les colonnes: pos13_meleeBas, pos13_meleeImpact, pos13_meleePousse, etc.
- Pour un demi de mêlée, ajoutez: pos9_passeSol, pos9_passeJoue, pos9_meleeIntro, etc.
- Laissez vide les colonnes qui ne concernent pas le poste du joueur

### 2. exemple-joueurs.csv
Liste des joueurs avec leur catégorie et photo.

**Colonnes:**
- Nom du joueur: Nom complet
- Catégorie: Catégorie d'appartenance
- Photo URL: Lien vers la photo (optionnel)

### 3. exemple-categories.csv
Liste des catégories disponibles.

**Colonnes:**
- Catégorie: Nom de la catégorie

### 4. exemple-evaluateurs.csv
Liste des évaluateurs avec leurs identifiants.

**Colonnes:**
- Nom: Login de l'évaluateur (en MAJUSCULES)
- Mot de passe: Mot de passe par défaut

**Note:** Les administrateurs (STEYER, COTTIN) et superviseurs (BOUTET) ont des permissions spéciales configurées dans le système.

### 5. exemple-sous-competences.csv
Configuration des sous-compétences pour chaque domaine et poste.

**Structure:**
- Domaine: Intelligence de jeu, Manipulation, Duel Offensif, Défense, État d'esprit, Superpouvoirs, ou le code du poste
- Sous-compétence ID: Identifiant technique
- Label: Texte affiché
- Description: Explications complémentaires (optionnel)

## 🎯 Superpouvoirs disponibles

Les superpouvoirs doivent être séparés par des points-virgules dans le CSV:
- Hyperactif
- Playmaker (meneur de jeu)
- Duelliste
- Tryscorer
- Specialiste Breakdown
- Line breaker (Franchisseur)
- Leader défensif
- Pied (CE/jeu courant)
- Aérien (CE/Touche/DA)
- Leader de Touche
- Buteur/droppeur

## 📝 Notes d'utilisation

1. **Format de date:** Utilisez le format français "DD/MM/YYYY HH:MM:SS"
2. **Encodage:** UTF-8 avec BOM pour supporter les caractères accentués
3. **Séparateur:** Virgule (,)
4. **Guillemets:** Les valeurs contenant des virgules ou des retours à la ligne doivent être entre guillemets
5. **Valeurs optionnelles:** Laissez vide si non applicable
6. **Photos:** Vous pouvez utiliser des URLs complètes ou laisser vide
7. **Notes:** Valeurs entre 1 et 5 uniquement
8. **Blessé:** Utilisez "OUI" ou "NON" exactement

## 🔄 Processus d'import

1. Allez dans la section **Administration**
2. Choisissez le type d'import souhaité dans la section "Importer les données"
3. Cliquez sur "Choisir un fichier CSV"
4. Sélectionnez votre fichier
5. Les données sont automatiquement importées
6. La page se recharge pour afficher les nouvelles données

## 📤 Export des données

Dans la section "Exporter les données", vous pouvez:
- Exporter toutes les évaluations (avec toutes les sous-compétences)
- Exporter la liste des joueurs
- Exporter les catégories
- Exporter les évaluateurs
- Exporter la configuration des sous-compétences

## ⚠️ Attention

- L'import d'évaluations **fusionne** avec les données existantes (pas d'écrasement)
- Les joueurs et catégories sont fusionnés avec les existants
- Les évaluateurs sont ajoutés (pas de suppression automatique)
- Faites toujours un export avant un import massif pour garder une sauvegarde
- Vérifiez bien le format des dates et l'encodage UTF-8 avec BOM

## 💡 Conseils

- Utilisez l'export pour créer un modèle à partir de vos données existantes
- Modifiez le CSV exporté dans Excel ou LibreOffice Calc
- Conservez toujours l'en-tête (première ligne) tel quel
- Pour les nouveaux joueurs, assurez-vous que leur catégorie existe déjà
