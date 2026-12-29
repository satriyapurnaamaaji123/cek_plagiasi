"use client";
import { useEffect, useState } from "react";
import { createClient, type Session, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient;
const supabase = () => (client ??= createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!));

type Report = { similarity: number; words: string[]; matched: number[]; ai: number | null };

export default function Home() {
  const [session, setSession] = useState<Session | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const { data } = supabase().auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  async function login(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email"));
    const { error } = await supabase().auth.signInWithOtp({
      email, options: { emailRedirectTo: window.location.origin } });
    setMessage(error ? error.message : "Tautan masuk sudah dikirim. Cek email Anda.");
  }

  async function check(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = new FormData(e.currentTarget);
    setBusy(true); setMessage(""); setReport(null);
    try {
      const res = await fetch("/api/check", {
        method: "POST", body, headers: { authorization: `Bearer ${session!.access_token}` } });
      const json = await res.json();
      if (res.ok) setReport(json); else setMessage(json.error);
    } catch { setMessage("Pemeriksaan gagal. Coba lagi."); }
    setBusy(false);
  }

  const marked = new Set(report?.matched);
  return (
    <main>
      <h1><mark>Cek Asli</mark></h1>
      <p>Unggah dokumen dan lihat bagian yang mirip dengan dokumen lain.</p>
      {!session ? (
        <form className="row" onSubmit={login}>
          <input name="email" type="email" required placeholder="Email Anda" />
          <button>Kirim tautan masuk</button>
        </form>
      ) : (
        <form className="row" onSubmit={check}>
          <input name="file" type="file" accept=".pdf,.docx,.txt" required />
          <button disabled={busy}>{busy ? "Memeriksa…" : "Periksa dokumen"}</button>
          <button type="button" onClick={() => supabase().auth.signOut()}>Keluar</button>
        </form>
      )}
      {message && <p className="error" role="status">{message}</p>}
      {report && (
        <section>
          <h2>Kemiripan {report.similarity}%</h2>
          <p>Deteksi AI: {report.ai === null ? "belum tersedia" : `${report.ai}%`}</p>
          <div className="paper">
            {report.words.map((w, i) => marked.has(i)
              ? <mark key={i}>{w} </mark> : <span key={i}>{w} </span>)}
          </div>
        </section>
      )}
    </main>
  );
}
