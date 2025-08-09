// api/posts.js
// Vercel Serverless Function that reads a Notion database and outputs posts.json for the widget.
// Env vars required:
// - NOTION_TOKEN: a Notion internal integration token
// - NOTION_DATABASE_ID: the database ID that stores your posts
//
// Optional env vars:
// - USERNAME: widget username text (default: "simplyclad.co")
// - PROFILE_URL: IG profile link (default: "https://www.instagram.com/simplyclad.co/")
// - AVATAR_URL: profile picture URL (default: empty)
//
// Database properties expected (customize names below if needed):
// - "Image" (URL) : image URL for the grid tile
// - "Link" (URL) : click-through destination
// - "Order" (Number) : smaller numbers appear first
// - "Published" (Checkbox) : only true rows are included

import { Client } from "@notionhq/client";

export default async function handler(req, res) {
  const token = process.env.NOTION_TOKEN;
  const databaseId = process.env.NOTION_DATABASE_ID;
  if (!token || !databaseId) {
    res.status(500).json({ error: "Missing NOTION_TOKEN or NOTION_DATABASE_ID" });
    return;
  }

  const notion = new Client({ auth: token });

  // Simple CORS for embedding
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  try {
    const query = await notion.databases.query({
      database_id: databaseId,
      filter: {
        property: "Published",
        checkbox: { equals: true }
      },
      sorts: [
        { property: "Order", direction: "ascending" }
      ]
    });

    const posts = query.results.map(page => {
      const props = page.properties;
      const image = props["Image"]?.url || "";
      const link = props["Link"]?.url || "";
      return { image, link };
    }).filter(p => p.image);

    const body = {
      username: process.env.USERNAME || "simplyclad.co",
      profileUrl: process.env.PROFILE_URL || "https://www.instagram.com/simplyclad.co/",
      avatar: process.env.AVATAR_URL || "",
      posts
    };

    // Cache for 300s to be friendly
    res.setHeader("Cache-Control", "public, max-age=60, s-maxage=300");
    res.status(200).json(body);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to query Notion", details: err?.message });
  }
}
