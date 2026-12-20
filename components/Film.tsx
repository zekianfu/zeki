'use client';
import { useEffect } from 'react';
import { startFilm } from '@/engine/film';

/* Starts the moving parts on top of the finished page. If anything goes wrong, the plain page is shown. */
export function Film() {
  useEffect(() => {
    const w = window as Window & { __film?: boolean }; w.__film = true;
    try { return startFilm(); }
    catch (e) { console.error(e); document.documentElement.classList.add('calm', 'bare'); document.body.classList.remove('loading'); }
  }, []);
  return null;
}
