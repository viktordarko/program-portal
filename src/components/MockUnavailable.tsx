/**
 * Rendered instead of the app when the mock API's service worker could not register.
 * Without it every `/api` call would fail loudly in a page that otherwise looks fine.
 */
const MockUnavailable = ({ error }: { error: unknown }) => (
  <main style={{ maxWidth: "40rem", margin: "4rem auto", padding: "0 1.5rem", lineHeight: 1.5 }}>
    <h1>This demo could not start</h1>
    <p>
      The API runs inside a service worker in your browser, and the browser refused to register it.
      Service workers need a secure context: open the demo over <code>https</code> or{" "}
      <code>http://localhost</code>, outside private browsing.
    </p>
    <p>
      <small>{error instanceof Error ? error.message : String(error)}</small>
    </p>
  </main>
);

export default MockUnavailable;
