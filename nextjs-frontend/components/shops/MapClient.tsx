'use client';

import React, { useCallback, useEffect } from 'react';
import { useSearchParams, usePathname } from 'next/navigation';
import { PaginateResponse, Type, Category } from '@/lib/types';
import ShopList from './ShopList';
import dynamic from 'next/dynamic';
import MapPlaceholder from './MapPlaceholder';
import ShopDetails from './details/ShopDetails';
import { useShopsContext } from '@/context/ShopContext';
import Profile from '../profile/Profile';
import { useProfile } from '@/context/ProfileContext';
import { useView } from '@/context/ViewContext';
import NewShop from './details/NewShop';
import { useLocale } from 'next-intl';
import { usePathname as usei18nPathname, useRouter as use18nRouter } from 'i18n/routing';
import { slugUrl } from '@/lib/utils';
import { pushUrl, withBasePath } from '@/lib/basePath';
import { useAuth } from '@/hooks/auth';
import { useShops } from '@/hooks/shops';
import ResizableContainer from '@/shared/ResizableContainer';

// Leaflet needs `window`: load the map on the client only.
const ShopsMap = dynamic(() => import('./ShopsMap'), { ssr: false, loading: () => <MapPlaceholder /> });

interface MapClientProps {
    params?: string[];
    paginateData: PaginateResponse | null;
    types: Type[];
    categories: Category[];
    isAuthenticated?: boolean;
}

const MapContent: React.FC<MapClientProps> = ({ types, categories }) => {
    const { selectedShop, setSelectedShop, resetLocation } = useShopsContext();
    const searchParams = useSearchParams()
    const lat = parseFloat(searchParams.get('lat') || '')
    const lng = parseFloat(searchParams.get('lng') || '')
    const searchTerm = searchParams.get('search') || '';
    const categoryId = searchParams.get('category') || '';

  const { readShop } = useShops(lat, lng, selectedShop?.id, searchTerm, categoryId);

    const { setProfile } = useProfile()
    const { user, isLoading: isAuthLoading } = useAuth();

    const { view, setView } = useView()

    // url params
    const locale = useLocale();
    const routerI18n = use18nRouter();
    const pathnameI18n = usei18nPathname();
    const pathname = usePathname();

    // Handle shop selection
  const handleShopDetails = useCallback(async (shopId: number) => {
        if (shopId === 0) {
            setSelectedShop(undefined);
            const tailSearchParams = searchParams.toString() !== '' ? `?${searchParams.toString()}` : '';
            pushUrl(`/${locale}/shops${tailSearchParams}`);
        } else {
            const shop = await readShop(shopId);
            if (shop) {
                setSelectedShop(shop);
                const newUrl = slugUrl(locale, shop);
                const tailSearchParams = searchParams.toString() !== '' ? `?${searchParams.toString()}` : '';
                const updatedUrl = `${newUrl}${tailSearchParams}`;

                // Update browser history (client-side only: the static export has no page per shop)
                pushUrl(updatedUrl);
                window.scrollTo({ top: 0 });
                setView('list')
            }
        }
    }, [locale, searchParams, readShop, setSelectedShop, setView]);

    // init
    useEffect(() => {
        // show toggle based on route
        if (pathnameI18n.includes('profile')) {
            // sets list view on mobile if was map
            setView('list')
            // redirects to login if userProfile not defined
            !isAuthLoading && !user && routerI18n.push('/login')
        }
        // redirects to shop when accessed from url
        const segments = pathname.split('/').splice(3) // [id], [shop-slug], ...params
        if (parseInt(segments[0])) {
            const shopId = parseInt(segments[0])

            // Fetch shop by ID if it's not in the current list or not selected
            const loadShopFromUrl = async () => {
                // If shop is already selected with the same ID, don't fetch again
                if (selectedShop && selectedShop.id === shopId) return;

                try {
                    const shop = await readShop(shopId);
                    if (shop) {
                        setSelectedShop(shop);

                        const actionIndex = segments.findIndex(segment =>
                            segment === 'products' || segment === 'edit'
                        );

                        const tailParams = segments.find(segment =>
                            segment === 'products' || segment === 'edit'
                        ) ? '/' + segments.slice(actionIndex).join('/') : '';

                        const newUrl = slugUrl(locale, shop);
                        const tailSearchParams = searchParams.toString() !== '' ?
                            `?${searchParams.toString()}` : '';
                        const updatedUrl = `${newUrl}${tailParams}${tailSearchParams}`;

                        // Update browser history and scroll to the top of the page
                        window.history.replaceState(null, '', withBasePath(updatedUrl));
                        window.scrollTo({ top: 0 });
                    }
                } catch (error) {
                    console.error("Failed to load shop from URL:", error);
                }
            };

            loadShopFromUrl();
        } else if (selectedShop) {
            // back to the list (e.g. browser "back" button)
            setSelectedShop(undefined);
        }
    }, [pathname, user, isAuthLoading, routerI18n, pathnameI18n])

    // resetLocation on CRUD abort
    useEffect(() => {
        resetLocation()
    }, [pathname])

    // update profile info on update
    useEffect(() => {
        if (user) {
            setProfile(user);
        }
    }, [user, setProfile]);

    return (
        <>
        <div className="w-full h-full">
          {/* Desktop view with resizable panels */}
          <div id="resizable-wrapper" className="hidden lg:block h-full">
            <ResizableContainer>
              {/* Content panel */}
              <div className="flex flex-col h-full">
                {user && pathnameI18n === '/profile' ?
                  <Profile />
                  :
                  pathnameI18n == '/shops/add' ?
                    <NewShop types={types} categories={categories} onChangeShop={handleShopDetails} />
                    :
                    selectedShop !== undefined ? (
                      <ShopDetails types={types} categories={categories} />
                    ) : (
                      <ShopList />
                    )}
              </div>

              {/* Map panel */}
              <div className="h-full">
                <ShopsMap onChangeShop={handleShopDetails} />
              </div>
            </ResizableContainer>
          </div>

          {/* Mobile view */}
          <div className="block lg:hidden h-full w-full">
            {view === 'list' ? (
              // List view for mobile
              <div id="mobile-view" className="w-full h-full">
                {user && pathnameI18n === '/profile' ? (
                  <Profile />
                ) : pathnameI18n == '/shops/add' ? (
                  <NewShop types={types} categories={categories} onChangeShop={handleShopDetails} />
                ) : selectedShop !== undefined ? (
                      <ShopDetails types={types} categories={categories} />
                ) : (
                  <ShopList />
                )}
            </div>
            ) : (
              // Map view for mobile
              <div className="w-full h-full">
                <ShopsMap onChangeShop={handleShopDetails} />
            </div>
            )}
          </div>
        </div>
      </>
    );
};


export const MapClient: React.FC<MapClientProps> = (props) => {
    return (
        <MapContent {...props} />
    );
};