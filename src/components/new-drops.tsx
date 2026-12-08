'use client';

import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { getStorefrontProductHref, type Product } from '@/lib/products';
import { ProductCard as StandardProductCard } from '@/components/product-card';

export const NEW_DROPS_MAX_ITEMS = 8;

interface NewDropsProps {
  products: Product[];
  onAdd: (product: Product) => void;
  onBrowseAll?: () => void;
  maxItems?: number;
}

export function NewDrops({
  products,
  onAdd,
  onBrowseAll,
  maxItems = NEW_DROPS_MAX_ITEMS,
}: NewDropsProps) {
  const recentDrops = products.slice(0, maxItems);

  if (recentDrops.length === 0) {
    return null;
  }

  return (
    <section
      className="sf-section nd-section"
      id="new-drops"
      aria-labelledby="new-drops-title"
    >
      <div className="sf-section-inner">
        <div className="sf-section-head nd-header" data-reveal>
          <div className="nd-header-left">
            <div className="nd-eyebrow-row">
              <span className="nd-spark-icon" aria-hidden="true">
                <Sparkles size={13} />
              </span>
              <p className="sf-label nd-label">New Drops</p>
            </div>
            <h2 id="new-drops-title" className="sf-title">
              Just dropped.
            </h2>
            <p className="nd-subtitle">
              The latest {maxItems} additions to the ReiKai catalog — games, gear, and digital codes.
            </p>
          </div>

          {onBrowseAll ? (
            <button
              type="button"
              onClick={onBrowseAll}
              className="sf-view-more-link nd-view-all"
              data-testid="button-new-drops-view-all"
            >
              <span>Explore full vault</span>
              <ArrowRight size={13} />
            </button>
          ) : (
            <Link
              href="/#browse"
              className="sf-view-more-link nd-view-all"
              data-testid="link-new-drops-view-all"
            >
              <span>Explore full vault</span>
              <ArrowRight size={13} />
            </Link>
          )}
        </div>

        <div className="product-grid" data-testid="grid-new-drops">
          {recentDrops.map((product) => (
            <StandardProductCard
              key={product.id}
              product={{
                ...product,
                badge: product.badge || 'NEW DROP',
              }}
              href={getStorefrontProductHref(product)}
              onAdd={onAdd}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
