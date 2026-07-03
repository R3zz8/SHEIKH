# Render Production Deployment Checklist

## Build Settings
- **Build Command**: `pnpm install && pnpm build`
  - Note: `pnpm build` already includes `prisma generate`.
- **Node Version**: `>=20.0.0` (Recommended)
- **Environment Variables Required**:
  - `DATABASE_URL`: Neon pooled connection string (Transaction mode)
  - `DIRECT_URL`: Neon unpooled connection string (Session mode, for migrations)
  - `JWT_SECRETS`: Comma-separated list of secrets for key rotation.
  - `NEXTAUTH_SECRET`: Secret for session encryption.
  - `NEXT_PUBLIC_APP_URL`: Production URL (e.g., `https://your-app.onrender.com`)

## Runtime Settings
- **Start Command**: `node .next/standalone/server.js`
- **Health Check Path**: `/api/health`
- **Auto-Deploy**: Enabled

## Database Verification
- Run `pnpm prisma migrate deploy` as a pre-deploy command if supported, or ensure it runs during the build/release phase.
- Verify that the `User` table contains the forensic repair fields: `lockedBalance`, `Decimal` types for balances, and `WITHDRAWAL` in `LedgerType` enum.
