import { cached, getGithubProfile, GITHUB_USER, handle, sendJson } from "../../lib/api-core.mjs";

export default function handler(req, res) {
 return handle(req, res, async () => {
 const fallback = {
 login: GITHUB_USER,
 name: GITHUB_USER,
 avatarUrl: `https://github.com/${GITHUB_USER}.png?size=240`,
 htmlUrl: `https://github.com/${GITHUB_USER}`,
 };
 const data = await cached(`gh-profile:${GITHUB_USER}`, 300000, getGithubProfile).catch(() => fallback);
 sendJson(res, 200, data);
 });
}
