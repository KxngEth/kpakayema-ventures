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

const NEWS_BLOB_PATH = "site-data/news.json";

export async function readArticles() {
  const { get } = await import("@vercel/blob");
  const file = await get(NEWS_BLOB_PATH, { access: "private" });
  if (!file) return { articles: [] };
  const raw = await new Response(file.stream).text();
  return { articles: JSON.parse(raw || "[]") };
}

export async function writeArticles(articles) {
  const { put } = await import("@vercel/blob");
  await put(NEWS_BLOB_PATH, JSON.stringify(articles, null, 2), {
    access: "private",
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 60
  });
}

export function isSameOrigin(req) {
  const origin = req.headers.origin;
  const host = req.headers.host;
  if (!origin || !host) return false;
  try { return new URL(origin).host.toLowerCase() === String(host).toLowerCase(); }
  catch { return false; }
}
