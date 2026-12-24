export default function StatusBadge({ status }) {
  return <span className={`badge s-${status.replace(' ', '')}`}><i />{status}</span>;
}
