import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

export function CursorList<T extends { id: string }>({
  items,
  render,
  skeleton,
  empty,
}: {
  items: T[];
  render: (item: T) => ReactNode;
  skeleton: ReactNode;
  empty: ReactNode;
}) {
  const [data, setData] = useState<T[]>([]);
  const [cursor, setCursor] = useState<string>();
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const key = items.map((item) => item.id).join('|');

  useEffect(() => {
    setData([]);
    setCursor(undefined);
    setHasMore(true);
    busy.current = false;
  }, [key]);

  useEffect(() => {
    if (!hasMore || busy.current) return;
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting || busy.current) return;
        busy.current = true;
        setLoading(true);
        setData(items);
        setHasMore(false);
        busy.current = false;
        setLoading(false);
      },
      { rootMargin: '350px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [cursor, hasMore, items, key]);

  return (
    <>
      {data.length ? data.map(render) : !loading && !hasMore ? empty : null}
      {loading && skeleton}
      <div ref={ref} className="h-px" aria-hidden="true" />
    </>
  );
}
