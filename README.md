# Orion CRM

A simplified Customer Relationship Management (CRM) application built with the MERN stack (modernized with TypeScript, Vite, and Prisma).

## Architecture

This project follows a monorepo structure with separate frontend and backend applications:

- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS
- **Backend**: Node.js 22 + Express 5 + TypeScript + Prisma

## Prerequisites

- **Node.js** >= 22.0.0
- **npm** >= 10.0.0

## Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd p7-dfsjs
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` if needed (default values should work for local development).

### 4. Initialize the database

```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 5. Install frontend dependencies

```bash
cd ../client
npm install
```

### 6. Configure frontend environment

```bash
cp .env.example .env
```

## Running the Application

### Start the backend server

```bash
cd server
npm run dev
```

The API will be available at `http://localhost:8080`

### Start the frontend application

In a new terminal:

```bash
cd client
npm run dev
```

The application will be available at `http://localhost:4200`

## Available Scripts

### Backend (server/)

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm test` - Run tests
- `npm run lint` - Lint code
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:studio` - Open Prisma Studio (database GUI)

### Frontend (client/)

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm test` - Run tests
- `npm run lint` - Lint code

## Continuous integration

The [CI workflow](.github/workflows/ci.yml) runs on pushes, pull requests to `main`, and every Monday at 04:17 UTC. It can also be started manually in the **Actions** tab. Both jobs use Node.js 22.

| Commands | Where they run | What they check |
|---|---|---|
| `npm ci` | `client/` and `server/` | Install the exact dependencies from each lockfile. |
| `npm run prisma:generate` | `server/` | Generate the Prisma client before TypeScript compilation and integration tests. |
| `npm run lint` and `npm run typecheck` | Lint in both projects, type check in `client/` | Check code rules and frontend TypeScript types. The server build checks backend types. |
| `npm run test:coverage -- --run` | Both projects | Test the React contact form and run the Express API against a temporary SQLite database initialized from the committed migrations. |
| `npm run build` | Both projects | Produce the static Vite build and the compiled Express server. |
| `npm audit --audit-level=high` | Both projects, on the weekly run | Report dependency findings for review. |

CI attaches the JUnit results and the HTML and LCOV coverage in `reports-client` and `reports-server`. The same commands can run from the project directories locally.

### SonarQube Cloud setup

1. Connect the GitHub account or organization to SonarQube Cloud and import **Furax420/P7** as a single project. If GitHub asks which repositories to grant the SonarQube Cloud app, select **P7**. A private GitHub repository needs a SonarQube Cloud plan that supports private analysis.
2. In SonarQube Cloud, choose a new-code definition for the project and use the Sonar Way quality gate. Use CI-based analysis. If the project has Automatic Analysis enabled, turn it off in **Administration → Analysis Method**.
3. In the GitHub repository under **Settings → Secrets and variables → Actions**, add the organization key as a repository variable named `SONAR_ORGANIZATION` and the project key as a repository variable named `SONAR_PROJECT_KEY`. Generate a SonarQube Cloud token with permission to analyze the project and save it as a repository secret named `SONAR_TOKEN`.
4. On GitHub, open **Actions → CI → Run workflow** and choose `main`. Open **SonarQube Cloud Quality Gate** to check the analysis and use its report link to review the two coverage reports as part of the project analysis. The initial analysis can display **Not computed**. Check the new-code definition and run a subsequent analysis to verify the gate.

The analysis runs after both verification jobs succeed, on `main` and on same-repository pull requests targeting `main`. Pull requests from forks and Dependabot run the project checks without the SonarQube secret. If SonarQube settings are missing on `main`, the analysis job fails with the names of the missing settings to configure. The [scanner configuration](sonar-project.properties) covers both packages, including the two LCOV reports.

## Project Structure

```
p7-dfsjs-starter/
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/    # Reusable React components
│   │   ├── pages/         # Page components
│   │   ├── hooks/         # Custom React hooks
│   │   ├── services/      # API client services
│   │   ├── types/         # TypeScript type definitions
│   │   ├── App.tsx        # Main App component
│   │   └── main.tsx       # Application entry point
│   ├── public/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   └── Dockerfile
├── server/                # Backend Express application
│   ├── src/
│   │   ├── controllers/   # Route handlers (HTTP layer)
│   │   ├── services/      # Business logic layer
│   │   ├── repositories/  # Data access layer
│   │   ├── models/        # Data models and schemas
│   │   ├── routes/        # API route definitions
│   │   └── index.ts       # Server entry point
│   ├── prisma/
│   │   └── schema.prisma  # Database schema
│   ├── package.json
│   ├── tsconfig.json
│   └── Dockerfile
└── README.md
```

## Features

- **Dashboard**: View statistics and overview
- **Contacts Management**: Create, read, update, and delete contacts
- **Organizations Management**: Manage companies and link them to contacts
- **RESTful API**: Well-structured backend with Controller-Service-Repository pattern
- **Type Safety**: Full TypeScript support on frontend and backend
- **Modern UI**: Tailwind CSS with responsive design

## API Endpoints

### Organizations

- `GET /api/organizations` - Get all organizations
- `GET /api/organizations/:id` - Get organization by ID
- `POST /api/organizations` - Create new organization
- `PUT /api/organizations/:id` - Update organization
- `DELETE /api/organizations/:id` - Delete organization
- `GET /api/organizations/stats` - Get organization statistics

### Contacts

- `GET /api/contacts` - Get all contacts
- `GET /api/contacts/:id` - Get contact by ID
- `POST /api/contacts` - Create new contact
- `PUT /api/contacts/:id` - Update contact
- `DELETE /api/contacts/:id` - Delete contact
- `GET /api/contacts/stats` - Get contact statistics

## Technology Stack

### Frontend

- **React 19**: Modern React with Hooks
- **TypeScript 5.x**: Static typing
- **Vite**: Fast build tool
- **Tailwind CSS**: Utility-first CSS framework
- **TanStack Query**: Data fetching and caching
- **Axios**: HTTP client
- **React Router**: Client-side routing
- **Zustand**: Lightweight state management

### Backend

- **Node.js 22 LTS**: JavaScript runtime
- **Express 5**: Web framework
- **TypeScript 5.x**: Static typing
- **Prisma**: Modern ORM
- **SQLite**: Development database
- **Zod**: Runtime type validation
- **Vitest**: Testing framework

## Development Guidelines

### Code Style

- Use **TypeScript strict mode**
- No `any` types allowed
- Use **functional components** and hooks (no class components)
- Use `async/await` for asynchronous operations (no callbacks)
- Follow the **Controller-Service-Repository** pattern on the backend

### Architecture Principles

- **Separation of Concerns**: Clear separation between UI, business logic, and data access
- **Type Safety**: Define interfaces/types for all data structures
- **Custom Hooks**: Extract complex logic into reusable hooks
- **API Layer**: Centralized API calls in service files
- **Validation**: Use Zod schemas for input validation

## License

MIT
