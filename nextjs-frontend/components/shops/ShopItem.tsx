import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import ProductsBadges from 'components/shared/ProductsBadges';
import ShopCategoriesCards from 'components/shared/ShopCategoriesCards';
import { Shop } from '@/lib/types';
import VerifiedBadge from 'components/shared/VerifiedBadge';
import DefaultShop from '../shared/DefaultShop';
import { TimerReset } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { pushUrl, withBasePath } from '@/lib/basePath';
import { slugUrl } from '@/lib/utils';

interface ShopProps {
  shop: Shop;
  // onShopClick: (_shop: Shop) => void;
  approvedBadge?: boolean;
}


const ShopItem: React.FC<ShopProps> = ({ shop, approvedBadge = false }) => {
  const t = useTranslations('ProfilePage')
  const searchParams = useSearchParams()
  const locale = useLocale()
  const query = searchParams.toString()
  const href = `${slugUrl(locale, shop)}${query ? `?${query}` : ''}`

  // Shop pages are resolved client-side (see MapClient): update the URL without a page load.
  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    pushUrl(href);
  }

  return (
    <a href={withBasePath(href)} onClick={handleClick} className="shop-item bg-background basis-1/2 flex text-left items-start justify-start border dark:border-gray-700 rounded-lg hover:shadow-md transition-shadow group">
      {/* Shop image */}
      <div className="relative h-full w-28 flex items-center justify-center shrink-0">
        {shop.images && shop.images.length > 0 ? (
          <Image src={shop.images[0].url} alt={`image-shop`} title={shop.name} width={256} height={128} className="h-full w-28 object-cover object-top rounded-l-lg" priority={false} />
        ) : (
          <DefaultShop className="" />
        )}
      </div>

      {/* Shop details */}
      <div className="shop-list p-2 flex-1">
        <div className="flex flex-row items-center gap-1 justify-between">
          <div className='flex items-center gap-1'>
            <h3 className="shop-title font-semibold">{shop.name}</h3>
            <VerifiedBadge shop={shop} />
          </div>
          {/* Approval State Badge */}
          {approvedBadge && shop.status === 0 ? <span id='approval-badge' title={t('approvalBadge')} className='text-red-400'><TimerReset className='w-5 h-5' /></span> : null}
        </div>
        <p className="font-light text-gray-400 text-sm">
          {shop.zip} {shop.city}
        </p>
        {shop.distance && <p className="font-semibold text-gray-400 text-base">{(+shop.distance).toFixed(1)} km</p>}

        {/* Shop products badges */}
        <div className="shop-products duration-300 ease-in-out flex flex-wrap md:gap-1 mb-1 group-hover:opacity-100 group-hover:visible">
          {shop.products?.length > 0 && <ProductsBadges maxShown={3} products={shop.products} />}
        </div>

        {/* Shop categories */}
        <ShopCategoriesCards categories={shop.categories} />
      </div>
    </a>
  );
};

export default ShopItem;
