import { cached, getState, handle, sendJson } from "../lib/api-core.mjs";

export default function handler(req, res) {
 return handle(req, res, async () => {
 sendJson(res, 200, await cached("state", 3000, getState));
 });
}
