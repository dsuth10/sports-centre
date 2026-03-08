import Link from "next/link";

export default function HomePage() {
  return (
    <main style={{ padding: 24 }}>
      <h1>Sports Centre Admin</h1>
      <p>Operations console for school carnivals.</p>
      <ul>
        <li>
          <Link href="/admin/dashboard">Live Dashboard</Link>
        </li>
        <li>
          <Link href="/admin/meet-builder">Meet Builder</Link>
        </li>
      </ul>
    </main>
  );
}
