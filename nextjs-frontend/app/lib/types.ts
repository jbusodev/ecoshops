import { FrontendApiResponse } from "@/actions/auth";
import { Profile } from "@/context/ProfileContext";
import { routing } from "i18n/routing";
import { useTranslations } from "next-intl";

export type TFunction = ReturnType<typeof useTranslations>

// INCOMING Database Types

/** Minimum required properties to CREATE a shop. */
interface BaseShop {
    name: string;
    description: string;
    status: number;
    address: string;
    latitude: number;
    longitude: number;
    state: string;
    city: string;
    zip: string;
    country: string;
}

/** Shop type with all properties. */
export interface Shop extends BaseShop {
    id: number;
    openingTime: string | null;
    label: string | null;
    phone: string;
    website: string | null;
    created_at: Date;
    updated_at: Date;
    type_id: number;
    user_id: number | null;
    distance: number;
    images: Image[];
    created_by: Profile | null;
    type: {
        id: number;
        name: string;
    } | null;
    categories: Category[];
    categories_ids: number[];
    products: Product[];
}

/** Expected Payload type to CREATE a Shop. */
export type ShopCreatePayload = Omit<Shop, 'id' | 'created_at' | 'updated_at' | 'distance' | 'type' | 'images' | 'created_by' | 'createdBy' | 'products' | 'categories'> & {
    type_id: number | null;
    user_id?: number | null;
    openingTime?: string | null;
    label?: string | null;
    phone: string;
    website?: string | null;
    new_images?: File[];
}

/** Expected Payload type to UPDATE a Shop. */
export type ShopUpdatePayload = ShopCreatePayload & {
    new_images?: File[];
    deleted_images_ids?: string[]
};

/** Shop Report types. */
interface BaseReport {
    reason: 'impersonification' | 'fake' | 'other';
    comment?: string | null;
}

/** Shop Report - other */
export interface Report extends BaseReport {
    id: number;
    sent_by?: User | null;
    shop_id: number;
    created_at: Date;
    updated_at: Date;
}

export type ReportCreatePayload = {
    reason: 'impersonification' | 'fake' | 'other' | null;
    comment?: string;
} & Omit<Report, 'id' | 'sent_by' | 'created_at' | 'updated_at'>;

/** Incoming CRIF Shop types. */
export interface CRIFShop {
    companyName: string;
    postalAddress: {
        name: string;
        city: string;
        country: string;
        houseNumber: string;
        regionCode: string;
        street: string;
        zip: string;
    }
}

/** Base database Image. */
interface BaseImage {
    original_name: string;
    imageNumber: number;
}

/** Image type processed by `ImageUploader` component. */
export interface ImageFile {
    id: string;
    file: File;
    preview: string;
}

/** Expected Image payload to UPLOAD an image to DB. */
export type ImagePayload = ImageFile & BaseImage

// images received from backend
export interface Image extends BaseImage {
    id: string;
    url: string;
    file_path: string;
    shop_id: number | null;
    category_id: number | null;
    product_id: number | null;
    user_id: number | null;
}

/** Minimum Product properties of a Product. */
export interface BaseProduct {
    name: string;
    description: string;
    unit: string;
    price_min?: number | string;
    price_max?: number | string;
    available: number;
    images: Image[];
    shop_id: number | null;
}

/** Product types with all properties. */
export type Product = BaseProduct & {
    id: number;
    created_at: Date;
    updated_at: Date | null;
}

/** Expected Payload to CREATE a Product. */
export type ProductCreatePayload = Omit<BaseProduct, 'images' | 'id' | 'created_at' | 'updated_at'> & {
    new_images?: File[];
}

/** Expected Payload to UPDATE a product. */
export type ProductUpdatePayload = Omit<BaseProduct, 'images'> & {
    new_images?: File[];
    deleted_images_ids?: string[];
}

/** Base database type. I.e. Shop type, category */
export interface DatabaseItem {
    id: number;
    name: string;
}

export type Type = DatabaseItem

export type Category = DatabaseItem

// Backend API Call Types
export interface Link {
    url: string | null,
    label: string,
    active: boolean
}

// Laravel pagination response types
export interface PaginateResponse {
    current_page: number;
    data: Shop[];
    first_page_url: string;
    from: number | null;
    last_page: number;
    last_page_url: string;
    links: Link[] | null;
    next_page_url: string;
    path: string | null;
    per_page: number;
    prev_page_url: string;
    to: number;
    total: number;
}

interface BaseUser {
    politeness: string;
    lastname: string;
    firstname: string;
    company: string | null;
    address: string | null;
    state: string | null;
    country: string | null;
    zip: string | null;
    city: string | null;
    phone: string | null;
    locale: string;
}

/** Expected properties to READ a User. */
export interface User extends BaseUser {
    id?: number;
    email: string;
    email_verified_at?: Date;
    created_at?: Date;
    updated_at?: Date;
    shops?: Shop[];
}

/** Expected Payload to CREATE a User. */
export type UserRegisterPayload = BaseUser & {
    email: string;
    password: string;
    password_confirmation: string;
}

export type UserLoginPayload = {
    email: string;
    password: string;
    remember?: boolean;
}

/** Expected Payload to UPDATE a User. */
export type UserUpdatePayload = Omit<Profile, 'id' | 'email' | 'shops' | 'locale'> & {
    image?: ImagePayload;
}

export type PasswordResetPayload = {
    email: string;
    password: string;
    password_confirmation: string;
    token: string;
}

// Laravel API response types
export interface AuthApiResponse<T = User> {
    access_token: string;
    max_age: number;
    refresh_token: string;
    user: T;
}

export type SessionApiResponse = {
    authenticated: boolean;
    user: User | null;
}

export interface ApiResponse<T = Shop | Shop[] | PaginateResponse | Category | Product | User | Report> {
    success: boolean;
    data: T | AuthApiResponse | SessionApiResponse | null;
    message: string;
}

/* ---------------------------------------- Client-side Auth Types ----------------------------------------------- */

export interface AuthProps {
    middleware?: 'auth' | 'guest'
    redirectIfAuthenticated?: keyof typeof routing.pathnames
}

export interface AuthResponse {
    authenticated: boolean
    user: Profile | null
    /** true until the session request has answered (user is null meanwhile) */
    isLoading: boolean
    register: (_formData: UserRegisterPayload) => Promise<FrontendApiResponse>
    login: (_formData: UserLoginPayload) => Promise<FrontendApiResponse>
    logout: () => Promise<void>
    forgotPassword: (_formData: { email: string }) => Promise<FrontendApiResponse>
    resetPassword: (_formData: PasswordResetPayload) => Promise<FrontendApiResponse>
    resendEmailVerification: () => Promise<void>
    verifyEmail: (_id: string, _hash: string, _expires: string, _signature: string) => Promise<FrontendApiResponse>
    updateUser: (_formData: UserUpdatePayload) => Promise<FrontendApiResponse>
    updateLocale: (_locale: { locale: string }) => Promise<FrontendApiResponse>
    deleteUser: () => Promise<void>
}

export interface RegisterProps {
    setErrors?: (_errors: any) => void
    setMessage?: (_message: string) => void
    formData: UserRegisterPayload
    [key: string]: any
}

export interface LoginProps {
    setErrors?: (_errors: any) => void
    setMessage?: (_message: string) => void
    formData: UserLoginPayload
    [key: string]: any
}

export interface ForgotPasswordProps {
    setErrors?: (_errors: any) => void
    setMessage?: (_message: string) => void
    email: string
}

export interface ResetPasswordProps {
    setErrors?: (_errors: any) => void
    setMessage?: (_message: string) => void
    formData: { email: string, password: string, password_confirmation: string }
    [key: string]: any
}