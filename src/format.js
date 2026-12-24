// Display helpers shared by the pages
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// "2026-12-19 14:48:24" -> "19 Dec 2026, 14:48"
export function formatDate(s) {
  if (!s) return '';
  const [d, t = ''] = s.split(' ');
  const [y, m, day] = d.split('-');
  return `${Number(day)} ${MONTHS[Number(m) - 1]} ${y}, ${t.slice(0, 5)}`;
}

// "2 hours ago", "3 days ago"
export function timeAgo(s) {
  if (!s) return '';
  const diff = (Date.now() - new Date(s.replace(' ', 'T')).getTime()) / 1000;
  if (diff < 60) return 'just now';
  const units = [[86400, 'day'], [3600, 'hour'], [60, 'minute']];
  for (const [sec, name] of units) {
    if (diff >= sec) {
      const n = Math.floor(diff / sec);
      return `${n} ${name}${n > 1 ? 's' : ''} ago`;
    }
  }
  return '';
}

export const ticketNo = (id) => `#${String(id).padStart(4, '0')}`;

export const STATUSES = ['Pending', 'In Progress', 'Resolved', 'Rejected'];
export const PRIORITIES = ['Low', 'Medium', 'High'];
export const PRIORITY_RANK = { Low: 1, Medium: 2, High: 3 };
export const STATUS_RANK = { Pending: 1, 'In Progress': 2, Resolved: 3, Rejected: 4 };
export const STATUS_COLOR = {
  Pending: 'var(--pending)', 'In Progress': 'var(--progress)', Resolved: 'var(--resolved)', Rejected: 'var(--rejected)',
};
