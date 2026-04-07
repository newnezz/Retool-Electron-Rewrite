import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

import type { UpdateResult, UpdateTask } from "./types.js";

async function fetchJson(url: string): Promise<Record<string, string>> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
  return (await res.json()) as Record<string, string>;
}

async function fetchText(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
  return await res.text();
}

function sha256(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

export async function runSupportDataUpdate(payload: {
  tasks: UpdateTask[];
}): Promise<UpdateResult> {
  let checked = 0;
  let downloaded = 0;
  let failed = 0;

  for (const task of payload.tasks) {
    fs.mkdirSync(task.localDir, { recursive: true });
    const hashMap = await fetchJson(`${task.downloadRoot}/hash.json`);

    for (const [fileName, remoteDigest] of Object.entries(hashMap)) {
      checked += 1;
      const localPath = path.join(task.localDir, fileName);
      const localExists = fs.existsSync(localPath);
      let needsDownload = !localExists;

      if (localExists) {
        const localText = fs.readFileSync(localPath, "utf-8").replaceAll("\r\n", "\n");
        const localDigest = sha256(localText);
        needsDownload = localDigest !== remoteDigest;
      }

      if (needsDownload) {
        try {
          const text = await fetchText(`${task.downloadRoot}/${fileName}`);
          fs.mkdirSync(path.dirname(localPath), { recursive: true });
          fs.writeFileSync(localPath, text, "utf-8");
          downloaded += 1;
        } catch {
          failed += 1;
        }
      }
    }
  }

  return { checked, downloaded, failed };
}
