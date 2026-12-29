// Winnowing berbasis kata
const K = 5; // panjang potongan (kata)
const W = 4; // lebar jendela

export const splitWords = (text: string) => text.split(/\s+/).filter(Boolean);
const clean = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

function fnv1a(s: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return h >>> 0;
}

/** Hash semua potongan K kata, beserta indeks kata yang dicakup. */
export function kgrams(words: string[]) {
  const tokens = words.map((w, i) => ({ t: clean(w), i })).filter((x) => x.t);
  const out: { hash: number; idx: number[] }[] = [];
  for (let i = 0; i + K <= tokens.length; i++) {
    const part = tokens.slice(i, i + K);
    out.push({ hash: fnv1a(part.map((p) => p.t).join(" ")), idx: part.map((p) => p.i) });
  }
  return out;
}

/** Sidik jari: hash terkecil di tiap jendela. */
export function winnow(hashes: number[]) {
  const picked = new Set<number>();
  if (!hashes.length) return [];
  for (let i = 0; i <= Math.max(0, hashes.length - W); i++)
    picked.add(Math.min(...hashes.slice(i, i + W)));
  return [...picked];
}
