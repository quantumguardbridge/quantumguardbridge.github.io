import { useEffect, useRef, useState } from 'react';

/** `live` while on screen (animations pause otherwise); `seen` once it has appeared. */
export function useSeen<T extends Element>(threshold = 0.2) {
  const ref = useRef<T>(null);
  const [state, setState] = useState({ live: false, seen: false });
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') { setState({ live: true, seen: true }); return; }
    const watcher = new IntersectionObserver(([entry]) => setState((s) => ({ live: entry.isIntersecting, seen: s.seen || entry.isIntersecting })), { threshold });
    watcher.observe(node);
    return () => watcher.disconnect();
  }, [threshold]);
  return { ref, ...state };
}
