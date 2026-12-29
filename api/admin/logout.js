import { clearSessionCookie, requireAdmin, isSameOrigin } from "../_lib/admin-auth.js";

export default function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!isSameOrigin(req)) return res.status(403).json({ error: "Request rejected." });
  if (!requireAdmin(req, res)) return;
  res.setHeader("Set-Cookie", clearSessionCookie());
  res.setHeader("Cache-Control", "no-store");
  return res.status(200).json({ ok: true });
}
