import { randomUUID } from "node:crypto";
import { readArticles, writeArticles, requireAdmin, isSameOrigin } from "../_lib/admin-auth.js";

function clean(value, max) { return String(value || "").trim().slice(0, max); }
function slugify(value) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 90);
}
function validArticle(input) {
  const title = clean(input.title, 150);
  const category = clean(input.category, 40);
  const summary = clean(input.summary, 360);
  const content = clean(input.content, 20000);
  const imageUrl = clean(input.imageUrl, 1000);
  if (!title || !category || !summary || !content) throw new Error("Title, category, summary and article text are required.");
  if (imageUrl && !/^https:\/\//i.test(imageUrl)) throw new Error("The image URL must start with https://");
  const status = input.status === "published" ? "published" : "draft";
  return { title, category, summary, content, imageUrl, status };
}

export default async function handler(req, res) {
  if (!requireAdmin(req, res)) return;
  if (["POST", "PUT", "DELETE"].includes(req.method) && !isSameOrigin(req)) return res.status(403).json({ error: "Request rejected." });
  res.setHeader("Cache-Control", "no-store");
  try {
    const store = await readArticles();
    if (req.method === "GET") return res.status(200).json({ articles: store.articles });
    if (req.method === "POST") {
      const fields = validArticle(req.body || {});
      const now = new Date().toISOString();
      const article = { id: randomUUID(), slug: slugify(fields.title) + "-" + Date.now().toString(36), ...fields, createdAt: now, updatedAt: now, publishedAt: fields.status === "published" ? now : null };
      const articles = [article, ...store.articles];
      await writeArticles(articles);
      return res.status(201).json({ article });
    }
    if (req.method === "PUT") {
      const id = clean(req.body?.id, 80);
      const index = store.articles.findIndex(item => item.id === id);
      if (index < 0) return res.status(404).json({ error: "Article not found." });
      const fields = validArticle(req.body || {});
      const old = store.articles[index];
      const now = new Date().toISOString();
      const article = { ...old, ...fields, updatedAt: now, publishedAt: fields.status === "published" ? (old.publishedAt || now) : null };
      const articles = [...store.articles]; articles[index] = article;
      await writeArticles(articles, store.sha, store.cfg);
      return res.status(200).json({ article });
    }
    if (req.method === "DELETE") {
      const id = clean(req.body?.id, 80);
      const articles = store.articles.filter(item => item.id !== id);
      if (articles.length === store.articles.length) return res.status(404).json({ error: "Article not found." });
      await writeArticles(articles, store.sha, store.cfg);
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: "Method not allowed" });
  } catch (error) {
    return res.status(500).json({ error: error.message || "The request could not be completed." });
  }
}
