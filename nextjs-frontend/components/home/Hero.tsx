'use client'
import React, { useState } from 'react';
import AddressAutocomplete from '../shops/AddressAutocomplete';
import { useGeocoder } from '@/hooks/useGeocoding';
import { Search as SearchIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';

interface initialUserLocation {
    address: string;
    latitude: number | null;
    longitude: number | null;
}

export default function Hero() {
    const t = useTranslations('HomePage')
    const locale = useLocale()

    const router = useRouter()
    const { geocodeAddress } = useGeocoder()
    const [address, setAddress] = useState('');
    const [userLocation, setUserLocation] = useState<initialUserLocation>({
        address: '',
        latitude: null,
        longitude: null,
    })
    const [errors, setErrors] = useState({ address: '' })

    const handleAddressSelect = async (address: string, _lat: number, _lng: number) => {
        // get location from address and setLocation in context for GMap Pin
        try {
            const geocodedResult = await geocodeAddress(address);

            if (geocodedResult) {
                setAddress(geocodedResult.formattedAddress)
                // Optionally update location context
                setUserLocation({
                    address: geocodedResult.formattedAddress,
                    latitude: geocodedResult.latitude,
                    longitude: geocodedResult.longitude
                });
            }
        } catch (error) {
            console.error('Geocoding error:', error);
        }
    }

    const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = event.target;
        setAddress(value);
        setErrors(prev => ({
            ...prev,
            [name]: ''
        }))
    };

    const handleShops = () => {
        // sets userLocation in sessionStorage and redirects to shops page
        if (userLocation.latitude && userLocation.longitude) {
            sessionStorage.setItem('userLocation', JSON.stringify(userLocation))
            router.push(`/${locale}/shops?lat=${userLocation.latitude}&lng=${userLocation.longitude}`)
        } else {
            router.push(`/${locale}/shops`)
        }
    }

    return (
        <div className="relative flex items-center">
            <div className="absolute inset-0 z-0">
                <img
                    src="https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&q=80"
                    alt="Farmers Market"
                    className="w-full h-full object-cover brightness-50"
                />
            </div>
            <div className="container min-h-[50vh] mx-auto p-4 z-10 flex items-center">
                <div className="max-w-3xl min-h-[400px] gap-2 md:gap-0 flex flex-col justify-evenly">
                    <h1 className="text-5xl md:text-6xl font-bold text-white">
                        {t('title')}
                    </h1>
                    <p className="text-xl text-gray-200">
                        {t('cta')}
                    </p>
                    <div>
                        <div className="flex flex-col sm:flex-row gap-4 min-h-16">
                            <AddressAutocomplete className='flex-1' canPickOnMap={false} onAddressSelect={handleAddressSelect} value={address} onChange={handleChange} errors={errors} />
                            <button type='button' className='btn-main gap-x-2 rounded-md' onClick={handleShops} ><SearchIcon /><span className='hidden md:block'>{t('toshops')}</span></button>
                        </div>
                        <span className='text-white'>{t('addressNotice')}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}