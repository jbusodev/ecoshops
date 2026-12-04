import { Shop } from '@/lib/types';
import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';

export interface Profile {
    politeness: string;
    lastname: string;
    firstname: string;
    email: string;
    address: string;
    state: string;
    city: string;
    company: string;
    country: string;
    zip: string;
    phone: string;
    shops: Shop[];
    id: number;
    email_verified_at?: Date;
    locale: string;
}

interface ProfileContextProps {
    profile: Profile | null;
    setProfile: React.Dispatch<React.SetStateAction<Profile | null>>;
    updateProfile: (_updatedData: Profile) => void;
}

const ProfileContext = createContext<ProfileContextProps | undefined>(undefined);

export const useProfile = (): ProfileContextProps => {
    const context = useContext(ProfileContext);
    if (!context) {
        throw new Error('useProfile must be used within a ProfileProvider');
    }
    return context;
};

interface ProfileProviderProps {
    children: ReactNode;
    initialProfile: Profile | null;
}

export const ProfileProvider: React.FC<ProfileProviderProps> = ({ children }) => {
    const [profile, setProfile] = useState<Profile | null>(null);

    const updateProfile = useCallback(
        (updatedData: Profile) => {
            setProfile((prevProfile) => ({
                ...prevProfile,
                ...updatedData,
            }));
        },
        [setProfile]
    );

    return (
        <ProfileContext.Provider value={{ profile, setProfile, updateProfile }}>
            {children}
        </ProfileContext.Provider>
    );
};
