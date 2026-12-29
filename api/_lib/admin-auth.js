import { createHmac, timingSafeEqual } from "node:crypto";

export const COOKIE_NAME = "kv_admin_session";
const SESSION_MS = 8 * 60 * 60 * 1000;

export function safeEqual(a, b) {
  const left = Buffer.from(String(a || ""));
  const right = Buffer.from(String(b || ""));
  return left.length === right.length && timingSafeEqual(left, right);
}

export function signSession(expiry) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET must contain at least 32 characters.");
  const signature = createHmac("sha256", secret).update(String(expiry)).digest("base64url");
  return String(expiry) + "." + signature;
}

export function hasValidSession(req) {
  const cookie = (req.headers.cookie || "").split(";").map(v => v.trim()).find(v => v.startsWith(COOKIE_NAME + "="));
  if (!cookie) return false;
  const value = decodeURIComponent(cookie.slice(COOKIE_NAME.length + 1));
  const [expiryText, signature, extra] = value.split(".");
  const expiry = Number(expiryText);
  if (!expiryText || !signature || extra || !Number.isSafeInteger(expiry) || expiry <= Date.now()) return false;
  try {
    const expected = createHmac("sha256", process.env.SESSION_SECRET || "").update(expiryText).digest("base64url");
    return safeEqual(signature, expected);
  } catch {
    return false;
  }
}

export function sessionCookie() {
  const expiry = Date.now() + SESSION_MS;
  return COOKIE_NAME + "=" + signSession(expiry) + "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=" + Math.floor(SESSION_MS / 1000);
}

export function clearSessionCookie() {
  return COOKIE_NAME + "=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0";
}

export function requireAdmin(req, res) {
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32 || !hasValidSession(req)) {
    res.status(404).json({ error: "Not found" });
    return false;
  }
  return true;
}

export function githubConfig() {
  const { GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO } = process.env;
  if (!GITHUB_TOKEN || !GITHUB_OWNER || !GITHUB_REPO) throw new Error("GitHub storage environment variables are not configured.");
  return { token: GITHUB_TOKEN, owner: GITHUB_OWNER, repo: GITHUB_REPO, branch: process.env.GITHUB_BRANCH || "main" };
}

export async function readArticles() {
  const cfg = githubConfig();
  const url = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/news-data.json?ref=${encodeURIComponent(cfg.branch)}`;
  const response = await fetch(url, { headers: { Authorization: "Bearer " + cfg.token, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" }, cache: "no-store" });
  if (response.status === 404) return { articles: [], sha: null, cfg };
  if (!response.ok) throw new Error("Could not read the news store from GitHub.");
  const file = await response.json();
  const decoded = Buffer.from(file.content.replace(/\n/g, ""), "base64").toString("utf8");
  return { articles: JSON.parse(decoded || "[]"), sha: file.sha, cfg };
}

export async function writeArticles(articles, sha, cfg) {
  const url = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/news-data.json`;
  const body = {
    message: "Update website news and events",
    branch: cfg.branch,
    content: Buffer.from(JSON.stringify(articles, null, 2), "utf8").toString("base64"),
    ...(sha ? { sha } : {})
  };
  const response = await fetch(url, {
    method: "PUT",
    headers: { Authorization: "Bearer " + cfg.token, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  if (!response.ok) throw new Error("GitHub could not save the news update.");
  return response.json();
}
