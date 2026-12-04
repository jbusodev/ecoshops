import React from 'react';
import { Product } from '@/lib/types';
import { WrapWithPing } from '@/shared/withPing';
import { useTranslations } from 'next-intl';

interface ProductsBadgesProps {
  products: Product[];
  maxShown?: number;
  className?: string;
}

const ProductsBadges: React.FC<ProductsBadgesProps> = ({ products, maxShown, className }) => {
  const t = useTranslations('ShopsPage');
  const displayProducts = maxShown ? products.slice(0, maxShown) : products;
  const hasMore = maxShown && products.length > maxShown;

  return (
    <div className={`products-badges flex flex-wrap md:gap-1 ${className}`}>
      {displayProducts.map(product => {
        const oneMonthAgo = new Date();
        oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

        const isNew = new Date(product.created_at) >= oneMonthAgo;
        const badgeProduct = <span key={`product_${product.id}`} className="inline-flex items-center rounded-md bg-green-50 dark:bg-green-700 px-2 py-1 text-xs font-medium text-green-700 dark:text-green-200 ring-1 ring-inset ring-green-600/20">
          {product.name}
        </span>
        return (<span key={`product_${product.id}`}>
          {isNew ? <WrapWithPing>{badgeProduct}</WrapWithPing> : badgeProduct}
        </span>);
      })}

      {hasMore && <span className="inline-flex items-center rounded-md bg-gray-200 px-2 py-1 text-xs font-medium text-gray-600 dark:text-gray-300 ring-1 ring-inset ring-gray-400/20">+{products.length - (maxShown || 0)} {t('moreBadge')}</span>}
    </div>
  );
};

export default ProductsBadges;
