import { cached, getGithubRepo, handle, sendJson } from "../../../../lib/api-core.mjs";

export default function handler(req, res) {
 return handle(req, res, async () => {
 const owner = String(req.query?.owner ?? "");
 const repo = String(req.query?.repo ?? "");
 if (!owner || !repo) return sendJson(res, 400, { error: "owner/repo required" });
 const data = await cached(`gh-repo:${owner}/${repo}`, 300000, () => getGithubRepo(owner, repo));
 sendJson(res, 200, data);
 });
}
