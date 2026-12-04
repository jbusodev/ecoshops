import { useState, useCallback } from 'react';
import { COUNTRIES } from '@/lib/consts';

/**
 * Geocoding with Photon (https://photon.komoot.io), an open-source geocoder built on
 * OpenStreetMap data. It needs no API key, which suits a static demo; for production traffic,
 * self-host Photon/Nominatim or use a commercial provider.
 */
const PHOTON_URL = 'https://photon.komoot.io';

export interface GeocodingResult {
    latitude: number;
    longitude: number;
    /** `Street 1, 2000 City, Country`, the format the shop forms parse. */
    formattedAddress: string;
}

interface PhotonFeature {
    geometry: { coordinates: [number, number] };
    properties: {
        name?: string;
        street?: string;
        housenumber?: string;
        postcode?: string;
        city?: string;
        town?: string;
        village?: string;
        district?: string;
        state?: string;
        country?: string;
        countrycode?: string;
    };
}

/** ISO 3166-1 alpha-2 → id used in `COUNTRIES` (whose names the forms expect). */
const ISO2_TO_COUNTRY_ID: Record<string, string> = {
    CH: 'CHE', AT: 'AUT', DE: 'DEU', FR: 'FRA', IT: 'ITA', BE: 'BEL', LU: 'LUX', MC: 'MCO', LI: 'LCH', ES: 'ESP', PT: 'POR',
};

function countryName(feature: PhotonFeature) {
    const id = ISO2_TO_COUNTRY_ID[(feature.properties.countrycode || '').toUpperCase()];
    return COUNTRIES.find((c) => c.id === id)?.name || feature.properties.country || '';
}

export function formatFeature(feature: PhotonFeature): GeocodingResult {
    const p = feature.properties;
    const street = [p.street || p.name, p.housenumber].filter(Boolean).join(' ');
    const city = p.city || p.town || p.village || p.district || '';
    const locality = [p.postcode, city].filter(Boolean).join(' ');
    const formattedAddress = [street, locality, countryName(feature)].filter(Boolean).join(', ');
    const [longitude, latitude] = feature.geometry.coordinates;
    return { latitude, longitude, formattedAddress };
}

function photonLang() {
    const lang = typeof document !== 'undefined' ? document.documentElement.lang : 'fr';
    return ['fr', 'en', 'de'].includes(lang) ? lang : 'default';
}

/** Address suggestions while typing, biased towards a position. */
export async function searchAddresses(query: string, near?: { lat: number; lng: number }, limit = 5): Promise<GeocodingResult[]> {
    if (query.trim().length < 3) return [];
    const params = new URLSearchParams({ q: query, limit: String(limit), lang: photonLang() });
    if (near) {
        params.set('lat', String(near.lat));
        params.set('lon', String(near.lng));
    }
    const response = await fetch(`${PHOTON_URL}/api/?${params}`);
    if (!response.ok) throw new Error(`Geocoding failed: ${response.status}`);
    const data: { features: PhotonFeature[] } = await response.json();
    return data.features.map(formatFeature);
}

export const useGeocoder = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    /**
     * Returns geographic coordinates from address
     * @param address - Address.
     */
    const geocodeAddress = useCallback(async (address: string): Promise<GeocodingResult | null> => {
        if (!address) return null;
        setIsLoading(true);
        setError(null);
        try {
            const [first] = await searchAddresses(address, undefined, 1);
            if (!first) throw new Error('Geocoding failed: no result');
            return first;
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unknown geocoding error');
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    /**
     * Gets geographic location from map coordinates
     * @param lat latitude.
     * @param lng longitude.
     */
    const reverseGeocode = useCallback(async (lat: number, lng: number): Promise<GeocodingResult | null> => {
        if (!lat || !lng) return null;
        setIsLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams({ lat: String(lat), lon: String(lng), lang: photonLang() });
            const response = await fetch(`${PHOTON_URL}/reverse?${params}`);
            if (!response.ok) throw new Error(`Reverse geocoding failed: ${response.status}`);
            const data: { features: PhotonFeature[] } = await response.json();
            if (!data.features.length) throw new Error('Reverse geocoding failed: no result');
            // keep the clicked position, only the address comes from the geocoder
            return { ...formatFeature(data.features[0]), latitude: lat, longitude: lng };
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unknown geocoding error');
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    return {
        geocodeAddress,
        reverseGeocode,
        isLoading,
        error
    };
};
