# Notion → Widget API (Vercel)
This tiny API reads a Notion database and returns `posts.json` for your Instagram-style Notion widget.

## 1) Create your Notion database
Create a database with these properties (property types in parentheses):
- **Image** (URL) — public direct image URL (recommended: images hosted on your site or a CDN)
- **Link** (URL) — where the tile should click to
- **Order** (Number) — ascending order in the grid
- **Published** (Checkbox) — only include rows that are checked

Optional: you can add text (caption) or alt text fields if you extend the API.

## 2) Create a Notion integration
- Go to https://www.notion.so/my-integrations
- Create an internal integration, copy the **Secret** token
- Share your database with this integration (top right ••• → Add connections)

## 3) Deploy to Vercel
- Install the Vercel CLI (`npm i -g vercel`) or use the Vercel dashboard
- Create a new project from this folder
- Set environment variables in your Vercel project:
  - `NOTION_TOKEN` = your integration secret
  - `NOTION_DATABASE_ID` = the ID of your database (from the URL)
  - Optional:
    - `USERNAME` = simplyclad.co
    - `PROFILE_URL` = https://www.instagram.com/simplyclad.co/
    - `AVATAR_URL` = https://your-avatar-url.jpg
- Deploy

After deploy you will have an endpoint like:
```
https://YOUR-PROJECT.vercel.app/api/posts
```

## 4) Point the widget to your API
In your widget HTML set:
```js
const REMOTE_JSON_URL = "https://YOUR-PROJECT.vercel.app/api/posts";
```
Then embed the widget URL in Notion. Click the small refresh icon to fetch updated data.

## Testing locally
```bash
npm install
vercel dev
```

## Notes
- For **Image** values, prefer stable, public URLs. Notion-hosted file URLs can expire.
- If you must use Notion file uploads, extend the API to fetch `files` type and proxy images.
