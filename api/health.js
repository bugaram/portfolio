import { handle, sendJson } from "../lib/api-core.mjs";

export default function handler(req, res) {
 return handle(req, res, () => sendJson(res, 200, { ok: true, service: "portfolio-lite-api" }));
}
