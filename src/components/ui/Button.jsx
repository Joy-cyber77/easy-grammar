const VARIANT = {
  primary: 'bg-primary text-primary-ink shadow-clay-sm active:shadow-clay-press',
  secondary: 'bg-surface text-ink shadow-clay-sm active:shadow-clay-press',
};

export default function Button({ variant = 'secondary', disabled, className = '', children, ...props }) {
  return (
    <button
      type="button"
      disabled={disabled}
      className={`rounded-clay-pill px-6 py-3 font-display font-semibold transition duration-150 ease-clay hover:-translate-y-0.5 active:translate-y-0 disabled:translate-y-0 disabled:bg-soft disabled:text-muted disabled:shadow-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 ${VARIANT[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
