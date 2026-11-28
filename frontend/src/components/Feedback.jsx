export function Feedback({ error, success }) {
  if (!error && !success) return null;
  return (
    <div className={`feedback ${error ? 'feedback-error' : 'feedback-success'}`} role={error ? 'alert' : 'status'}>
      {error || success}
    </div>
  );
}

export function Loading({ label = 'Carregando…' }) {
  return <p className="muted" role="status">{label}</p>;
}
