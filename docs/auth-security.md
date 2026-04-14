# Auth & Security

## JWT

### Token Structure

```typescript
interface JwtPayload {
  userId: string;
  email: string;
}
```

### Token Lifecycle

1. User logs in or registers → backend signs JWT with `userId` + `email`
2. Frontend stores JWT in `sessionStorage`
3. Frontend sends `Authorization: Bearer <token>` on authenticated requests
4. Backend validates JWT in `authMiddleware`
5. Token expires after 24h (`JWT_EXPIRES_IN`)

### Implementation

```typescript
// shared/auth/jwt.ts
signToken(payload: JwtPayload): string
  → jwt.sign(payload, jwtSecret, { expiresIn })

verifyToken(token: string): JwtPayload
  → jwt.verify(token, jwtSecret) as JwtPayload
```

### Why No Refresh Tokens

- Challenge scope no lo requiere
- sessionStorage se limpia al cerrar pestaña — ventana de exposición reducida
- Simplifica el flujo significativamente
- Agregar refresh tokens sería mejora futura, no necesaria

## API Key

### Global x-api-key Header

```typescript
// shared/middleware/api-key.middleware.ts
export function apiKeyMiddleware(req, res, next) {
  const apiKey = req.headers["x-api-key"];
  if (!apiKey || apiKey !== getEnvironment().apiKey) {
    throw AppError.unauthorized("Invalid or missing API key");
  }
  next();
}
```

- Se valida en cada request (antes de auth middleware)
- Valor configurado por variable de entorno (`API_KEY`)
- Previene acceso de clients no autorizados
- Complementa (no reemplaza) JWT

### Flow

```
Request headers:
  x-api-key: <api-key>           ← Validado por apiKeyMiddleware (all requests)
  Authorization: Bearer <jwt>     ← Validado por authMiddleware (protected routes)
```

## Middleware de Seguridad

### Security Headers

```typescript
function securityHeadersMiddleware(req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
}
```

Aplicados globalmente además de `app.disable("x-powered-by")`.

### Auth Middleware

```typescript
// shared/middleware/auth.middleware.ts
export function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    throw AppError.unauthorized("Missing or invalid authorization header");
  }

  const token = authHeader.substring(7);
  const payload = verifyToken(token);

  req.userId = payload.userId;
  req.userEmail = payload.email;
  next();
}
```

- Aplicado solo en rutas protegidas (`/tasks/*`, `/categories/*`)
- No aplicado en `/auth/*` ni `/health`
- Sets `req.userId` y `req.userEmail` para uso downstream

### Authenticated Request

```typescript
interface AuthenticatedRequest extends Request {
  userId?: string;
  userEmail?: string;
  traceId: string;
}
```

## Manejo de Secretos

| Secret | Source | Default (dev) |
|--------|--------|---------------|
| `JWT_SECRET` | Firebase params / `.env` | `dev-jwt-secret-change-in-production` |
| `API_KEY` | Firebase params / `.env` | `dev-api-key-change-in-production` |
| `REDIS_URL` | Firebase params / `.env` | `` (empty = disabled) |
| `CORS_ORIGIN` | Firebase params / `.env` | `http://localhost:4200` |

- Secretos definidos via `defineString()` de Firebase Functions params
- En producción: configurados via `firebase functions:secrets:set` o `.env.todolistsamuelescobar`
- Nunca hardcoded en código fuente
- Defaults solo para desarrollo local

## CORS

```typescript
// app/app.ts
app.use(cors({ origin: getEnvironment().corsOrigin }));
```

- En desarrollo: `http://localhost:4200`
- En producción: `https://todolistsamuelescobar.web.app`
- En producción con Hosting rewrite: `/api/**` es mismo origen → CORS no aplica

Firebase Hosting reescribe `/api/**` al Cloud Function, haciendo que frontend y backend estén bajo el mismo dominio. CORS es necesario solo en desarrollo local.

## Security Decisions

| Decision | Rationale |
|----------|-----------|
| JWT en sessionStorage | Se limpia al cerrar pestaña; no requiere CSRF protection |
| API key global | Capa adicional de autenticación para el API |
| No refresh tokens | Fuera del scope del challenge; simplifica implementación |
| Firestore rules deny all | Auth validada en middleware Express, no en rules |
| Security headers | Protección básica contra sniffing, clickjacking, referrer leaks |
| x-powered-by disabled | No exponer stack tecnológico |
| CORS restrictivo | Solo el frontend autorizado puede llamar al API |

## Auth Endpoints

| Endpoint | Auth Required | Purpose |
|----------|--------------|---------|
| `POST /auth/login` | API key only | Authenticate existing user |
| `POST /auth/register` | API key only | Create new account |
| `GET /health` | API key only | Health check |
| `GET /tasks` | API key + JWT | List tasks |
| `POST /tasks` | API key + JWT | Create task |
| `PUT /tasks/:id` | API key + JWT | Update task |
| `PATCH /tasks/:id/toggle` | API key + JWT | Toggle status |
| `DELETE /tasks/:id` | API key + JWT | Delete task |
| `GET /categories` | API key + JWT | List categories |
| `POST /categories` | API key + JWT | Create category |
| `PUT /categories/:id` | API key + JWT | Update category |
| `DELETE /categories/:id` | API key + JWT | Delete category |
