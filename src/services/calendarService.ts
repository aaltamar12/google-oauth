import { google } from "googleapis";
import { createOAuth2Client } from "./googleAuth";

export async function listUpcomingEvents(accessToken: string, maxResults = 10) {
  const client = createOAuth2Client();
  client.setCredentials({ access_token: accessToken });
  const calendar = google.calendar({ version: "v3", auth: client });
  const res = await calendar.events.list({
    calendarId: "primary",
    timeMin: new Date().toISOString(),
    maxResults,
    singleEvents: true,
    orderBy: "startTime",
  });
  return res.data.items ?? [];
}
