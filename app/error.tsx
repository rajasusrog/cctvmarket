"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="main" className="wrap section">
      <h1>This page did not load</h1>
      <p>Try again. If a picture failed, the catalogue and checkout still work from the links above.</p>
      <button type="button" className="btn" onClick={() => reset()}>
        Try again
      </button>
    </main>
  );
}
