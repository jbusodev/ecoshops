import React, { useEffect, useRef, useState } from 'react';
import { useShopsContext } from '@/context/ShopContext';
import { useView } from '@/context/ViewContext';
import { Locate, MapPin, MapPinned, PenLine } from 'lucide-react';
import { GeocodingResult, searchAddresses, useGeocoder } from '@/hooks/useGeocoding';
import { useTranslations } from 'next-intl';
import { INIT_LATITUDE, INIT_LONGITUDE } from '@/lib/consts';


interface AddressAutocompleteProps {
  onAddressSelect: (_address: string, _lat: number, _lng: number) => void;
  defaultValue?: string;
  value?: string;
  onChange: (_event: React.ChangeEvent<HTMLInputElement>) => void;
  errors?: any;
  labeled?: boolean;
  canPickOnMap?: boolean;
  className?: string;
}

const AddressAutocomplete: React.FC<AddressAutocompleteProps> = ({ onAddressSelect, defaultValue, value, onChange, errors, labeled = false, canPickOnMap = true, className }) => {
  const t = useTranslations('HomePage')
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<GeocodingResult[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);

  const { isPickingLocation, setIsPickingLocation } = useShopsContext()
  const { reverseGeocode } = useGeocoder()
  const { view, setView } = useView();

  // debounced address suggestions (OpenStreetMap / Photon)
  useEffect(() => {
    if (query.trim().length < 3) {
      setSuggestions([]);
      return;
    }
    const controller = { cancelled: false };
    const timer = setTimeout(async () => {
      try {
        const results = await searchAddresses(query, { lat: INIT_LATITUDE, lng: INIT_LONGITUDE });
        if (!controller.cancelled) {
          setSuggestions(results);
          setActiveIndex(-1);
        }
      } catch (error) {
        console.error('Address suggestions failed:', error);
      }
    }, 300);
    return () => {
      controller.cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const handleInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
    onChange(event);
  };

  const handlePlaceSelect = (place: GeocodingResult) => {
    setSuggestions([]);
    setQuery('');
    onAddressSelect(place.formattedAddress, place.latitude, place.longitude);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!suggestions.length) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((i) => (i + 1) % suggestions.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (event.key === 'Enter' && activeIndex >= 0) {
      event.preventDefault();
      handlePlaceSelect(suggestions[activeIndex]);
    } else if (event.key === 'Escape') {
      setSuggestions([]);
    }
  };

  const handlePickOnMap = () => {
    const newIsPickingLocation = !isPickingLocation
    setIsPickingLocation(newIsPickingLocation)
    // setting map view if on smaller screen
    setView(newIsPickingLocation ? 'map' : 'list')
  }

  const handleGetLocation = async () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        // Use reverseGeocode from the custom hook
        try {
          const result = await reverseGeocode(latitude, longitude);
          if (result) {
            const { formattedAddress, latitude, longitude } = result;
            onAddressSelect(formattedAddress, latitude, longitude);
          } else {
            alert('Unable to retrieve address from the provided location.');
          }
        } catch (error) {
          console.error('Error during reverse geocoding:', error);
          alert('Failed to fetch the address. Please try again.');
        }
      },
      (error) => {
        console.error('Error fetching location:', error);
        alert('Unable to retrieve your location. Please enable location services and try again.');
      }
    );
  };


  return (
    <div className={`flex flex-col ${className || ''}`}>
      {labeled && <label className="flex items-center text-gray-600 dark:text-gray-300" htmlFor='address'>
        <MapPin className="w-5 h-5 mr-3 text-gray-400 shrink-0" />
        {t('address-label')}
      </label>}
      <div className='flex h-full'>
        <button title={t('position-title')} type='button' className='btn-main rounded-l shrink-0 !px-2 md:!px-4' onClick={handleGetLocation} ><Locate /></button>
        <div className='relative w-full'>
          <input
            ref={inputRef}
            type="text"
            name="address"
            autoComplete="off"
            role="combobox"
            aria-controls="address-suggestions"
            aria-expanded={suggestions.length > 0}
            aria-autocomplete="list"
            defaultValue={defaultValue}
            value={value ? value : undefined}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            onBlur={() => setTimeout(() => setSuggestions([]), 150)}
            placeholder={t('address-placeholder')}
            className={`w-full h-full ${errors?.address ? 'border border-red-500' : 'border-gray-300'}`}
          />
          {suggestions.length > 0 && (
            <ul id="address-suggestions" role="listbox" className="absolute left-0 right-0 top-full z-[1000] mt-1 max-h-64 overflow-y-auto rounded border border-gray-200 dark:border-gray-700 bg-background shadow-lg text-sm">
              {suggestions.map((place, index) => (
                <li
                  key={`${place.formattedAddress}-${index}`}
                  role="option"
                  aria-selected={index === activeIndex}
                  onMouseDown={(e) => { e.preventDefault(); handlePlaceSelect(place); }}
                  className={`flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-green-50 dark:hover:bg-green-900 ${index === activeIndex ? 'bg-green-50 dark:bg-green-900' : ''}`}
                >
                  <MapPin className="w-4 h-4 shrink-0 text-gray-400" />
                  <span>{place.formattedAddress}</span>
                </li>
              ))}
              <li className="px-3 py-1 text-[10px] text-gray-400 text-right">© OpenStreetMap contributors</li>
            </ul>
          )}
        </div>
        {canPickOnMap ?
          <button
            type="button"
            onClick={handlePickOnMap}
            className="!px-2 md:!px-4 btn-main shrink-0 rounded-r md:gap-x-2"
          >
            {isPickingLocation && view === 'map' ? <><PenLine /><span className="hidden md:inline">{t('pick-address')}</span></> : <><MapPinned /><span className="hidden md:inline">{t('pickonmap')}</span></>}
          </button> : null}
      </div>
      {errors?.address && <span className="text-red-500 text-sm">{errors.address}</span>}
    </div>
  );
};

export default AddressAutocomplete;