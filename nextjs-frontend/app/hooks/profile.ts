import useSWR from 'swr';
import axios from '@/lib/axios';
import { UserUpdatePayload } from '@/lib/types';

export const useProfile = () => {
    const { data: profile, error, mutate } = useSWR('/api/profile', () =>
        axios.get('/api/profile').then(res => res.data)
    );

    const updateProfile = async (updatedProfile: UserUpdatePayload) => {
        try {
            const response = await axios.patch('/profile/edit', updatedProfile);
            mutate();
            return response.data;
        } catch (error) {
            console.error('Error updating profile:', error);
            return { success: false, errors: error || {} };
        }
    };

    const updateLocale = async (locale: string) => {
        try {
            const response = await axios.patch('/profile/locale', { locale });
            mutate();
            return response.data;
        } catch (error) {
            console.error('Error updating locale:', error);
            return { success: false, errors: error || {} };
        }
    };

    const deleteProfile = async () => {
        try {
            const response = await axios.delete('/profile/delete');
            mutate(null, false); // Clear profile data
            return response.data;
        } catch (error) {
            console.error('Error deleting profile:', error);
            return { success: false, errors: error || {} };
        }
    };

    return {
        profile,
        error,
        updateProfile,
        updateLocale,
        deleteProfile,
    };
};