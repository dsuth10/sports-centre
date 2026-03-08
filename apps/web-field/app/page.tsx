import Link from "next/link";

export default function FieldHomePage() {
  return (
    <main style={{ padding: 20 }}>
      <h1>Field Entry</h1>
      <p>Mobile-first results entry app with offline sync queue.</p>
      <Link href="/field/entry">Open Entry Screen</Link>
    </main>
  );
}
