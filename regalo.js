// El contenido del regalo está cifrado en regalo.json. La llave viaja solo en el QR, en el hash (#k=...), así que
// ni el repositorio ni el servidor la ven.
const fromBase64Url = text => Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));

export async function openGift() {
  const match = location.hash.match(/^#k=([A-Za-z0-9_-]{22})$/);
  if (!match) return null;
  try {
    const sealed = await (await fetch("regalo.json", { cache: "no-store" })).json();
    const key = await crypto.subtle.importKey("raw", fromBase64Url(match[1]), "AES-GCM", false, ["decrypt"]);
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromBase64Url(sealed.iv) }, key, fromBase64Url(sealed.data));
    return JSON.parse(new TextDecoder().decode(plain));
  } catch (error) {
    console.error("No se pudo abrir el regalo", error);
    return null;
  }
}
