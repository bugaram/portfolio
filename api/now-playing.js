import { getState, handle, sendJson } from "../lib/api-core.mjs";

export default function handler(req, res) {
 return handle(req, res, async () => {
 const state = await getState();
 sendJson(res, 200, { nowPlaying: state.nowPlaying, lyrics: state.lyrics });
 });
}
