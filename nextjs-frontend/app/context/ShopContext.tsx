import React, { createContext, useState, useContext } from 'react';
import { Shop, ShopCreatePayload } from '@/lib/types';
import { useShops } from '@/hooks/shops';
import { FrontendApiResponse } from '@/actions/auth';

/* ------------------------------ Shop Context | Types Definitions ------------------------------ */
interface ShopsContextType extends ShopLocationType {
    shops: Shop[];
    selectedShop: Shop | undefined;
    setSelectedShop: (_value: React.SetStateAction<Shop | undefined>) => void;
    handleCreateShop: (_newShop: ShopCreatePayload) => Promise<FrontendApiResponse>;
}

interface LocationData {
    address: string;
    latitude: number;
    longitude: number;
}

interface ShopLocationType {
    isPickingLocation: boolean;
    setIsPickingLocation: (_value: boolean) => void;
    confirmedLocation: boolean;
    setConfirmedLocation: (_value: React.SetStateAction<boolean>) => void;
    location: LocationData;
    setLocation: (_location: LocationData) => void;
    resetLocation: () => void;
}


/* ------------------------------ Shop Context | Main Component ------------------------------ */
const ShopsContext = createContext<ShopsContextType | undefined>(undefined);

export const ShopsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    // default search position; the list and map components read the URL position themselves
    const { shops = [], createShop } = useShops(); // Fetch shops from SWR
    const [selectedShop, setSelectedShop] = useState<Shop | undefined>(undefined);
    // Filter shops based on search and category url queries

    // Shop Location
    const [isPickingLocation, setIsPickingLocation] = useState(false)
    const [confirmedLocation, setConfirmedLocation] = useState(false);

    const [location, setLocationState] = useState<LocationData>({
        address: '',
        latitude: 0,
        longitude: 0
    });

    const setLocation = (newLocation: LocationData) => {
        setLocationState(newLocation);
    };

    const resetLocation = () => {
        setLocationState({
            address: '',
            latitude: 0,
            longitude: 0
        });
    };


    const handleCreateShop = async (newShop: ShopCreatePayload): Promise<FrontendApiResponse> => {
        try {
            // Create shop on the server
            const response = await createShop(newShop);

            if (!response.success && !response.data) {
                return {
                    success: false,
                    errors: {
                        message: response.errors?.message
                    }
                };
            }
            return response
        } catch (error) {
            console.error('Failed to create shop', error);
            return {
                success: false,
                errors: {
                    message: error instanceof Error ? error.message : 'An unknown error occurred',
                }
            };
        }
    };

    const value = {
        shops,
        selectedShop,
        setSelectedShop,
        handleCreateShop,
        location,
        setLocation,
        resetLocation,
        isPickingLocation,
        setIsPickingLocation,
        confirmedLocation,
        setConfirmedLocation
    }

    return <ShopsContext.Provider value={value}>{children}</ShopsContext.Provider>;
};

/* ------------------------------ Shop Context | Custom Hook ------------------------------ */
export const useShopsContext = () => {
    const context = useContext(ShopsContext);
    if (context === undefined) {
        throw new Error('useShopsContext must be used within a ShopsProvider');
    }
    return context;
};