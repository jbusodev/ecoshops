import axios from '@/lib/axios';
import { PasswordResetPayload } from '@/lib/types';

export type FrontendApiResponse = {
    success: boolean;
    message?: string; // Optional because it may not always be present
    errors?: {
        message?: string;
    };
    data?: any; // Adjust this based on the actual structure of `data`
};

/** Session cookies are handled by the backend; nothing to clear in the static build. */
export async function deleteCookies() { }

async function post(url: string, data: object): Promise<FrontendApiResponse> {
    try {
        const { data: apiResponse } = await axios.post(url, data);
        return { success: true, message: apiResponse.message, data: apiResponse.data };
    } catch (error: any) {
        return {
            success: false,
            errors: { message: error?.response?.data?.message || 'An unexpected error occured. Please try again.' },
        };
    }
}

/** Sends a reset password link to the user. */
export async function password_resend(formData: { email: string }): Promise<FrontendApiResponse> {
    return post('/api/password/email', { email: formData.email });
}

/** Resets the password with the token received by email. */
export async function password_reset(formData: PasswordResetPayload): Promise<FrontendApiResponse> {
    return post('/web/password/reset', { ...formData, email: decodeURI(formData.email) });
}
