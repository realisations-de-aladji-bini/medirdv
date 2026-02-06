## Quick start

#### Backend
```bash
cd ../backend
npm install
```

#### Frontend Angular
```bash
npm install
npm run start
```

## Structure du projet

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
