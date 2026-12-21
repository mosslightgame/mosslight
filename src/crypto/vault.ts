export interface EncryptedBackup {
  app: "mosslight";
  version: 1;
  saltB64: string;
  ivB64: string;
  ciphertextB64: string;
}

const enc = new TextEncoder();
const dec = new TextDecoder();

function toB64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromB64(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function deriveKey(forestSeal: string, salt: Uint8Array): Promise<CryptoKey> {
  const saltBuffer = salt.buffer.slice(salt.byteOffset, salt.byteOffset + salt.byteLength) as ArrayBuffer;
  const baseKey = await crypto.subtle.importKey(
    "raw",
    enc.encode(forestSeal),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: saltBuffer, iterations: 250_000, hash: "SHA-256" },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export async function encryptPayload(payload: unknown, forestSeal: string): Promise<EncryptedBackup> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ivBuffer = iv.buffer.slice(iv.byteOffset, iv.byteOffset + iv.byteLength) as ArrayBuffer;
  const key = await deriveKey(forestSeal, salt);
  const cipherBuf = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: ivBuffer },
    key,
    enc.encode(JSON.stringify(payload))
  );
  return {
    app: "mosslight",
    version: 1,
    saltB64: toB64(salt),
    ivB64: toB64(iv),
    ciphertextB64: toB64(new Uint8Array(cipherBuf)),
  };
}

export async function decryptPayload<T>(backup: EncryptedBackup, forestSeal: string): Promise<T> {
  if (backup.app !== "mosslight" || backup.version !== 1) {
    throw new Error("Invalid Mosslight backup format.");
  }
  const salt = fromB64(backup.saltB64);
  const iv = fromB64(backup.ivB64);
  const ivBuffer = iv.buffer.slice(iv.byteOffset, iv.byteOffset + iv.byteLength) as ArrayBuffer;
  const cipherBytes = fromB64(backup.ciphertextB64);
  const cipherBuffer = cipherBytes.buffer.slice(
    cipherBytes.byteOffset,
    cipherBytes.byteOffset + cipherBytes.byteLength
  ) as ArrayBuffer;
  const key = await deriveKey(forestSeal, salt);
  const plainBuf = await crypto.subtle.decrypt({ name: "AES-GCM", iv: ivBuffer }, key, cipherBuffer);
  return JSON.parse(dec.decode(plainBuf)) as T;
}
