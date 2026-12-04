import useSWR from 'swr'
import axios from '@/lib/axios'
import { useEffect } from 'react'
import { useRouter } from 'i18n/routing'
import { AuthProps, AuthResponse, UserRegisterPayload, UserUpdatePayload, PasswordResetPayload } from '@/lib/types'
import { UserLoginPayload } from '@/lib/types'
import { getCsrfToken } from '@/lib/utils'
import { deleteCookies } from '@/actions/auth'

export const useAuth = ({ middleware, redirectIfAuthenticated }: AuthProps = {} as AuthProps): AuthResponse => {
    const router = useRouter()

    const { data: { authenticated, user }, error, mutate, isLoading } = useSWR('/web/auth/session', () =>
        axios
            .post('/web/auth/session')
            .then(res => res.data)
            .catch(error => {
                if (error.response?.status !== 409) throw error
                router.push('/login')
            }),
        { fallbackData: { authenticated: false, user: null } }
    )

    const csrf = getCsrfToken

    /** ------------------------------------------------
    * Auth routes
    * -------------------------------------------------- */

    const register = async (formData: UserRegisterPayload) => {
        try {
            const response = await axios.post('/web/auth/register', formData, {
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                },
            })
            const apiResponse = response.data;

            if (!apiResponse.success) {
                return { success: false, errors: { message: apiResponse.message }, data: [] }
            }
            mutate()
            return { success: true };
        } catch (error: any) {
            if (error && error.response) {
                // Extract response data if the error is from the server
                return {
                    success: false,
                    errors: { message: error.response.data.message || "An unexpected error occurred." },
                    data: error.response.data.data || [],
                };
            }

            // Handle unexpected network errors
            return {
                success: false,
                message: "A network error occurred. Please try again.",
            };
        }
    }

    const login = async (formData: UserLoginPayload) => {
        await csrf()

        try {
            const response = await axios.post('/web/auth/login', formData, {
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                },
            })
            const apiResponse = response.data;

            if (!apiResponse.success) {
                return { success: false, errors: { message: apiResponse.message }, data: [] }
            }
            mutate()
            return { success: true };
        } catch (error: any) {
            console.error("Error in login:", error);
            if (error && error.response) {
            // Extract response data if the error is from the server
                return {
                    success: false,
                    errors: { message: error.response.data.message || "An unexpected error occurred." },
                    data: error.response.data.data || [],
                };
            }

            // Handle unexpected network errors
            return {
                success: false,
                message: "A network error occurred. Please try again.",
            };
        }
    }

    const logout = async () => {
        await csrf()
        if (!error) {
            await axios.post('/web/auth/logout')
            // call next server action to clear session cookies
            mutate({ authenticated: false, user: null })
            await deleteCookies()
        }
        // window.location.pathname = '/login'
    }

    /* ------------------------------------------------
     * Email & Password Related
     * ------------------------------------------------ */
    const forgotPassword = async (formData: { email: string }) => {
        try {
            const response = await axios.post('/api/password/email', formData, {
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                },
            })
            const apiResponse = response.data;

            if (!apiResponse.success) {
                return { success: false, errors: { message: apiResponse.message }, data: [] }
            }
            return { success: true };
        } catch (error: any) {
            if (error && error.response) {
                // Extract response data if the error is from the server
                return {
                    success: false,
                    errors: { message: error.response.data.message || "An unexpected error occurred." },
                    data: error.response.data.data || [],
                };
            }

            // Handle unexpected network errors
            return {
                success: false,
                message: "A network error occurred. Please try again.",
            };
        }
    }

    const resetPassword = async (formData: PasswordResetPayload) => {
        await csrf()

        try {
            const response = await axios.post('/web/password/reset', formData, {
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                },
            })
            const apiResponse = response.data;
            if (!apiResponse.success) {
                return { success: false, errors: { message: apiResponse.message } }
            }
            return apiResponse;
        } catch (error: any) {
            return { success: false, errors: error.response.data.errors }
        }
    }

    const resendEmailVerification = async () => {
        await csrf()

        try {
            const response = await axios.post('/web/email/resend', {
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                },
            })
            const apiResponse = response.data;

            if (!apiResponse.success) {
                return { success: false, message: apiResponse.message, data: [] }
            }

            return apiResponse;
        } catch (error) {
            console.error("Error in sending new verification email:", error);
            return {
                success: false,
                errors: { message: "An unexpected error occured. Please try again." },
            };
        }
    }

    const verifyEmail = async (id: string, hash: string, expires: string, signature: string) => {
        try {
            const verifyUrl = `/api/email/verify/${id}/${hash}?expires=${expires}&signature=${signature}`
            const response = await axios.post(verifyUrl)
            const apiResponse = response.data;

            if (!apiResponse.success) {
                return { success: false, message: apiResponse.message, data: [] }
            }

            return apiResponse;
        } catch (error) {
            console.error("Error in sending new verification email:", error);
            return {
                success: false,
                errors: { message: "An unexpected error occured. Please try again." },
            };
        }
    }

    /** ------------------------------------------------
    * Profile routes
    * -------------------------------------------------- */

    const updateUser = async (updatedProfile: UserUpdatePayload) => {
        await csrf()

        try {
            const response = await axios.patch('/web/profile/edit', updatedProfile);
            mutate();
            return response.data;
        } catch (error) {
            console.error('Error updating profile:', error);
            return { success: false, errors: error || {} };
        }
    };

    const updateLocale = async (locale: { locale: string }) => {
        await csrf()

        try {
            const response = await axios.patch('/web/profile/locale', locale);
            mutate();
            return response.data;
        } catch (error: any) {
            console.error('Error updating locale:', error);
            return {
                success: false,
                errors: {
                    message: error?.response?.message || ''
                }
            };

        }
    };

    const deleteUser = async () => {
        await csrf()

        try {
            await axios.delete('/web/profile/delete');
            mutate({ authenticated: false, user: null }, false); // Clear profile data
            await deleteCookies()
        } catch (error: any) {
            console.error('Error deleting profile:', error);
            return;
        }
    };

    useEffect(() => {
        // read in the effect (not with useSearchParams) so pages can be pre-rendered statically
        const searchParamsClone = new URLSearchParams(window.location.search)

        if (middleware === 'guest' && redirectIfAuthenticated && user) {
            router.push({ pathname: redirectIfAuthenticated, query: Object.fromEntries(searchParamsClone) })
        }

        if (middleware === 'auth' && user && !user.email_verified_at) {
            router.push({ pathname: '/profile', query: Object.fromEntries(searchParamsClone) })
        }

        if (middleware === 'auth' && error) logout()
    }, [user, error])

    return {
        authenticated,
        user,
        isLoading,
        register,
        login,
        logout,
        forgotPassword,
        resetPassword,
        resendEmailVerification,
        verifyEmail,
        updateUser,
        updateLocale,
        deleteUser
    }
}