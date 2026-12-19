const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = (u) => btoa(String.fromCharCode(...new Uint8Array(u)));
const ub64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function key(pw, salt, iter) {
  const m = await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: iter, hash: "SHA-256" }, m, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
export async function encrypt(text, pw) {
  const s = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), i = 250000;
  const c = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await key(pw, s, i), enc.encode(text));
  return { s: b64(s), v: b64(iv), i, c: b64(c) };
}
export async function decrypt(o, pw) {
  const p = await crypto.subtle.decrypt({ name: "AES-GCM", iv: ub64(o.v) }, await key(pw, ub64(o.s), o.i), ub64(o.c));
  return dec.decode(p);
}
