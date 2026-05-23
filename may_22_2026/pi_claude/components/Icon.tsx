'use client';
import * as L from 'lucide-react';

export function Icon({ name, size = 18, strokeWidth = 1.6, className = '' }: {
  name: string;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  const I = (L as any)[name] as React.ComponentType<any> | undefined;
  if (!I) return <span className={className} />;
  return <I size={size} strokeWidth={strokeWidth} className={className} aria-hidden />;
}
