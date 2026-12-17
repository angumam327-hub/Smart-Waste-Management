export default function StatusBadge({ status }) {
  const slug = status.toLowerCase().replace(/\s+/g, '-');
  return (
    <span className={`status-badge status-${slug}`} aria-label={`Status: ${status}`}>
      <span className="status-dot" aria-hidden="true" />
      {status}
    </span>
  );
}
