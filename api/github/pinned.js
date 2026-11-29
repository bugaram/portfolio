import { cached, getGithubPinned, GITHUB_USER, handle, sendJson } from "../../lib/api-core.mjs";

export default function handler(req, res) {
 return handle(req, res, async () => {
 const data = await cached(`gh-pinned:${GITHUB_USER}`, 300000, getGithubPinned).catch(() => []);
 sendJson(res, 200, data);
 });
}
