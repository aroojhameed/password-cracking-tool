import { md5, sha256 } from "./crypto";

export type HashAlgorithm = "md5" | "sha256" | "sha1" | "ntlm";

interface HashResult {
  algorithm: HashAlgorithm;
  hash: string;
  candidate: string;
}

// SHA-1 implementation
function sha1(input: string): string {
  function rotate(n: number, b: number) {
    return ((n << b) | (n >>> (32 - b))) >>> 0;
  }

  function str2blks(str: string) {
    const nblk = ((str.length + 8) >> 6) + 1;
    const blks = new Array(nblk * 16).fill(0);
    for (let i = 0; i < str.length; i++) {
      blks[i >> 2] |= str.charCodeAt(i) << ((3 - (i % 4)) * 8);
    }
    blks[str.length >> 2] |= 0x80 << ((3 - ((str.length) % 4)) * 8);
    blks[nblk * 16 - 1] = str.length * 8;
    return blks;
  }

  const x = str2blks(input);
  let [a, b, c, d, e] = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0];

  for (let i = 0; i < x.length; i += 16) {
    const [aa, bb, cc, dd, ee] = [a, b, c, d, e];
    for (let j = 0; j < 80; j++) {
      let f, k;
      if (j < 20) {
        f = (b & c) | (~b & d);
        k = 0x5a827999;
      } else if (j < 40) {
        f = b ^ c ^ d;
        k = 0x6ed9eba1;
      } else if (j < 60) {
        f = (b & c) | (b & d) | (c & d);
        k = 0x8f1bbcdc;
      } else {
        f = b ^ c ^ d;
        k = 0xca62c1d6;
      }
      const w = j < 16 ? x[i + j] : rotate(
        (x[i + j - 3] ^ x[i + j - 8] ^ x[i + j - 14] ^ x[i + j - 16]) >>> 0, 1
      );
      const t = (rotate(a, 5) + f + e + k + w) >>> 0;
      e = d;
      d = c;
      c = rotate(b, 30);
      b = a;
      a = t;
    }
    a = (a + aa) >>> 0;
    b = (b + bb) >>> 0;
    c = (c + cc) >>> 0;
    d = (d + dd) >>> 0;
    e = (e + ee) >>> 0;
  }

  return [a, b, c, d, e].map(n => ((n >>> 0).toString(16)).padStart(8, '0')).join('');
}

// NTLM hash (MD4-based, used in Windows)
function ntlm(input: string): string {
  // Simplified: Real NTLM uses MD4, but we'll use a similar approach
  // For educational purposes, we compute a hash-like value
  let text = input.split('').map(c => c.charCodeAt(0).toString(16).padStart(2, '0')).join('');
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16).padStart(32, '0');
}

export async function generateHash(password: string, algorithm: HashAlgorithm): Promise<string> {
  switch (algorithm) {
    case "md5":
      return md5(password);
    case "sha1":
      return sha1(password);
    case "sha256":
      return await sha256(password);
    case "ntlm":
      return ntlm(password);
    default:
      return md5(password);
  }
}

export async function generateHashWithSalt(password: string, algorithm: HashAlgorithm, salt: string = ""): Promise<string> {
  const combined = password + salt;
  return generateHash(combined, algorithm);
}

export async function verifyPassword(password: string, hash: string, algorithm: HashAlgorithm, salt: string = ""): Promise<boolean> {
  const generated = await generateHash(password + salt, algorithm);
  return generated === hash;
}

export async function attackWithWordlist(
  targetHash: string,
  wordlist: string[],
  algorithm: HashAlgorithm,
  onProgress?: (current: number, total: number, candidate: string) => void,
  onFound?: (password: string) => void,
  signal?: AbortSignal
): Promise<string | null> {
  for (let i = 0; i < wordlist.length; i++) {
    if (signal?.aborted) break;

    const word = wordlist[i].trim();
    if (!word) continue;

    onProgress?.(i, wordlist.length, word);

    const hash = await generateHash(word, algorithm);
    if (hash === targetHash) {
      onFound?.(word);
      return word;
    }
  }
  return null;
}

export async function attackWithBruteForce(
  targetHash: string,
  charset: string,
  maxLength: number,
  algorithm: HashAlgorithm,
  onProgress?: (candidate: string) => void,
  onFound?: (password: string) => void,
  signal?: AbortSignal
): Promise<string | null> {
  let count = 0;

  const tryLength = async (len: number, prefix: string = ""): Promise<string | null> => {
    if (len === 0) {
      if (signal?.aborted) return null;
      onProgress?.(prefix);
      const hash = await generateHash(prefix, algorithm);
      if (hash === targetHash) {
        onFound?.(prefix);
        return prefix;
      }
      count++;
      return null;
    }

    for (let i = 0; i < charset.length; i++) {
      if (signal?.aborted) return null;
      const result = await tryLength(len - 1, prefix + charset[i]);
      if (result) return result;
    }
    return null;
  };

  for (let len = 1; len <= maxLength; len++) {
    if (signal?.aborted) break;
    const result = await tryLength(len);
    if (result) return result;
  }
  return null;
}

export function parseHashFile(content: string): Array<{ hash: string; salt?: string; username?: string }> {
  const lines = content.split('\n').filter(l => l.trim());
  return lines.map(line => {
    const parts = line.split(':');
    return {
      hash: parts[1] || parts[0],
      salt: parts[2] || undefined,
      username: parts[0],
    };
  });
}

export function parseWordlist(content: string): string[] {
  return content.split('\n').map(w => w.trim()).filter(w => w.length > 0);
}
