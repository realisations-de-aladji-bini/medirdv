## Quick start

#### Backend (dans un 1er terminal)
```bash
cd ../backend
npm install
npm run dev
```

#### Frontend React (dans un 2nd terminal)
```bash
npm install
npm run dev
```

## Structure du projet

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