import { createClient } from "@supabase/supabase-js";
import { extract } from "@/lib/extract";
import { kgrams, splitWords, winnow } from "@/lib/similarity";
import { detectAI } from "@/lib/ai-detect";

const fail = (error: string, status = 400) => Response.json({ error }, { status });

export async function POST(req: Request) {
  const db = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  );
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  const { data: auth } = await db.auth.getUser(token ?? "");
  if (!auth.user) return fail("Silakan masuk dulu.", 401);

  const file = (await req.formData()).get("file");
  if (!(file instanceof File)) return fail("Pilih berkas dulu.");
  if (file.size > 4 * 1024 * 1024) return fail("Ukuran maksimal 4 MB.");

  let text: string;
  try { text = await extract(file); }
  catch { return fail("Berkas tidak bisa dibaca. Gunakan PDF, DOCX, atau TXT."); }

  const words = splitWords(text);
  const grams = kgrams(words);
  if (!grams.length) return fail("Teks terlalu pendek atau PDF berupa gambar.");

  // Bandingkan dengan dokumen milik pengguna lain
  const hashes = [...new Set(grams.map((g) => g.hash))];
  const found = new Set<number>();
  for (let i = 0; i < hashes.length; i += 200) {
    for (let from = 0; ; from += 1000) {
      const { data, error } = await db
        .from("fingerprints")
        .select("hash, documents!inner(user_id)")
        .in("hash", hashes.slice(i, i + 200))
        .neq("documents.user_id", auth.user.id)
        .order("hash").order("document_id")
        .range(from, from + 999);
      if (error) return fail("Database bermasalah: " + error.message, 500);
      data.forEach((r) => found.add(Number(r.hash)));
      if (data.length < 1000) break;
    }
  }

  const matched = new Set(grams.filter((g) => found.has(g.hash)).flatMap((g) => g.idx));
  const similarity = Math.round((matched.size / words.length) * 100);

  const { data: doc, error } = await db.from("documents")
    .insert({ user_id: auth.user.id, filename: file.name, content: text, similarity })
    .select("id").single();
  if (error) return fail("Gagal menyimpan: " + error.message, 500);
  const saved = await db.from("fingerprints")
    .insert(winnow(grams.map((g) => g.hash)).map((hash) => ({ document_id: doc.id, hash })));
  if (saved.error) return fail("Gagal menyimpan sidik jari.", 500);

  return Response.json({ similarity, words, matched: [...matched], ai: await detectAI(text) });
}
