'use client';
import React, { useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { DatabaseItem, Shop } from '@/lib/types';
import { useShopsContext } from '@/context/ShopContext';
import VerifiedBadge from 'components/shared/VerifiedBadge';
import BackButton from 'components/shared/BackButton';
import DefaultShop from 'components/shared/DefaultShop';
import { usePathname, useSearchParams } from 'next/navigation';
import { useGeocoder } from '@/hooks/useGeocoding';
import { useView } from '@/context/ViewContext';
import { useTranslations } from 'next-intl';
import ShopCategoriesCards from '@/shared/ShopCategoriesCards';
import { translateDict } from '@/lib/utils';
import { CATEGORIES_DICT, CATEGORIES_INTL_DICT, INIT_LATITUDE, INIT_LONGITUDE } from '@/lib/consts';
import { useShops } from '@/hooks/shops';
import { withBasePath } from '@/lib/basePath';
import './IconMapMarker.css';

interface ShopsMapProps {
  onChangeShop: (_shopId: number) => void;
}

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

/** Round pin showing the shop's main category; reveals the shop picture on hover. */
function shopIcon(shop: Shop) {
  const categoryId = shop.categories?.[0]?.id ?? shop.categories_ids?.[0];
  const category = categoryId ? CATEGORIES_DICT[categoryId] : null;
  const shopImg = shop.images?.length > 0 ? shop.images[0].url : null;
  const inner = category
    ? `<img alt="" src="${withBasePath(`/assets/images/category/${category}.png`)}" class="custom-pin-icon w-4 h-4" />`
    : `<span class="text-white font-bold">${escapeHtml(shop.name.charAt(0))}</span>`;
  const hoverImg = shopImg ? `<img alt="" src="${escapeHtml(shopImg)}" class="pin-img w-full h-full bg-white object-cover rounded-full" />` : '';
  return L.divIcon({
    className: 'custom-marker',
    html: `<div class="custom-pin flex items-center justify-center bg-red-400 w-8 h-8 rounded-full relative shadow" title="${escapeHtml(shop.name)}">${inner}${hoverImg}<div class="pin-tip absolute w-0 h-0 border-red-400 border-8 rotate-45 translate-y-[calc(75%-1px)] -z-10"></div></div>`,
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -38],
  });
}

const userIcon = L.divIcon({
  className: 'center-marker',
  html: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="22" x2="18" y1="12" y2="12"/><line x1="6" x2="2" y1="12" y2="12"/><line x1="12" x2="12" y1="6" y2="2"/><line x1="12" x2="12" y1="22" y2="18"/></svg>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

const locationIcon = L.divIcon({
  className: 'location-marker',
  html: `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 24 30"><path d="M12 0C5.4 0 0 5.2 0 11.7 0 20.4 12 30 12 30s12-9.6 12-18.3C24 5.2 18.6 0 12 0z" fill="#ea4335"/><circle cx="12" cy="11.5" r="4.5" fill="#b31412"/></svg>`,
  iconSize: [32, 40],
  iconAnchor: [16, 40],
  popupAnchor: [0, -36],
});

/** Keeps the map in sync with its container size (resizable panels, view toggles). */
function AutoResize() {
  const map = useMap();
  useEffect(() => {
    const container = map.getContainer();
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(container);
    return () => observer.disconnect();
  }, [map]);
  return null;
}

/** Moves the map to the selected shop / picked location, and back to the search center. */
function FlyTo({ position, zoom }: { position: [number, number] | null; zoom?: number }) {
  const map = useMap();
  const key = position ? position.join(',') : null;
  useEffect(() => {
    if (!position) return;
    const target = Math.max(map.getZoom(), zoom ?? 13);
    // A hidden map (mobile list view) has no size: flyTo would compute NaN and throw.
    const size = map.getSize();
    if (size.x === 0 || size.y === 0) map.setView(position, target, { animate: false });
    else map.flyTo(position, target, { duration: 0.6 });
  }, [key]);
  return null;
}

function ClickHandler({ onClick }: { onClick: (_lat: number, _lng: number) => void }) {
  useMapEvents({ click: (e) => onClick(e.latlng.lat, e.latlng.lng) });
  return null;
}

const ShopsMap: React.FC<ShopsMapProps> = ({ onChangeShop }) => {
  const searchParams = useSearchParams()
  const userLat = parseFloat(searchParams.get('lat') || INIT_LATITUDE.toString());
  const userLng = parseFloat(searchParams.get('lng') || INIT_LONGITUDE.toString());
  const searchTerm = searchParams.get('search') || '';
  const categoryId = searchParams.get('category') || '';
  const action = searchParams.get('action')

  const t = useTranslations('Map')
  const { selectedShop, location, setLocation, resetLocation, isPickingLocation, setIsPickingLocation, setConfirmedLocation } = useShopsContext();
  const { reverseGeocode } = useGeocoder()
  const { setView } = useView()
  const { shops } = useShops(userLat, userLng, selectedShop?.id, searchTerm, categoryId);

  // `/{locale}/shops/{slug...}`: read from the URL, which is updated client-side with pushState
  const pathname = usePathname()
  const slug = pathname.split('/')[3] || null
  const isEditingLocation = slug === 'add' || action === 'edit'

  const categories_intl = translateDict(CATEGORIES_INTL_DICT, t, 'db') as DatabaseItem[];
  const shopIntlCategories = categories_intl.filter(c => selectedShop?.categories_ids.includes(c.id))

  const icons = useMemo(() => new Map((shops || []).map((s) => [s.id, shopIcon(s)])), [shops]);
  const locationMarkerRef = useRef<L.Marker | null>(null);

  // Popups also fire `remove` when their marker unmounts; these refs tell a user "close" apart.
  const selectedIdRef = useRef<number | undefined>(undefined);
  selectedIdRef.current = selectedShop?.id;
  const isPickingRef = useRef(false);
  isPickingRef.current = isPickingLocation;
  // The selected-shop marker is hidden while editing a shop: its popup removal is not a user "close".
  const isEditingRef = useRef(false);
  isEditingRef.current = action === 'edit';

  // open the "confirm location" popup when a location gets picked
  useEffect(() => {
    if (isPickingLocation && location.latitude) {
      setTimeout(() => locationMarkerRef.current?.openPopup(), 50);
    }
  }, [isPickingLocation, location.latitude, location.longitude]);

  const handleReturnForm = () => {
    setIsPickingLocation(false)
    resetLocation()
    setView('list')
  }

  const handleConfirmLocation = () => {
    setConfirmedLocation(true)
    setIsPickingLocation(false)
    setView('list')
  }

  const handleMapClick = async (lat: number, lng: number) => {
    if (!isPickingLocation) return;
    try {
      const geocodedResult = await reverseGeocode(lat, lng);
      setLocation({
        address: geocodedResult?.formattedAddress || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
        latitude: lat,
        longitude: lng
      });
    } catch (error) {
      console.error('Error selecting location:', error);
    }
  };

  const selectedPosition: [number, number] | null =
    selectedShop && selectedShop.latitude && selectedShop.longitude && !isEditingLocation
      ? [+selectedShop.latitude, +selectedShop.longitude]
      : null;
  const pickedPosition: [number, number] | null =
    isEditingLocation && location.latitude && location.longitude ? [location.latitude, location.longitude] : null;

  return (
    <MapContainer
      id='map'
      center={[userLat, userLng]}
      zoom={12}
      className={`h-full w-full z-0 ${isPickingLocation ? 'cursor-crosshair' : ''}`}
      style={{ cursor: isPickingLocation ? 'crosshair' : undefined }}
      scrollWheelZoom
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      <AutoResize />
      <ClickHandler onClick={handleMapClick} />
      <FlyTo position={selectedPosition ?? pickedPosition} />

      {/* Search center / user location */}
      <Marker position={[userLat, userLng]} icon={userIcon} interactive={false} />

      {/* Shops */}
      {!slug && !action && shops?.map((s) => (
        s.latitude && s.longitude ? (
          <Marker
            key={`marker-${s.id}`}
            position={[+s.latitude, +s.longitude]}
            icon={icons.get(s.id)}
            title={s.name}
            riseOnHover
            eventHandlers={{ click: () => onChangeShop(s.id) }}
          />
        ) : null
      ))}

      {/* Location being picked for a new / edited shop */}
      {pickedPosition && (
        <Marker position={pickedPosition} icon={locationIcon} ref={locationMarkerRef}>
          {isPickingLocation && (
            <Popup maxWidth={200} eventHandlers={{ remove: () => { if (isPickingRef.current) handleReturnForm() } }}>
              <div className="flex flex-col items-center">
                <p className="font-light text-gray-500 text-xs text-center !m-0">{location.address}</p>
                <div className="infoButtons mt-2">
                  <button type='button' className='btn-main' onClick={handleConfirmLocation}>{t('confirmLocation')}</button>
                </div>
              </div>
            </Popup>
          )}
        </Marker>
      )}

      {/* Selected shop */}
      {selectedShop && selectedPosition && !isPickingLocation && action !== 'edit' && (
        <Marker key={`selected-${selectedShop.id}`} position={selectedPosition} icon={icons.get(selectedShop.id) ?? shopIcon(selectedShop)}
          eventHandlers={{ add: (e) => setTimeout(() => e.target.openPopup(), 650) }}>
          <Popup eventHandlers={{ remove: () => { if (selectedIdRef.current === selectedShop.id && !isEditingRef.current && !isPickingRef.current) onChangeShop(0) } }} minWidth={160} maxWidth={220}>
            <div className="flex flex-col items-center">
              <div className="img-wrapper overflow-hidden max-h-28 w-full flex justify-center">
                {selectedShop.images?.length > 0
                  ? <img src={selectedShop.images[0].url} alt={selectedShop.name} title={selectedShop.name} className="h-28 w-full object-cover rounded" />
                  : <DefaultShop className="max-h-24 w-auto" />}
              </div>
              <h3 className="shop-title flex font-semibold text-gray-700 mt-1">
                {selectedShop.name}
                <VerifiedBadge shop={selectedShop} />
              </h3>
              <p className="font-light text-gray-400 text-xs !m-0">
                {selectedShop.zip} {selectedShop.city}
              </p>
              {selectedShop.distance != null && <p className="font-semibold text-gray-400 text-sm !m-0">{(+selectedShop.distance).toFixed(1)} km</p>}
              <div className="shop-categories flex flex-wrap md:gap-1">
                <ShopCategoriesCards className='' size={20} categories={shopIntlCategories} showLabels={false} />
              </div>
              <div className="infoButtons mt-2">
                <BackButton className='md:hidden' />
              </div>
            </div>
          </Popup>
        </Marker>
      )}
    </MapContainer>
  );
};

export default ShopsMap;
