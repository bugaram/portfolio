import { cached, getGithubRepos, GITHUB_USER, handle, sendJson } from "../../lib/api-core.mjs";

export default function handler(req, res) {
 return handle(req, res, async () => {
 const data = await cached(`gh-repos:${GITHUB_USER}`, 300000, getGithubRepos).catch(() => []);
 sendJson(res, 200, data);
 });
}
