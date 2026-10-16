import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Store } from '../../lib/types';

const ROW_STARTS = [0, 3, 7, 10, 14];

export const FeaturedSellerDiamondGrid = ({ stores }: { stores: Store[] }) => {
  const artworkRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const rows = ROW_STARTS.slice(0, -1).map((start, index) =>
    stores.slice(start, ROW_STARTS[index + 1]),
  );

  useEffect(() => {
    const artwork = artworkRef.current;
    if (!artwork) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.18 });

    observer.observe(artwork);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={artworkRef} className="origin-seller-art">
      <div
        className={`origin-seller-grid${isVisible ? ' is-visible' : ''}`}
        role="group"
        aria-label="Boutiques à découvrir"
      >
        {rows.map((row, rowIndex) => (
          <div className="origin-seller-grid__row" key={rowIndex}>
            {row.map((store, index) => (
              <Link
                className="origin-seller-diamond"
                key={store.id}
                to={`/stores/${store.id}`}
                aria-label={`Découvrir la boutique ${store.name}`}
                style={{ '--diamond-index': ROW_STARTS[rowIndex] + index } as CSSProperties}
              >
                <span className="origin-seller-diamond__face">
                  <span className="origin-seller-diamond__fallback" aria-hidden="true">
                    <UserRound size={36} strokeWidth={1.5} />
                  </span>
                  {store.logoUrl && (
                    <img
                      src={store.logoUrl}
                      alt={store.name}
                      loading="lazy"
                      onError={(event) => { event.currentTarget.style.display = 'none'; }}
                    />
                  )}
                </span>
              </Link>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
