import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen pt-[80px] grid place-items-center px-6">
      <div className="card p-8 max-w-md text-center">
        <div className="telemetry mb-3" style={{ color: 'var(--ink-dim)' }}>404 · NOT FOUND</div>
        <h1 className="font-display text-3xl tracking-tight mb-2" style={{ letterSpacing: '-0.02em' }}>
          Nothing here.
        </h1>
        <p className="text-[14px] mb-5" style={{ color: 'var(--ink-dim)' }}>
          The page you were looking for moved, never existed, or your link is mistyped.
        </p>
        <Link href="/" className="btn btn-primary">← Home</Link>
      </div>
    </div>
  );
}
