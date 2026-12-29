import { readArticles } from "./_lib/admin-auth.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  try {
    const store = await readArticles();
    const articles = store.articles.filter(item => item.status === "published").sort((a, b) => String(b.publishedAt || b.updatedAt).localeCompare(String(a.publishedAt || a.updatedAt)));
    res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
    return res.status(200).json({ articles });
  } catch {
    return res.status(200).json({ articles: [] });
  }
}
