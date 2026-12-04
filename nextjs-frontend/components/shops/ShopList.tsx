'use client';
import { useEffect, useRef, useState } from "react";
import ShopItem from "./ShopItem";
import { useTranslations } from "next-intl";
import { Search } from "@/shared/layout/Search";
import { CATEGORIES_DICT } from "@/lib/consts";
import { useRouter } from "i18n/routing";
import { useSearchParams } from "next/navigation";
import { useShops } from "@/hooks/shops";

interface ShopListProps {
  // onSelectShop: (_shopId: number | null) => void;
}

const ShopList: React.FC<ShopListProps> = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [gridColumns, setGridColumns] = useState<number>(2); // Default for xl
  const [wrap, setWrap] = useState<boolean>(false);

  const t = useTranslations('ShopsPage');
  const router = useRouter()
  const searchParams = useSearchParams()
  const searchTerm = searchParams.get('search') || ''
  const categoryQuery = searchParams.get('category') || ''
  const lat = parseFloat(searchParams.get('lat') || '')
  const lng = parseFloat(searchParams.get('lng') || '')
  const { shops, isValidating, loadMoreShops, searchShops, paginationMeta, hasMore } = useShops(lat, lng, undefined, searchTerm, categoryQuery);

  // const handleShopClick = (shop: Shop) => {
  //   onSelectShop(shop.id);
  // };

  const handleFilter = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const category = event.target.value
    const query: Record<string, string> = {};

    if (category) query.category = category;
    if (searchTerm) query.search = searchTerm;

    router.replace({ pathname: '/shops', query });
    searchShops(searchTerm, category)
  }

  const handleScroll = () => {
    if (!containerRef.current || isValidating) return;

    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    const scrollThreshold = 100; // pixels from bottom to trigger load

    // Use hasMore from the hook instead of comparing pages
    if (
      scrollHeight - (scrollTop + clientHeight) < scrollThreshold &&
      hasMore
    ) {
      loadMoreShops();
    }
  };

  // Handle ResizableContainer resize and window resize
  const handleResize = () => {
    if (!containerRef.current) return;

    const width = containerRef.current.getBoundingClientRect().width;

    // Adjust grid columns based on container width
    if (width < 500) {
      setGridColumns(1);
      setWrap(true);
    } else if (width < 700) {
      setGridColumns(1);
      setWrap(false);
    } else {
      setGridColumns(2);
      setWrap(false)
    }
  };

  // Listen for custom container-resized event
  useEffect(() => {
    // Handle window resize
    window.addEventListener('resize', handleResize);

    // Handle custom container-resized event
    const containerResizeHandler = (_e: CustomEvent) => {
      handleResize();
    };

    window.addEventListener('container-resized', containerResizeHandler as EventListener);

    // Initial sizing
    setTimeout(handleResize, 0); // Delay to ensure DOM is ready

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('container-resized', containerResizeHandler as EventListener);
    };
  }, []);

  // scroll trigger
  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      let ticking = false;
      const onScroll = () => {
        if (!ticking) {
          window.requestAnimationFrame(() => {
            handleScroll();
            ticking = false;
          });
          ticking = true;
        }
      };

      container.addEventListener('scroll', onScroll);
      return () => container.removeEventListener('scroll', onScroll);
    }
  }, [isValidating]);

  return (
    <>
      <section className={`flex items-center justify-between px-6 py-2 gap-2 ${wrap ? 'flex-wrap' : ''}`}>
        <div className="flex flex-col">
          <h2 className="text-xl font-semibold">Shops</h2>
          {shops ? (
            <h3 className="flex text-lg gap-1">
              <span className="text-theme">
                {shops.length}-{paginationMeta.total}
              </span> {t('results')}
              <span className={`flex gap-1 ${!searchTerm ? "hidden" : ''}`}>
                {" "}
                {t('for')} <i className="font-light">"{searchTerm}"</i>.
              </span>
            </h3>
          ) : null}
        </div>
        <Search />
      </section>

      <section id="filters" className="flex gap-4 px-4 py-2">
        <select name="categories" id="categoriesFilter" className="w-auto" onChange={handleFilter} defaultValue={categoryQuery}>
          <option value="">{t('filter')} {t('filters.category')}</option>
          {Object.entries(CATEGORIES_DICT).map(([key, imageName]) => (
            <option key={key} value={key}>
              {t(`categories.${imageName}`)}
            </option>
          ))}
        </select>
      </section>

      <section
        id="shop-list"
        ref={containerRef}
        className="list overflow-y-auto flex-grow h-full"
      >
        {shops.length > 0 ? (
          <div className={`grid gap-2 grid-cols-${gridColumns} xl:grid-cols-${gridColumns}`}>
            {shops.map((shop) => (
              <ShopItem
                key={`shop_${shop.id}`}
                shop={shop}
              />
            ))}
          </div>
        ) : (
          <div className="flex p-4">
            <h3>{t('noResults')}</h3>
          </div>
        )}
        {isValidating && (
          <div className="w-full py-4 text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent align-[-0.125em]" />
          </div>
        )}
      </section>
    </>

  );
};

export default ShopList;