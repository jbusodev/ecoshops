import useSWRInfinite from 'swr/infinite';
import useSWR, { mutate as globalMutate } from 'swr';
import { ShopCreatePayload, ShopUpdatePayload, ReportCreatePayload, Shop, PaginateResponse, ProductCreatePayload, ProductUpdatePayload } from '@/lib/types';
import axios from '@/lib/axios';
import { cleanFormData, getCsrfToken } from '@/lib/utils';
import { INIT_LATITUDE, INIT_LONGITUDE } from '@/lib/consts';
import { useCallback, useMemo } from 'react';

export const useShops = (latitude: number = INIT_LATITUDE, longitude: number = INIT_LONGITUDE, id: number = 0, searchTerm: string = '', categoryId: string = '') => {
    const validLat = isNaN(latitude) ? INIT_LATITUDE : latitude;
    const validLng = isNaN(longitude) ? INIT_LONGITUDE : longitude;
    const coordinates = `/${validLat}/${validLng}`;



    // Construct query parameters
    const buildQueryString = useCallback(() => {
        const params = new URLSearchParams();

        if (searchTerm) {
            params.append('search', searchTerm);
        }

        if (categoryId) {
            params.append('category', categoryId);
        }
        // additional filters...

        return params.toString() ? `?${params.toString()}` : '';
    }, [searchTerm, categoryId]);

    // Function to generate the SWR key for each page
    const getKey = (pageIndex: number, previousPageData: PaginateResponse | null) => {
        if (previousPageData && !previousPageData.data.length) return null; // End of pagination

        const baseQuery = buildQueryString();

        // First page
        if (pageIndex === 0) return `/api/shops${coordinates}${baseQuery}`;

        const separator = baseQuery ? '&' : '?';
        return `/api/shops${coordinates}${baseQuery}${separator}page=${pageIndex + 1}`; // API endpoint for paginated data
    };

    // Fetcher function
    const fetcher = async (url: string) => {
        const response = await axios.get<PaginateResponse>(url);
        return response.data;
    };

    // SWRInfinite hook for paginated data fetching
    const { data, error, isLoading, isValidating, mutate, size, setSize } = useSWRInfinite<PaginateResponse>(
        getKey,
        fetcher,
        {
            revalidateFirstPage: false, // Avoid re-fetching the first page unnecessarily
            keepPreviousData: true, // Keep previous pages in cache while fetching new ones
        }
    );

    // Flatten the paginated data into a single array
    const shops = useMemo(() => {
        const all = data?.flatMap((page) => page.data) ?? [];

        // Deduplicate based on ID
        const unique = all.filter(
            (shop, index, self) => index === self.findIndex((s) => s && s.id === shop.id)
        ) ?? [];

        return unique;
    }, [data]);

    // Get pagination metadata from the latest response
    const paginationMeta = data && data.length > 0
        ? {
            current_page: data[data.length - 1].current_page,
            last_page: data[data.length - 1].last_page,
            total: data[data.length - 1].total,
            per_page: data[data.length - 1].per_page,
        }
        : { current_page: 0, last_page: 0, total: 0, per_page: 0 };

    // Function to load more shops (increase page size)
    const loadMoreShops = () => {
        if (!isLoading && !isValidating && paginationMeta.current_page < paginationMeta.last_page) {
            setSize(size + 1);
        }
    };

    // Function to search shops (resets pagination)
    const searchShops = (_newSearchTerm: string, _newCategoryId?: string) => {
        // Reset the SWR cache and pagination for new search
        setSize(1);
        return mutate();
    };

    const shopFetcher = async (url: string) => {
        const response = await axios.get<Shop>(url);
        return response.data;
    };

    const { data: shop, mutate: mutateShop } = useSWR<Shop>(id && coordinates ? `/web/shops/${id}${coordinates}` : null, shopFetcher)

	/* -------------------------------------------------------------------------------------------------------
    * Shop CRUD OPERATIONS
    * -------------------------------------------------------------------------------------------------------- */
    const csrf = getCsrfToken;

    const revalidateShopDetails = () =>
        globalMutate((key) => typeof key === 'string' && key.startsWith('/web/shops/'));

    const createShop = async (newShop: ShopCreatePayload) => {
        await csrf();
        try {
            const formData = new FormData();
            cleanFormData(newShop, formData);
            const response = await axios.post('/web/shops', formData);
            const apiResponse = response.data;

            if (!apiResponse.success) {
                return { success: false, errors: { message: apiResponse.message }, data: [] }
            }
            mutate(data, false);
            mutate()

            return { success: true };
        } catch (error: any) {
            console.error("Error in Shop CREATE:", error);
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
    };

    const readShop = async (shopId: number): Promise<Shop | null> => {
        if (!shopId) {
            return null;
        }
        try {
            const response = await axios.get(`/web/shops/${shopId}${coordinates}`);
            return response.data;
        } catch (error: any) {
            if (error.response) {
                console.error('Error reading shop:', JSON.stringify(error.response.data));
                return null;
            }
            return null;
        }
    }

    const updateShop = async (shopId: number, updatedShop: ShopUpdatePayload) => {
        if (!shopId) {
            return {
                success: false,
                errors: { message: "No shop found" }
            };
        }
        await csrf();
        try {
            const formData = new FormData();
            cleanFormData(updatedShop, formData);
            formData.append('_method', 'PATCH');
            const response = await axios.post(`/web/shops/${shopId}${coordinates}`, formData);
            const apiResponse = response.data;

            if (!apiResponse.success) {
                return { success: false, errors: { message: apiResponse.message }, data: [] }
            }
            mutate(data, false);
            mutate()
            mutateShop(apiResponse.data)
            return apiResponse
        } catch (error: any) {
            console.error("Error in Shop UPDATE:", error);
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
    };

    const deleteShop = async (shopId: number) => {
        await csrf();
        try {
            const response = await axios.delete(`/web/shops/${shopId}`);
            const apiResponse = response.data;

            if (!apiResponse.success) {
                return { success: false, errors: { message: apiResponse.message }, data: [] }
            }
            mutate()
            return { success: true };
        } catch (error: any) {
            console.error("Error in Shop DELETE:", error);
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
    };

    const reportShop = async (shopId: number, report: ReportCreatePayload) => {
        await csrf();
        try {
            const formData = new FormData();
            cleanFormData(report, formData);
            const response = await axios.post(`/web/shops/${shopId}/report`, formData);
            return response.data;
        } catch (error: any) {
            if (error.response) {
                console.error('Error reporting shop:', JSON.stringify(error.response.data));
                return { success: false, errors: error || {} };
            }
            return { success: false, errors: { message: "Network error." } };
        }
    };

    const claimShop = async (shopId: number, userId: number) => {
        await csrf();
        try {
            const response = await axios.patch(`/web/shops/${shopId}/owner`, { user_id: userId });
            const apiResponse = response.data;
            mutate(data, false);
            mutate()
            mutateShop(apiResponse.data)
            return response.data;
        } catch (error: any) {
            if (error.response) {
                console.error('Error claiming shop:', JSON.stringify(error.response.data));
                return { success: false, errors: error || {} };
            }
            return { success: false, errors: { message: "Network error." } };
        }
    };

    const unclaimShop = async (shopId: number) => {
        await csrf();
        try {
            const response = await axios.patch(`/web/shops/${shopId}/unclaim`);
            const apiResponse = response.data;
            mutate(data, false);
            mutate();
            mutateShop(apiResponse.data)
            return apiResponse;
        } catch (error: any) {
            if (error.response) {
                console.error('Error unclaiming shop:', JSON.stringify(error.response.data));
                return { success: false, errors: error || {} };
            }
            return { success: false, errors: { message: "Network error." } };
        }
    };


    /* 
    * ------------------------------------------------------------------------------------------------------ 
    * Products CRUD operations
    * ------------------------------------------------------------------------------------------------------ */
    const createProduct = async (newProduct: ProductCreatePayload) => {
        await csrf();
        try {
            const formData = new FormData();
            cleanFormData(newProduct, formData)

            const response = await axios.post('/web/products', formData);
            // Revalidate the shop list and every cached shop detail (the caller may not know the shop id)
            mutate();
            revalidateShopDetails();

            return response.data;
        } catch (error: any) {
            console.error("Error in Shop CREATE:", error);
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
    };

    const updateProduct = async (productId: number, newProduct: ProductUpdatePayload) => {
        await csrf();
        try {
            // preparing newProduct payload
            const formData = new FormData();
            formData.append('_method', 'PATCH');
            Object.entries(newProduct).forEach(([key, value]) => {
                if (Array.isArray(value)) {
                    value.forEach((item, index) => {
                        if (item instanceof File) {
                            formData.append(`${key}[${index}]`, item);
                        } else {
                            formData.append(`${key}[${index}]`, item.toString());
                        }
                    });
                } else if (value !== null && value !== undefined) {
                    // adjusting value for 'available' because form does not accept 0 and 0 in db is out of stock
                    const adjustedValue = key === 'available' && typeof value === 'number' ? value - 1 : value;
                    formData.append(key, adjustedValue.toString());
                }
            });

            const response = await axios.post(`/web/products/${productId}`, formData); // laravel only accepts POST method with specific _method in payload for distinction

            // Revalidate the shop list and every cached shop detail (the caller may not know the shop id)
            mutate();
            revalidateShopDetails();

            return response.data;
        } catch (error: any) {
            console.error("Error in Shop UPDATE:", error);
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
    };

    const deleteProduct = async (productId: number) => {
        await csrf();
        try {
            const formData = new FormData();
            formData.append('_method', 'DELETE'); // Laravel requires this format

            const response = await axios.post(`/web/products/${productId}`, formData);

            // Revalidate the shop list and every cached shop detail (the caller may not know the shop id)
            mutate();
            revalidateShopDetails();

            return response.data;
        } catch (error: any) {
            console.error("Error in Shop DELETE:", error);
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
    };

    return {
        shops,
        shop,
        error,
        isLoading,
        isValidating,
        paginationMeta,
        hasMore: paginationMeta.current_page < paginationMeta.last_page,
        setSize,
        loadMoreShops,
        searchShops,
        createShop,
        readShop,
        updateShop,
        deleteShop,
        reportShop,
        claimShop,
        unclaimShop,
        createProduct,
        updateProduct,
        deleteProduct
    };
};