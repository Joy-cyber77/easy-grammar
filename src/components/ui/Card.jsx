export default function Card({ padding = 'p-6', className = '', children, ...props }) {
  return (
    <div className={`rounded-clay-lg bg-surface shadow-clay ${padding} ${className}`} {...props}>
      {children}
    </div>
  );
}
