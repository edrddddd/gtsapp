import * as Crypto from "expo-crypto";
// Hermes necesita aleatoriedad criptográfica y SHA-256 para PKCE.
const runtime = globalThis as unknown as {
  crypto?: { getRandomValues?: unknown; subtle?: unknown };
};
runtime.crypto ??= {};
runtime.crypto.getRandomValues ??= Crypto.getRandomValues;
runtime.crypto.subtle ??= {
  digest(algorithm: string, bytes: Uint8Array<ArrayBuffer>) {
    if (algorithm !== "SHA-256") throw Error("Algoritmo no disponible");
    return Crypto.digest(Crypto.CryptoDigestAlgorithm.SHA256, bytes);
  },
};
