import { OAuth2Client } from "google-auth-library";
import { google } from "googleapis";

export interface GoogleProfile {
  id: string;
  email: string;
  name: string;
  picture: string | null;
}

/**
 * Fetch the authenticated user's profile from Google People API.
 * Called post-sign-in to populate the local user record.
 */
export async function fetchGoogleProfile(
  accessToken: string
): Promise<GoogleProfile> {
  const auth = new OAuth2Client();
  auth.setCredentials({ access_token: accessToken });

  const people = google.people({ version: "v1", auth });
  const { data } = await people.people.get({
    resourceName: "people/me",
    personFields: "names,emailAddresses,photos",
  });

  const email = data.emailAddresses?.[0]?.value;
  const name = data.names?.[0]?.displayName;
  const id = data.resourceName?.replace("people/", "");

  if (!email || !name || !id) {
    throw new Error("Incomplete profile data returned from Google People API");
  }

  return {
    id,
    email,
    name,
    picture: data.photos?.[0]?.url ?? null,
  };
}
