export function Status({ loading, error, empty }: { loading: boolean; error: string | null; empty?: boolean }) {
  if (loading) return <p className="empty muted">Loading…</p>;
  if (error) return <p className="error" role="alert">{error}</p>;
  if (empty) return <p className="empty muted">No records found.</p>;
  return null;
}
