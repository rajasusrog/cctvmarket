import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="wrap section">
      <h1>That page is not in the demo</h1>
      <p>
        <Link href="/shop">Back to the catalogue</Link>
      </p>
    </main>
  );
}
