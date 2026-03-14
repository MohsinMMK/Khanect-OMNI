# Omni Temporary Hostinger Design

## Problem

`omni.khanect.com` needs to be usable now, but the long-term hosting target for the full stack is still DigitalOcean. The current repository is a monorepo with a Next.js web app in `apps/web`, Expo mobile apps, and a Go Encore backend in `services/backend`. That means the temporary architecture must preserve the final public URL for the web app without forcing the Encore backend into an unsuitable shared-hosting deployment model.

## Options Considered

### Option 1: Temporary frontend-only deployment on Hostinger

Serve the Next.js web app at `omni.khanect.com` from Hostinger for now, and keep the backend on a separate host once one is available.

- Pros:
  - Keeps the final public web URL from day one.
  - Avoids coupling the web hostname to Vercel or a future DigitalOcean migration.
  - Keeps the Encore backend on a platform that better matches its runtime requirements.
- Cons:
  - The web app is only fully functional once a live backend URL exists.
  - Some features may need graceful degradation if the backend is not yet public.

### Option 2: Temporary full-stack deployment on Hostinger

Attempt to serve the Next.js app and Go Encore backend from Hostinger during the interim period.

- Pros:
  - Single provider temporarily.
- Cons:
  - High operational risk.
  - Shared-hosting style deployment is a poor fit for Encore.
  - Increases migration work later because both frontend and backend would need to be moved.

### Option 3: Wait and deploy both frontend and backend on DigitalOcean later

Hold the public launch until DigitalOcean is ready and deploy both services in the final target environment.

- Pros:
  - Cleanest long-term hosting topology.
- Cons:
  - Blocks immediate use of `omni.khanect.com`.

## Decision

Choose Option 1.

The temporary architecture will use Hostinger only for the public web entrypoint at `omni.khanect.com`. The backend will remain separate and should eventually be exposed under a stable API hostname such as `api.khanect.com`. This minimizes migration risk and keeps the final user-facing web URL stable.

## Architecture

### Public endpoints

- `omni.khanect.com`: Next.js web frontend
- `api.khanect.com`: backend API when available

### Runtime contract

The web app already relies on environment variables defined in `apps/web/.env.example`, including:

- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

For the temporary deployment:

- `NEXT_PUBLIC_SITE_URL=https://omni.khanect.com`
- `NEXT_PUBLIC_API_URL` must point to the first reachable backend endpoint that will serve the web app

If the backend is not yet publicly reachable, the web deployment should be treated as a partial application shell rather than a complete product release.

## Data Flow

1. Users browse to `https://omni.khanect.com`.
2. Hostinger serves the Next.js application.
3. The web app uses `NEXT_PUBLIC_API_URL` to call the live backend endpoint.
4. Once DigitalOcean is ready, the DNS for the backend hostname and later the frontend hostname can be updated without changing the public app URL.

## Error Handling

- Do not publish `omni.khanect.com` as a fully ready production app unless the backend URL is reachable and the required web runtime environment variables are configured.
- If the backend is unavailable, user-facing pages should fail predictably and avoid misleading “healthy” signals.
- SSL must be valid for `omni.khanect.com` before public use.

## Testing And Verification

Before public use:

- verify DNS resolution for `omni.khanect.com`
- verify Hostinger serves the web app on HTTPS
- verify required web runtime environment variables are present
- verify the configured backend URL is reachable from the browser
- verify at least one critical browser flow loads successfully with the production hostname

## Migration Path To DigitalOcean

The temporary architecture is intentionally shaped so that migration later is mostly routing and environment work:

1. Stand up the backend on DigitalOcean and bind the API hostname.
2. Update `NEXT_PUBLIC_API_URL` for the deployed web app if needed.
3. When the frontend is ready to move, repoint `omni.khanect.com` from Hostinger to the DigitalOcean target.
4. Reissue or verify TLS for the moved endpoint.

This keeps the user-facing hostname stable while changing infrastructure behind it.
