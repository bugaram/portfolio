import { getLyricsData, handle, sendJson } from "../lib/api-core.mjs";

export default function handler(req, res) {
 return handle(req, res, async () => {
 const data = await getLyricsData(req.query ?? {});
 sendJson(res, 200, data ?? { synced: false, provider: null, lines: [] });
 });
}
