import { routing } from "i18n/routing";
import { UserRegisterPayload, UserUpdatePayload, ProductCreatePayload, ProductUpdatePayload, Shop, ShopCreatePayload, ShopUpdatePayload, ReportCreatePayload } from "./types";
import { useTranslations } from "next-intl";

type PayloadType =
    | UserRegisterPayload
    | UserUpdatePayload
    | ShopCreatePayload
    | ShopUpdatePayload
    | ReportCreatePayload
    | ProductCreatePayload
    | ProductUpdatePayload;

const BASE_BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';

export async function getCsrfToken() {
    // The in-browser demo backend has no CSRF protection to negotiate.
    if (process.env.NEXT_PUBLIC_DEMO_MODE === 'true') return 'demo';

    const csrfResponse = await fetch(`${BASE_BACKEND_URL}/sanctum/csrf-cookie`, {
        method: "GET",
        credentials: "include", // Ensures cookies are sent and received
    });

    if (!csrfResponse.ok) {
        throw new Error("Failed to fetch CSRF token.");
    }

    // Step 2: Extract CSRF token from cookies
    const csrfToken = getCookieValue("XSRF-TOKEN"); // Helper function to parse cookies

    if (!csrfToken) {
        throw new Error("CSRF token not found.");
    }
    return csrfToken;
}

function getCookieValue(cookieName: string): string | null {
    const cookies = document.cookie.split("; ");
    for (const cookie of cookies) {
        const [name, value] = cookie.split("=");
        if (name === cookieName) {
            return decodeURIComponent(value);
        }
    }
    return null;
}


export const capitalize = (s: string | null | undefined): string => (s && s[0].toUpperCase() + s.slice(1)) || "";

export const slugify = (str: string): string =>
    str
        .normalize("NFD") // Normalize accented characters
        .replace(/[\u0300-\u036f]/g, "") // Remove diacritics
        .toLowerCase()
        .trim()
        .replace(/['’]/g, "") // Remove apostrophes
        .replace(/[^a-z0-9-]+/g, "-") // Replace remaining non-alphanumeric characters with hyphens
        .replace(/-+/g, "-"); // Remove duplicate hyphens

/**
 * Sanitize entries in an Object.
 * @param data Object to sanitize data on.
 * @returns Object with empty strings where entry is null or undefined.
 */
export function sanitizeData<T extends Record<string, any>>(data: T): T {
    return Object.fromEntries(Object.entries(data).map(([key, value]) => [key, value ?? ""])) as T;
}

export function cleanFormData(payload: PayloadType, output: FormData) {
    Object.entries(payload).forEach(([key, value]) => {
        if (key === 'new_images' && Array.isArray(value)) {
            // Append files individually
            value.forEach((file, index) => {
                if (file instanceof File) {
                    output.append(`new_images[${index}]`, file);
                } else {
                    console.error(`Invalid file type:`, file);
                }
            });
        } else if (Array.isArray(value)) {
            // Append arrays as indexed fields
            value.forEach((item, index) => output.append(`${key}[${index}]`, item.toString()));
        } else if (value !== null && value !== undefined) {
            // Append simple fields
            output.append(key, value.toString());
        }
    });
}

/**
 * Rounds number to closest multiple of 50 if >= 150, or rounds to closest multiple of 10.
 * @param num takes number as input
 * @returns rounded number
 */
export function customRound(num: number) {
    if (num < 150) {
        return Math.floor(num / 10) * 10; // Round down to the nearest 10
    }
    return Math.floor(num / 50) * 50; // Round down to the nearest 50
}

/**
 * Get slug from selected item and update url with it.
 */
export function slugUrl(locale: string, shop: Shop): string {
    const slug = slugify(shop.name)
    return `/${locale}/shops/${shop.id}/${slug}`;
}



export function isValidRootRoute(pathname: string): boolean {
    // public routes
    const allowedRoutes = ["shops", "profile", "login", "register"];

    // Check if the first segment of the pathname matches allowed routes
    const firstSegment = pathname.split("/")[1];
    return allowedRoutes.includes(firstSegment);
}

/**
 * returns localized route from base route in i18n pathnames defined object.
 * @param pathname base route.
 * @param locale destination localized route.
 * @returns 
 */
export function getLocalizedRoute(pathname: string, locale: string): string | undefined {
    // Check if the pathname exists in the routing pathnames
    const localizedPathname = Object.hasOwn(routing.pathnames, pathname)
        ? routing.pathnames[pathname as keyof typeof routing.pathnames]
        : undefined;

    // If it's an object, return the localized route; otherwise, return the direct string path
    if (typeof localizedPathname === 'object') {
        return localizedPathname[locale as keyof typeof localizedPathname];
    }
    return localizedPathname;
}

/**
 * Returns localized array of object to be used in SelectGroup.
 * @param dict Dictionary from consts.ts.
 * @param t next-intl translation object.
 * @param format value, text format (default) or `db`: id, name format.
 * @returns Array of object with `value` and `text` keys.
 */
export function translateDict(dict: { [key: number | string]: string }, t: ReturnType<typeof useTranslations>, format?: string) {
    if (format === 'db') {
        return Object.keys(dict).map((key) => ({
            id: parseInt(key), // or parseInt(key) if you want the ID as a number
            name: t(dict[parseInt(key)]), // Translate the string associated with the ID
        }));
    }

    return Object.keys(dict).map((key) => ({
        value: key, // or parseInt(key) if you want the ID as a number
        text: t(dict[key]), // Translate the string associated with the ID
    }));
}

// image upload related
export const generateUniqueId = (): string => {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
};

/**
 * Creates a thumbnail of an image for preview in ImageUploader component.
 * @param file Image file to create a preview from.
 * @returns the thumbnail.
 */
export const createImagePreview = (file: File): Promise<string> => {
    return new Promise(resolve => {
        const reader = new FileReader();
        reader.onloadend = () => {
            resolve(reader.result as string);
        };
        reader.readAsDataURL(file);
    });
};


