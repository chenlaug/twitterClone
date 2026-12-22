# Twitter Clone

Clone de Twitter/X full-stack : une API REST NestJS et une interface Next.js, réunies dans un même dépôt.

> 🚧 **Projet en cours de développement.** L'authentification et la gestion des utilisateurs sont en place. Les tweets, le fil d'actualité et les abonnements ne sont pas encore implémentés.

## Fonctionnalités

- Inscription et connexion par e-mail et mot de passe (mots de passe hachés avec bcrypt)
- Authentification JWT : access token et refresh token, ce dernier étant haché en base et révoqué à la déconnexion (côté API)
- CRUD des utilisateurs (côté API)
- Formulaires validés avec Zod et notifications de succès ou d'erreur
- Redirection selon l'état de connexion (`/home` est réservée aux utilisateurs connectés)

## Stack technique

| Partie | Technologies |
| --- | --- |
| **Backend** | NestJS 11, Prisma 7, PostgreSQL 16, Passport (local + JWT), class-validator, Jest |
| **Frontend** | Next.js 16 (App Router), React 19, Tailwind CSS 4, shadcn/ui, TanStack Query, Zustand, React Hook Form, Zod |

## Prérequis

- [Node.js](https://nodejs.org) 20.19+, 22.12+ ou 24+
- [pnpm](https://pnpm.io)
- [Docker](https://www.docker.com) (ou une instance PostgreSQL existante)

## Installation

```bash
git clone https://github.com/chenlaug/twitterClone.git
cd twitterClone
```

### 1. Backend

```bash
cd backend
pnpm install
```

Créez un fichier `backend/.env` :

```env
DATABASE_URL="postgresql://test_user:test_password@localhost:5432/test_database"

JWT_SECRET="une_longue_chaine_aleatoire"
JWT_EXPIRES_IN="15m"

JWT_REFRESH_SECRET="une_autre_longue_chaine_aleatoire"
JWT_REFRESH_EXPIRES_IN="7d"

FRONTEND_URL="http://localhost:3000"
PORT=3001
```

`DATABASE_URL` correspond ici aux identifiants de développement de `docker-compose.yml`. `PORT` est nécessaire en local, car l'API et Next.js utilisent tous deux le port 3000 par défaut.

Démarrez la base de données, créez les tables, puis lancez l'API :

```bash
docker compose up -d
pnpm prisma migrate dev --name init
pnpm prisma generate
pnpm dev
```

L'API est disponible sur <http://localhost:3001>.

### 2. Frontend

Dans un second terminal, depuis la racine du dépôt :

```bash
cd frontend
pnpm install
```

Créez un fichier `frontend/.env.local` :

```env
NEXT_PUBLIC_API_URL="http://localhost:3001"
```

```bash
pnpm dev
```

L'application est disponible sur <http://localhost:3000>.

## API

Les routes protégées attendent un en-tête `Authorization: Bearer <token>`.

### Authentification

| Méthode | Route | Description | Token requis |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Créer un compte | – |
| `POST` | `/auth/login` | Se connecter et obtenir les tokens | – |
| `POST` | `/auth/me` | Informations de l'utilisateur connecté | Access |
| `POST` | `/auth/refresh` | Renouveler les deux tokens | Refresh |
| `POST` | `/auth/logout` | Révoquer le refresh token | Access |

### Utilisateurs

| Méthode | Route | Description |
| --- | --- | --- |
| `POST` | `/users` | Créer un utilisateur |
| `GET` | `/users` | Lister les utilisateurs |
| `GET` | `/users/:id` | Récupérer un utilisateur |
| `PATCH` | `/users/:id` | Modifier un utilisateur |
| `DELETE` | `/users/:id` | Supprimer un utilisateur |

> ⚠️ Les routes `/users` ne sont pas encore protégées par authentification. Ne déployez pas l'API publiquement en l'état.

## Scripts

À lancer avec `pnpm <script>` dans le dossier concerné.

| Script | Backend | Frontend |
| --- | --- | --- |
| `dev` | API en mode watch | Serveur de développement |
| `build` | Compilation dans `dist/` | Build de production |
| `start:prod` / `start` | `start:prod` : lance l'API compilée | `start` : lance le build |
| `lint` | ESLint, avec correction automatique | ESLint |
| `format` | Prettier | Prettier |
| `test` | Tests unitaires Jest | – |
| `test:cov` | Tests avec couverture | – |

## Structure du projet

```
twitterClone/
├── backend/
│   ├── prisma/            # Schéma de la base de données
│   ├── src/
│   │   ├── common/        # Guards partagés
│   │   ├── db/            # Service Prisma
│   │   └── modules/
│   │       ├── auth/      # Authentification (stratégies, guards, DTO)
│   │       └── users/     # Gestion des utilisateurs
│   └── docker-compose.yml # PostgreSQL pour le développement
└── frontend/
    ├── app/               # Pages (accueil, connexion, inscription, home)
    ├── components/        # Barre latérale et composants shadcn/ui
    ├── hooks/             # Hooks React (authentification, mobile)
    ├── lib/               # Client API, cookies, utilitaires
    ├── providers/         # Provider TanStack Query
    ├── store/             # État global Zustand
    └── proxy.ts           # Redirections selon l'authentification
```
