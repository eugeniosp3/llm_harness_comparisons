'use client';
import { useEffect } from 'react';

export function ThemeBoot() {
  useEffect(() => {
    try {
      const t = localStorage.getItem('ferrotype.theme');
      if (t === 'light' || t === 'dark') {
        document.documentElement.setAttribute('data-theme', t);
      }
    } catch {}
  }, []);
  return null;
}
