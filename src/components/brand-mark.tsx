export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="16" className="fill-primary" />
      <path d="M20 46V18h6v11h12V18h6v28h-6V35H26v11z" className="fill-primary-foreground" />
      <circle cx="48" cy="16" r="5" className="fill-gold" />
    </svg>
  );
}
