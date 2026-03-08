import Link from "next/link";

export default function PublicHomePage() {
  return (
    <main style={{ padding: 24 }}>
      <h1>Sports Centre Live</h1>
      <p>Public live standings, records, and champions.</p>
      <Link href="/public/live">Open Live Results View</Link>
    </main>
  );
}
