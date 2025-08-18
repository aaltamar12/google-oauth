import { OAuth2Client } from "google-auth-library";

const SCOPES = ["openid", "email", "profile", "https://www.googleapis.com/auth/calendar.readonly"];

export function createOAuth2Client(): OAuth2Client {
  return new OAuth2Client(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET, process.env.GOOGLE_REDIRECT_URI);
}

export function getAuthUrl(state: string): string {
  return createOAuth2Client().generateAuthUrl({ access_type: "offline", prompt: "consent", scope: SCOPES, state });
}

export async function exchangeCode(code: string) {
  const { tokens } = await createOAuth2Client().getToken(code);
  return { accessToken: tokens.access_token!, refreshToken: tokens.refresh_token!, idToken: tokens.id_token! };
}

export async function getUserInfo(idToken: string) {
  const ticket = await createOAuth2Client().verifyIdToken({ idToken, audience: process.env.GOOGLE_CLIENT_ID! });
  const p = ticket.getPayload()!;
  return { id: p.sub, email: p.email!, name: p.name!, picture: p.picture! };
}
