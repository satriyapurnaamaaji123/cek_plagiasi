import "./globals.css";

export const metadata = { title: "Cek Asli", description: "Cek kemiripan dokumen" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (<html lang="id"><body>{children}</body></html>);
}
