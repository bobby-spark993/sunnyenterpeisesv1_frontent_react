export default function StatusBadge({ status }) {
  const s = (status || '').toUpperCase();

  const styles = {
    ACTIVE: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
    INACTIVE: 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400',
    DELETED: 'bg-gray-200 text-gray-500 dark:bg-white/10 dark:text-white/40',
  };

  return (
    <span
      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${styles[s] || styles.INACTIVE}`}
    >
      {s === 'ACTIVE' ? 'Active' : s === 'INACTIVE' ? 'Inactive' : s === 'DELETED' ? 'Deleted' : status}
    </span>
  );
}
