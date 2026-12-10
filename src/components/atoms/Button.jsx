export default function Button({ variant = '', className = '', children, ...props }) {
  const classes = ['button', variant, className].filter(Boolean).join(' ');
  return <button className={classes} {...props}>{children}</button>;
}
