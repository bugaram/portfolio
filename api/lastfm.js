import { getLastfmData, handle, sendJson } from "../lib/api-core.mjs";

export default function handler(req, res) {
 return handle(req, res, async () => sendJson(res, 200, await getLastfmData()));
}
