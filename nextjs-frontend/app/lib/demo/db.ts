/**
 * In-browser demo database, persisted in localStorage.
 *
 * It replaces the Laravel + MySQL backend when the app is deployed as a static
 * site: each visitor gets their own copy of the seed data and can register,
 * log in, add shops and products, etc. without anything leaving the browser.
 */
import { withBasePath } from '@/lib/basePath';
import { DEMO_CATEGORIES, DEMO_SHOPS, DEMO_TYPES, DEMO_USERS } from './seed';

const STORAGE_KEY = 'ecoshops-demo-db';
const DB_VERSION = 1;

export type ImageRec = { id: string; url: string; original_name: string; imageNumber: number };

export type UserRec = {
    id: number;
    politeness: string;
    firstname: string;
    lastname: string;
    email: string;
    passwordHash: string;
    company: string | null;
    address: string | null;
    city: string | null;
    zip: string | null;
    state: string | null;
    country: string | null;
    phone: string | null;
    locale: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
};

export type ShopRec = {
    id: number;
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
    openingTime: string | null;
    label: string | null;
    phone: string;
    website: string | null;
    type_id: number;
    user_id: number | null;
    created_by: number | null;
    categories_ids: number[];
    images: ImageRec[];
    created_at: string;
    updated_at: string;
};

export type ProductRec = {
    id: number;
    shop_id: number;
    name: string;
    description: string;
    unit: string;
    price_min: number | null;
    price_max: number | null;
    available: number;
    images: ImageRec[];
    created_at: string;
    updated_at: string | null;
};

export type ReportRec = { id: number; shop_id: number; reason: string; comment: string | null; sent_by: number | null; created_at: string };

export type DemoDB = {
    version: number;
    sessionUserId: number | null;
    users: UserRec[];
    shops: ShopRec[];
    products: ProductRec[];
    reports: ReportRec[];
    seq: { user: number; shop: number; product: number; image: number; report: number };
};

/** Small, dependency-free string hash so demo passwords are not stored in clear text. */
export function hashPassword(password: string): string {
    let h1 = 0xdeadbeef ^ password.length;
    let h2 = 0x41c6ce57 ^ password.length;
    for (let i = 0; i < password.length; i++) {
        const ch = password.charCodeAt(i);
        h1 = Math.imul(h1 ^ ch, 2654435761);
        h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}

function seedDB(): DemoDB {
    const now = new Date('2025-03-01T09:00:00Z');
    const iso = (daysAgo: number) => new Date(now.getTime() - daysAgo * 86_400_000).toISOString();

    const users: UserRec[] = DEMO_USERS.map((u, i) => ({
        id: u.id,
        politeness: u.politeness,
        firstname: u.firstname,
        lastname: u.lastname,
        email: u.email,
        passwordHash: hashPassword(u.password),
        company: u.company,
        address: u.address,
        city: u.city,
        zip: u.zip,
        state: u.state,
        country: u.country,
        phone: u.phone,
        locale: u.locale,
        email_verified_at: u.verified ? iso(200 - i) : null,
        created_at: iso(200 - i),
        updated_at: iso(200 - i),
    }));

    let imageSeq = 0;
    let productSeq = 0;
    const products: ProductRec[] = [];

    const shops: ShopRec[] = DEMO_SHOPS.map((s, i) => {
        const id = i + 1;
        const created = iso(180 - i * 7);
        s.products.forEach((p) => {
            products.push({
                id: ++productSeq,
                shop_id: id,
                name: p.name,
                description: p.description,
                unit: p.unit,
                price_min: p.price_min ?? null,
                price_max: p.price_max ?? p.price_min ?? null,
                available: p.available,
                images: [],
                created_at: created,
                updated_at: null,
            });
        });
        return {
            id,
            name: s.name,
            description: s.description,
            status: 1,
            address: s.address,
            latitude: s.latitude,
            longitude: s.longitude,
            state: s.state,
            city: s.city,
            zip: s.zip,
            country: 'CHE',
            openingTime: s.openingTime,
            label: null,
            phone: s.phone,
            website: s.website,
            type_id: s.type_id,
            user_id: s.user_id,
            created_by: s.created_by,
            categories_ids: s.categories_ids,
            images: s.covers.map((cover, n) => ({
                id: String(++imageSeq),
                url: `/assets/images/demo/${cover}.svg`,
                original_name: `${cover}.svg`,
                imageNumber: n + 1,
            })),
            created_at: created,
            updated_at: created,
        };
    });

    return {
        version: DB_VERSION,
        sessionUserId: null,
        users,
        shops,
        products,
        reports: [],
        seq: { user: users.length, shop: shops.length, product: productSeq, image: imageSeq, report: 0 },
    };
}

let cache: DemoDB | null = null;

/** Returns the demo database, seeding it on first use. Works on the server too (read-only seed). */
export function getDB(): DemoDB {
    if (cache) return cache;
    if (typeof window === 'undefined') return seedDB();
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw) as DemoDB;
            if (parsed.version === DB_VERSION) {
                cache = parsed;
                return cache;
            }
        }
    } catch {
        // corrupted or unavailable storage: fall back to a fresh seed
    }
    cache = seedDB();
    saveDB();
    return cache;
}

/** Persists the database. Returns false when the browser storage is full or unavailable. */
export function saveDB(): boolean {
    if (typeof window === 'undefined' || !cache) return false;
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
        return true;
    } catch {
        return false;
    }
}

/** Restores the original demo data (and logs out). */
export function resetDB() {
    cache = seedDB();
    saveDB();
}

/* ------------------------------------------------------------------------------------------------
 * Serializers: shape records like the Laravel API responses consumed by the frontend.
 * ---------------------------------------------------------------------------------------------- */

const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Great-circle distance in km (same formula as `Shop::scopeWithDistanceFrom`). */
export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number) {
    const a = Math.sin(toRad(lat2 - lat1) / 2) ** 2
        + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(toRad(lng2 - lng1) / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function serializeImage(img: ImageRec, owner: { shop_id?: number; product_id?: number }) {
    return {
        id: img.id,
        url: withBasePath(img.url),
        file_path: img.url,
        original_name: img.original_name,
        imageNumber: img.imageNumber,
        shop_id: owner.shop_id ?? null,
        product_id: owner.product_id ?? null,
        category_id: null,
        user_id: null,
    };
}

export function serializeProduct(p: ProductRec) {
    return { ...p, images: p.images.map((img) => serializeImage(img, { product_id: p.id })) };
}

export function serializeShop(db: DemoDB, s: ShopRec, lat?: number, lng?: number) {
    const creator = db.users.find((u) => u.id === s.created_by);
    const type = DEMO_TYPES.find((t) => t.id === s.type_id) ?? null;
    return {
        ...s,
        distance: lat !== undefined && lng !== undefined ? distanceKm(lat, lng, s.latitude, s.longitude) : null,
        images: s.images.map((img) => serializeImage(img, { shop_id: s.id })),
        type,
        categories: DEMO_CATEGORIES.filter((c) => s.categories_ids.includes(c.id)),
        products: db.products.filter((p) => p.shop_id === s.id).map(serializeProduct),
        created_by: creator
            ? { id: creator.id, firstname: creator.firstname, lastname: creator.lastname, email: creator.email, email_verified_at: creator.email_verified_at }
            : null,
    };
}

export function serializeUser(db: DemoDB, u: UserRec) {
    const user: Omit<UserRec, 'passwordHash'> & { passwordHash?: string } = { ...u };
    delete user.passwordHash;
    return {
        ...user,
        shops: db.shops.filter((s) => s.user_id === u.id || (s.created_by === u.id && s.user_id === null)).map((s) => serializeShop(db, s)),
    };
}
