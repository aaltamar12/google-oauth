# google-oauth

Google OAuth2 sign-in for Next.js with session state validation and Google Calendar API access.

## Setup

```bash
npm install
cp .env.example .env.local
```

## Environment Variables

| Variable | Description |
|---|---|
| `GOOGLE_CLIENT_ID` | OAuth2 client ID |
| `GOOGLE_CLIENT_SECRET` | OAuth2 client secret |
| `NEXTAUTH_SECRET` | Secret for NextAuth session signing |
| `NEXTAUTH_URL` | Canonical URL of the app |

## Usage

Wrap your app with `SessionProvider` and use the `signIn("google")` helper.

```ts
import { signIn } from "next-auth/react";

<button onClick={() => signIn("google")}>Sign in with Google</button>
```
