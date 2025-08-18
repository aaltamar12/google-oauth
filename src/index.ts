import express from "express";
import session from "express-session";
import crypto from "crypto";
import { getAuthUrl, exchangeCode, getUserInfo } from "./services/googleAuth";

const app = express();
app.use(session({ secret: process.env.SESSION_SECRET!, resave: false, saveUninitialized: false }));

app.get("/auth/google", (req, res) => {
  const state = crypto.randomBytes(16).toString("hex");
  (req.session as Record<string, unknown>).oauthState = state;
  res.redirect(getAuthUrl(state));
});

app.get("/auth/google/callback", async (req, res) => {
  const { code, state } = req.query as { code: string; state: string };
  if (state !== (req.session as Record<string, unknown>).oauthState) { res.status(400).json({ error: "State mismatch" }); return; }
  const tokens = await exchangeCode(code);
  const user = await getUserInfo(tokens.idToken);
  (req.session as Record<string, unknown>).user = user;
  res.redirect("/dashboard");
});

app.get("/dashboard", (req, res) => {
  const user = (req.session as Record<string, unknown>).user;
  if (!user) { res.redirect("/auth/google"); return; }
  res.json({ user });
});

app.listen(3000, () => console.log("OAuth2 app on :3000"));
