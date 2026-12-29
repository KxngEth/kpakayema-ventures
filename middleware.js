import { NextResponse } from "next/server";

const COOKIE_NAME = "kv_admin_session";

function readCookie(request, name) {
  const raw = request.headers.get("cookie") || "";
  const entry = raw.split(";").map(v => v.trim()).find(v => v.startsWith(name + "="));
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : "";
}

async function validSession(value) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || !value) return false;
  const [expiryText, signature, extra] = value.split(".");
  if (!expiryText || !signature || extra) return false;
  const expiry = Number(expiryText);
  if (!Number.isSafeInteger(expiry) || expiry <= Date.now()) return false;
  try {
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );
    const supplied = Uint8Array.from(atob(signature.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
    return await crypto.subtle.verify("HMAC", key, supplied, new TextEncoder().encode(expiryText));
  } catch {
    return false;
  }
}

export async function middleware(request) {
  const path = request.nextUrl.pathname;
  if (path === "/admin/login" || path === "/admin/login/") return NextResponse.next();
  const session = readCookie(request, COOKIE_NAME);
  if (!(await validSession(session))) {
    return new Response("Not Found", { status: 404, headers: { "Cache-Control": "no-store" } });
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
