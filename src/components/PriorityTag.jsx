export default function PriorityTag({ priority }) {
  return <span className={`prio p-${priority}`}>{priority}</span>;
}
