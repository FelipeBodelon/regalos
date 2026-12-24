// Uso: node tools/sellar.mjs <llaves.json> <estrella|campana> <regalo.json en claro>
// llaves.json y el regalo en claro nunca van en este repositorio.
import { readFileSync, writeFileSync } from "node:fs";
import { webcrypto as crypto } from "node:crypto";

const [keysPath, slug, giftPath] = process.argv.slice(2);
const rawKey = Buffer.from(JSON.parse(readFileSync(keysPath, "utf8"))[slug], "base64url");
const key = await crypto.subtle.importKey("raw", rawKey, "AES-GCM", false, ["encrypt"]);
const iv = crypto.getRandomValues(new Uint8Array(12));
const plain = Buffer.from(JSON.stringify(JSON.parse(readFileSync(giftPath, "utf8"))));
const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plain);
const encode = bytes => Buffer.from(bytes).toString("base64url");
writeFileSync(new URL(`../${slug}/regalo.json`, import.meta.url), JSON.stringify({ iv: encode(iv), data: encode(data) }) + "\n");
