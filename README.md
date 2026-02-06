# MediRDV - Système de Gestion de Rendez-vous Médicaux

Application web complète de gestion de rendez-vous médicaux permettant aux patients de prendre rendez-vous en ligne et aux médecins de gérer leurs consultations.

## Technologies utilisées

### Backend
- **Node.js** avec **Express.js** (v5.1.0)
- **TypeScript** (v5.9.3)
- **PostgreSQL** pour la base de données
- **JWT** pour l'authentification
- **bcrypt** pour le hachage des mots de passe
- **CORS** pour la sécurité

### Frontend React
- **React** (v19.2.0) avec **TypeScript**
- **Vite** comme outil de build
- **Material-UI** (v7.3.6) pour l'interface utilisateur
- **React Router** (v7.10.1) pour la navigation
- **Axios** pour les requêtes HTTP
- **date-fns** pour la gestion des dates

### Frontend Angular
- **Framework**: Angular 18.0.0
- **UI Library**: Angular Material 18.2.14
- **Langage**: TypeScript 5.4.2
- **State Management**: RxJS (BehaviorSubject)
- **Forms**: ReactiveFormsModule
- **HTTP**: HttpClient
- **Routing**: Angular Router

### Base de données
- **PostgreSQL** avec schéma complet (users, patients, medecins, rendez_vous, creneaux_indisponibles, roles)

## Fonctionnalités

### Espace Patient
- Inscription et connexion sécurisée
- Tableau de bord avec statistiques des rendez-vous
- Création de nouveaux rendez-vous
- Consultation de la liste des rendez-vous (passés, à venir, annulés)
- Détails des rendez-vous avec informations du médecin
- Modification et annulation de rendez-vous (avec contrainte 24h avant)
- Reprogrammation de rendez-vous avec traçabilité
- Profil utilisateur avec statistiques
- Paramètres du compte

### Espace Médecin
- Connexion sécurisée
- Tableau de bord avec statistiques et rendez-vous du jour
- Liste complète des rendez-vous avec filtres (statut, type de visite)
- Gestion complète des rendez-vous (confirmer, reprogrammer, annuler)
- Pouvoir de gestion sans restriction horaire (garant du rendez-vous)
- Liste des patients avec recherche
- Profil médecin avec informations professionnelles
- Sidebar pliable/dépliable

### Fonctionnalités communes
- Authentification JWT avec gestion des rôles (patient, médecin, admin)
- Routes protégées selon le rôle
- Interface responsive avec thème bleu médical (#1976d2)
- Validation des formulaires
- Gestion des erreurs
- Messages de succès/erreur
- Historique et traçabilité des actions

### Gestion des rendez-vous
- Statuts : planifié, confirmé, terminé, annulé, déplacé
- Types de visite : consultation, suivi, urgence, contrôle, prévention
- Conservation de l'historique (changement de statut au lieu de suppression)
- Traçabilité des rendez-vous annulés/déplacés
- Affichage des informations complètes (patient, médecin, dates, notes)

## Structure du projet

```
medirdv/
|-- backend/                 # API REST Node.js/Express
│   |-- src/
│   │   |--- config/         # Configuration database
│   │   |--- controllers/    # Contrôleurs (rendezVous, patient, auth)
│   │   |--- models/         # Modèles de données
│   │   |--- routes/         # Routes API
│   │   |--- server.ts       # Point d'entrée
│   |--- package.json
│   |--- tsconfig.json
|
|-- front-react/            # Application React
│   |-- src/
│   │   |--- components/     # Composants réutilisables
│   │   |--- contexts/       # Contextes React (Auth)
│   │   |--- hooks/          # Hooks personnalisés
│   │   |--- pages/          # Pages de l'application
│   │   │   |-- auth/       # Login, Register
│   │   │   |-- medecin/    # Pages médecin
│   │   │   |-- patient/    # Pages patient
│   │   |-- services/       # Services API
│   │   |-- types/          # Types TypeScript
│   │   |-- App.tsx
│   |-- package.json
│   |-- vite.config.ts
|
|-- front-angular/               # Application Angular
│   |-- src/
│   │   |-- app/
│   │   │   |-- components/ # Composants réutilisables
│   │   │   │   |-- dashboard/          # Tableau de bord patient avec statistiques
│   │   │   │   |-- layout/             # Structure principale et navigation
│   │   │   │   |-- patients-dialog/    # Dialogue de sélection de patients
│   │   │   │   |-- rdv-create/         # Formulaire de création de rendez-vous
│   │   │   │   |-- rdv-detail/         # Affichage détaillé d'un rendez-vous
│   │   │   │   |-- rdv-edit-dialog/    # Dialogue d'édition de rendez-vous
│   │   │   │   |-- rdv-list/           # Liste et gestion des rendez-vous
│   │   │   |-- models/     # Interfaces TypeScript (RendezVous, Patient, Medecin)
│   │   │   |-- services/   # Services HTTP pour l'API (rdv.service, stats.service)
│   │   │   |-- app.component.ts   # Composant racine
│   │   │   |-- app.config.ts      # Configuration de l'application
│   │   │   |-- app.routes.ts      # Configuration du routing
│   │   |-- index.html      # Page HTML principale
│   │   |-- main.ts         # Point d'entrée de l'application
│   |-- angular.json        # Configuration Angular CLI
│   |-- package.json        # Dépendances npm
│   |-- tsconfig.json       # Configuration TypeScript
|-- seed-medirdv.sql        # Script d'initialisation de la base de données
```

## Prérequis

- **Node.js** (v18 ou supérieur)
- **PostgreSQL** (v14 ou supérieur)
- **npm** ou **yarn**

## Installation

### 1. Cloner le projet

```bash
git clone https://github.com/realisations-de-aladji-bini/medirdv.git
cd medirdv
```

### 2. Configurer la base de données

```bash
# Se connecter à PostgreSQL
psql -U postgres

# Créer la base de données
CREATE DATABASE medirdv;

# Quitter psql
\q

# Importer le schéma et les données
psql -U postgres -d medirdv -f seed-medirdv.sql
```

### 3. Installer les dépendances

#### Backend
```bash
cd backend
npm install
```

#### Frontend React
```bash
cd front-react
npm install
```

#### Frontend Angular
```bash
cd front-angular
npm install
```

### 4. Configurer les variables d'environnement

Créer un fichier `.env` dans le dossier `backend/` :

```env
PORT=3000
DATABASE_URL=postgresql://postgres:votremotdepasse@localhost:5432/medirdv
JWT_SECRET=votre_secret_jwt_tres_securise
```

## Lancement de l'application

### Démarrer le backend

```bash
cd backend
npm run dev
```

Le serveur backend démarrera sur `http://localhost:3000`

### Démarrer le frontend React

Dans un nouveau terminal :

```bash
cd front-react
npm run dev
```

Le frontend React est accessible sur `http://localhost:5173`

#### Démarrer le frontend Angular
```bash
npm install
npm run start
```

## Comptes de test

### Médecins
- **Dr Alexandre Durand** : `alexandre.durand@prototype.test` / `password123`
- **Dr Camille Lefevre** : `camille.lefevre@prototype.test` / `password123`
- **Dr Sophie Moreau** : `sophie.moreau@prototype.test` / `password123`
- **Dr Julien Bernard** : `julien.bernard@prototype.test` / `password123`

### Patients
- **Alpha Patient** : `alpha.patient@prototype.test` / `password123`
- **Beta Patient** : `beta.patient@prototype.test` / `password123`
- **Gamma Patient** : `.gamma.patient@prototype.test` / `password123`
- **Delta Patient** : `delta.patient@prototype.test` / `password123`
- **Epsilon Patient** : `epsilon.patient@prototype.test` / `password123`


## API Endpoints

### Authentication
- `POST /api/auth/login` - Connexion utilisateur
- `POST /api/auth/register` - Inscription patient
- `POST /api/auth/logout` - Déconnexion

### Rendez-vous
- `GET /api/rendez-vous` - Liste des rendez-vous
- `GET /api/rendez-vous/:id` - Détails d'un rendez-vous
- `POST /api/rendez-vous` - Créer un rendez-vous
- `PUT /api/rendez-vous/:id` - Modifier un rendez-vous
- `DELETE /api/rendez-vous/:id` - Annuler un rendez-vous
- `POST /api/rendez-vous/:id/move` - Déplacer un rendez-vous
- `GET /api/patient/rendez-vous` - Rendez-vous du patient connecté
- `GET /api/medecin/rendez-vous` - Rendez-vous du médecin connecté

### Patients
- `GET /api/patients` - Liste des patients
- `GET /api/patient/profile` - Profil du patient connecté
- `PUT /api/patient/profile` - Modifier le profil patient

### Médecins
- `GET /api/medecins` - Liste des médecins


## Sécurité

- Mots de passe hashés avec bcrypt
- Authentification JWT avec tokens sécurisés
- Routes protégées par middleware d'authentification
- Validation des rôles utilisateurs
- Protection CORS configurée
- Validation des données côté backend


## Auteur

Projet MediRDV réalisé par Aladji BINI - Système de gestion de rendez-vous médicaux

Tous DROITS RÉSERVÉS ! 
