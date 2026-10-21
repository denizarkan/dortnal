import { readFile, writeFile, rename } from "node:fs/promises";
import path from "node:path";

const directory = path.resolve(".local");
const file = path.join(directory, "events.json");
try {
  const store = JSON.parse(await readFile(file, "utf8"));
  delete store.owner;
  delete store.failedAttempts;
  const temporary = path.join(directory, "reset-login.tmp");
  await writeFile(temporary, JSON.stringify(store, null, 2), { mode: 0o600 });
  await rename(temporary, file);
  console.log("Local login reset. Events and posters are unchanged. Start the site and open /admin to set a new password.");
} catch (error) {
  if (error.code === "ENOENT") console.log("No local login exists yet. Start the site and open /admin.");
  else throw error;
}
