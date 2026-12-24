// Report-download entries. Encrypted here with a public key; only the owner's private key can read them.
const ENDPOINT = 'https://script.google.com/macros/s/AKfycbw9kTi0Q9jddxon1_JlKtx4DyoiJUDFs40fGyl26uwQhwUe4-hUZfNAW5aSNSSz8ZKoRQ/exec';
const PUBLIC_KEY = 'MIIBojANBgkqhkiG9w0BAQEFAAOCAY8AMIIBigKCAYEAhiM+LsDqGRpbb1Dak56Z1E7xa1p5lDNo4lf0XD3Mk6zJf8cyyqAaKc+bSGKVqgCwYnahI89hMwVih6bVR29bXrPOA8XYLLCrjGKqICZNjYbMF/HaHSSDW8NoK0f6qIUGD6mioe3vC6n9lztjLBJ7QS155VhDOOTt+Lwq2lkwrH+cK+pBQrSx56WHuvwcsWw+2HPzTzgbJNwGi/V2pxQEpNj/nMo29K05G59ziuSUK9PGl5aEZopw+fXOOhFslllCrnh2hRQxKGvw68mteBMYI1uhiUjWc/2XhE81cw3GdWcyzjknWLLm75tx1zCmmJj3Zg/q212VVO932yDAS3lgeCOu39z5gz7H8ky/Osz/umwSGIZwg7MlCUV8KdbsHaB7+NcX8p6vVLiRBOJUMYjcCaG74YGGo7QkeWHf+W5qyf+16W7O7/u1uqnj5nEYp3ZLwVqqakXJ3BAXM+ogE800pc6PKm+Hkln6j6qhpL86epIvT+ofpHLQ4/WBmYYQ7OCFAgMBAAE=';

const b64 = (bytes: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(bytes)));

export async function encryptLead(email: string, role: string, publicKey = PUBLIC_KEY): Promise<string> {
  const rsa = await crypto.subtle.importKey('spki', Uint8Array.from(atob(publicKey), (c) => c.charCodeAt(0)), { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['encrypt']);
  const aes = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const body = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aes, new TextEncoder().encode(JSON.stringify({ email, role })));
  const wrapped = await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, rsa, await crypto.subtle.exportKey('raw', aes));
  return ['v1', b64(wrapped), b64(iv), b64(body)].join('.');
}

/** True only when the script confirms it stored the entry. A text/plain body needs no CORS preflight. */
export async function saveLead(email: string, role: string): Promise<boolean> {
  try {
    const body = await encryptLead(email, role);
    const response = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body, signal: AbortSignal.timeout(20000) });
    return (await response.json()).ok === true;
  } catch {
    return false;
  }
}
