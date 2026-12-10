export default function Field({ label, className = '', children, ...props }) {
  return (
    <label className={`field ${className}`.trim()}>
      <span>{label}</span>
      {children || <input {...props} />}
    </label>
  );
}
