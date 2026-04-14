# Deploy

## Firebase Functions v2

El backend se despliega como una sola Cloud Function v2 (`api`) en la región `us-central1`:

```typescript
export const api = onRequest(
  { region: "us-central1", invoker: "public" },
  app,
);
```

- **Functions v2**: Basado en Cloud Run, mejor rendimiento, configuración declarativa
- **`invoker: "public"`**: Acceso público sin IAM adicional
- **Single function**: Reduce cold starts, simplifica monitoreo

## Node 22

```json
// package.json
{ "engines": { "node": "22" } }
```

```json
// tsconfig.json
{ "compilerOptions": { "target": "es2022" } }
```

Node 22 es el runtime más reciente soportado por Firebase Functions.

## Project Base

El proyecto usa la estructura generada por Firebase CLI (`firebase init functions`) como base:

```
ToDoListSEBack/
├── firebase.json              # Hosting + Functions + Firestore config
├── firestore.rules            # Deny all (auth in backend)
├── firestore.indexes.json     # Composite indexes
├── public/                    # Frontend build (Hosting)
└── functions/
    ├── package.json
    ├── tsconfig.json
    ├── src/                   # TypeScript source
    └── lib/                   # Compiled output (gitignored)
```

## Scripts

```json
{
  "lint": "eslint --ext .js,.ts .",
  "build": "tsc",
  "build:watch": "tsc --watch",
  "serve": "npm run build && firebase emulators:start --only functions",
  "test": "jest --passWithNoTests",
  "test:watch": "jest --watch --passWithNoTests",
  "test:coverage": "jest --coverage --passWithNoTests",
  "deploy": "firebase deploy --only functions"
}
```

## Environment Variables

### Firebase Params

Variables definidas con `defineString()` de Firebase Functions:

| Param | Description | Default (dev) |
|-------|-------------|---------------|
| `JWT_SECRET` | JWT signing secret | `dev-jwt-secret-change-in-production` |
| `API_KEY` | Global API key | `dev-api-key-change-in-production` |
| `REDIS_URL` | Redis connection URL | `` (empty = disabled) |
| `CORS_ORIGIN` | Allowed CORS origin | `http://localhost:4200` |
| `JWT_EXPIRES_IN` | Token expiration | `24h` |

### Production Configuration

Secrets configurados via `.env.todolistsamuelescobar` en el directorio `functions/`:

```
JWT_SECRET=<production-secret>
API_KEY=<production-key>
REDIS_URL=redis://...:6379
CORS_ORIGIN=https://todolistsamuelescobar.web.app
```

Este archivo NO se commitea. Está en `.gitignore`.

## Deploy Commands

### Functions Only

```bash
cd functions && npm run build
cd .. && firebase deploy --only functions
```

### Full Deploy (Hosting + Functions + Firestore)

```bash
firebase deploy
```

### Firestore Rules + Indexes

```bash
firebase deploy --only firestore
```

### Predeploy Hooks

`firebase.json` configura predeploy automático:

```json
{
  "functions": [{
    "predeploy": [
      "npm --prefix \"$RESOURCE_DIR\" run lint",
      "npm --prefix \"$RESOURCE_DIR\" run build"
    ]
  }]
}
```

Lint + build se ejecutan automáticamente antes de deploy.

## CI/CD

GitHub Actions workflow en `.github/workflows/ci.yml`:

```yaml
name: Backend CI
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  build-and-test:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: functions
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
          cache-dependency-path: functions/package-lock.json
      - run: npm ci
      - run: npm run lint
      - run: npm run build
      - run: npm test
```

Pipeline: install → lint → build → test. No deploy automático (por diseño).

## Local Development (Emulators)

```bash
cd functions
npm run serve    # Build + Firebase emulators (Functions + Firestore)
```

Firebase emulators disponibles:
- Functions: `localhost:5001`
- Firestore: `localhost:8080`
- Emulator UI: `localhost:4000`

Redis no tiene emulador Firebase — se usa instancia real o se desactiva (empty `REDIS_URL`).

## Production URLs

| Service | URL |
|---------|-----|
| API (via Hosting rewrite) | `https://todolistsamuelescobar.web.app/api` |
| API (direct function) | `https://us-central1-todolistsamuelescobar.cloudfunctions.net/api` |
| Frontend | `https://todolistsamuelescobar.web.app` |

## Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `express` | ^5.2.1 | HTTP framework |
| `firebase-admin` | ^13.6.0 | Firestore access |
| `firebase-functions` | ^7.0.0 | Cloud Function definition |
| `ioredis` | ^5.10.1 | Redis client |
| `jsonwebtoken` | ^9.0.3 | JWT sign/verify |
| `uuid` | ^13.0.0 | Trace ID generation |
| `zod` | ^4.3.6 | Input validation |
| `cors` | ^2.8.6 | CORS middleware |
| `jest` | ^30.3.0 | Testing |
| `ts-jest` | ^29.4.9 | TypeScript test compilation |
| `typescript` | ^6.0.0 | Language |
