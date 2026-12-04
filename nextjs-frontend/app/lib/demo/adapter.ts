/**
 * Axios adapter that answers the Laravel API routes from the in-browser demo database.
 *
 * The rest of the frontend keeps calling `axios.get('/api/shops/...')`, `axios.post('/web/auth/login')`, ...
 * exactly as it does against the real backend; this adapter is the only piece that knows the
 * app is running as a static demo.
 */
import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { getDB, hashPassword, saveDB, serializeShop, serializeUser, serializeProduct, type ImageRec, type DemoDB } from './db';
import { DEMO_CATEGORIES, DEMO_TYPES } from './seed';

const PER_PAGE = 20;

type Lang = 'fr' | 'en' | 'de' | 'it';
const MESSAGES: Record<string, Record<Lang, string>> = {
    loginSuccess: { fr: 'Connexion réussie. Redirection...', en: 'Successfully logged in. Redirecting...', de: 'Erfolgreich angemeldet. Weiterleitung...', it: 'Accesso riuscito. Reindirizzamento...' },
    loginFailed: { fr: 'Ces identifiants ne correspondent à aucun compte.', en: 'These credentials do not match any account.', de: 'Diese Zugangsdaten stimmen mit keinem Konto überein.', it: 'Queste credenziali non corrispondono a nessun account.' },
    emailTaken: { fr: 'Cette adresse e-mail est déjà utilisée.', en: 'This email address is already in use.', de: 'Diese E-Mail-Adresse wird bereits verwendet.', it: 'Questo indirizzo e-mail è già in uso.' },
    registerSuccess: { fr: 'Compte créé avec succès. (Démo : e-mail vérifié automatiquement.)', en: 'Account created successfully. (Demo: email verified automatically.)', de: 'Konto erfolgreich erstellt. (Demo: E-Mail automatisch bestätigt.)', it: 'Account creato con successo. (Demo: e-mail verificata automaticamente.)' },
    unauthorized: { fr: 'Veuillez vous connecter.', en: 'Please log in.', de: 'Bitte melden Sie sich an.', it: 'Effettua l’accesso.' },
    forbidden: { fr: 'Seul le propriétaire peut effectuer cette action.', en: 'Only the owner can perform this action.', de: 'Nur der Besitzer kann diese Aktion ausführen.', it: 'Solo il proprietario può eseguire questa azione.' },
    notFound: { fr: 'Élément introuvable.', en: 'Item not found.', de: 'Element nicht gefunden.', it: 'Elemento non trovato.' },
    storageFull: { fr: 'Stockage de la démo plein : essayez des images plus petites ou réinitialisez la démo.', en: 'Demo storage is full: try smaller images or reset the demo.', de: 'Demo-Speicher voll: kleinere Bilder verwenden oder Demo zurücksetzen.', it: 'Memoria demo piena: usa immagini più piccole o reimposta la demo.' },
    shop_create_success: { fr: 'Shop créé avec succès.', en: 'Shop created successfully.', de: 'Shop erfolgreich erstellt.', it: 'Negozio creato con successo.' },
    shop_update_success: { fr: 'Shop mis à jour avec succès.', en: 'Shop updated successfully.', de: 'Shop erfolgreich aktualisiert.', it: 'Negozio aggiornato con successo.' },
    shop_delete_success: { fr: 'Shop supprimé avec succès.', en: 'Shop deleted successfully.', de: 'Shop erfolgreich gelöscht.', it: 'Negozio eliminato con successo.' },
    shop_claim_success: { fr: 'Vous êtes maintenant le propriétaire de ce shop.', en: 'You are now the owner of this shop.', de: 'Sie sind jetzt der Besitzer dieses Shops.', it: 'Sei ora il proprietario di questo negozio.' },
    shop_unclaim_success: { fr: "Vous n'êtes plus le propriétaire de ce shop.", en: 'You are no longer the owner of this shop.', de: 'Sie sind nicht mehr der Besitzer dieses Shops.', it: 'Non sei più il proprietario di questo negozio.' },
    report_create_success: { fr: 'Signalement envoyé avec succès.', en: 'Report sent successfully.', de: 'Bericht erfolgreich gesendet.', it: 'Segnalazione inviata con successo.' },
    product_create_success: { fr: 'Produit ajouté avec succès.', en: 'Product added successfully.', de: 'Produkt erfolgreich erstellt.', it: 'Prodotto aggiunto con successo.' },
    product_update_success: { fr: 'Produit mis à jour avec succès.', en: 'Product updated successfully.', de: 'Produkt erfolgreich aktualisiert.', it: 'Prodotto aggiornato con successo.' },
    product_delete_success: { fr: 'Produit supprimé avec succès.', en: 'Product removed successfully.', de: 'Produkt erfolgreich gelöscht.', it: 'Prodotto rimosso con successo.' },
    profile_update_success: { fr: 'Profil mis à jour avec succès.', en: 'Profile updated successfully.', de: 'Profil erfolgreich aktualisiert.', it: 'Profilo aggiornato con successo.' },
    profile_locale_success: { fr: 'Langue préférée changée avec succès.', en: 'Preferred language changed successfully.', de: 'Bevorzugte Sprache erfolgreich geändert.', it: 'Lingua preferita cambiata con successo.' },
    password_reset_link_success: { fr: 'Démo : aucun e-mail n’est envoyé.', en: 'Demo: no email is sent.', de: 'Demo: Es wird keine E-Mail gesendet.', it: 'Demo: nessuna e-mail viene inviata.' },
    password_reset_success: { fr: 'Mot de passe réinitialisé avec succès.', en: 'Password reset successfully.', de: 'Passwort erfolgreich zurückgesetzt.', it: 'Password reimpostata con successo.' },
    verification_success: { fr: 'Démo : votre e-mail est maintenant vérifié.', en: 'Demo: your email is now verified.', de: 'Demo: Ihre E-Mail ist jetzt bestätigt.', it: 'Demo: la tua e-mail è ora verificata.' },
};

function lang(): Lang {
    const l = (typeof document !== 'undefined' && document.documentElement.lang) || 'fr';
    return (['fr', 'en', 'de', 'it'].includes(l) ? l : 'fr') as Lang;
}
const msg = (key: keyof typeof MESSAGES) => MESSAGES[key][lang()];

/* ------------------------------------------------------------------------------------------------
 * Request helpers
 * ---------------------------------------------------------------------------------------------- */

type Body = Record<string, any>;

/** Turns a Laravel-style FormData (`categories_ids[0]`, `new_images[1]`...) or JSON payload into an object. */
function parseBody(data: unknown): Body {
    if (!data) return {};
    if (typeof FormData !== 'undefined' && data instanceof FormData) {
        const out: Body = {};
        data.forEach((value, key) => {
            const m = key.match(/^(.+)\[(\d*)\]$/);
            if (m) {
                (out[m[1]] ||= []).push(value);
            } else {
                out[key] = value;
            }
        });
        return out;
    }
    if (typeof data === 'string') {
        try { return JSON.parse(data); } catch { return {}; }
    }
    return data as Body;
}

const num = (v: unknown): number | null => {
    if (v === null || v === undefined || v === '') return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
};
const str = (v: unknown): string | null => (v === null || v === undefined || v === '' ? null : String(v));

/** Downscales an uploaded image and returns it as a data URL so it fits in localStorage. */
function fileToDataUrl(file: File, maxSize = 900): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(reader.error);
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => resolve(reader.result as string);
            img.onload = () => {
                const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
                const canvas = document.createElement('canvas');
                canvas.width = Math.round(img.width * scale);
                canvas.height = Math.round(img.height * scale);
                canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', 0.78));
            };
            img.src = reader.result as string;
        };
        reader.readAsDataURL(file);
    });
}

async function toImages(db: DemoDB, files: unknown, startNumber: number): Promise<ImageRec[]> {
    if (!Array.isArray(files)) return [];
    const images: ImageRec[] = [];
    for (const [i, file] of files.entries()) {
        if (!(file instanceof File)) continue;
        images.push({
            id: String(++db.seq.image),
            url: await fileToDataUrl(file),
            original_name: file.name,
            imageNumber: startNumber + i,
        });
    }
    return images;
}

class HttpError {
    status: number;
    data: unknown;
    constructor(status: number, data: unknown) {
        this.status = status;
        this.data = data;
    }
}
const ok = (data: unknown, message: string, status = 200) => ({ status, data: { success: true, data, message } });
const fail = (status: number, message: string, data: unknown = null): never => {
    throw new HttpError(status, { success: false, message, data });
};

function currentUser(db: DemoDB) {
    return db.users.find((u) => u.id === db.sessionUserId) ?? null;
}
function requireUser(db: DemoDB) {
    const user = currentUser(db);
    if (!user) fail(401, msg('unauthorized'));
    return user!;
}
function findShop(db: DemoDB, id: number) {
    const shop = db.shops.find((s) => s.id === id);
    if (!shop) fail(404, msg('notFound'));
    return shop!;
}
function commit() {
    if (!saveDB()) fail(507, msg('storageFull'));
}

/* ------------------------------------------------------------------------------------------------
 * Routes
 * ---------------------------------------------------------------------------------------------- */

type Ctx = { db: DemoDB; body: Body; query: URLSearchParams; params: string[] };
type Handler = (_ctx: Ctx) => Promise<{ status: number; data: unknown }> | { status: number; data: unknown };
const routes: [string, RegExp, Handler][] = [];
const route = (method: string, pattern: string, handler: Handler) => {
    const re = new RegExp('^' + pattern.replace(/\{num\}/g, '(-?\\d+(?:\\.\\d+)?)') + '/?$');
    routes.push([method, re, handler]);
};

/* ---------- Reference data & stats ---------- */
route('get', '/api/types', () => ok(DEMO_TYPES, 'types Fetched'));
route('get', '/api/categories', () => ok(DEMO_CATEGORIES, 'categories Fetched'));
route('get', '/api/stats/shops', ({ db }) => ok(db.shops.length, 'Shops count'));
route('get', '/api/stats/users', ({ db }) => ok(db.users.length, 'Users count'));
route('get', '/api/stats/countries', ({ db }) => ok(new Set(db.shops.map((s) => s.country)).size, 'Countries count'));

/* ---------- Auth ---------- */
route('post', '/web/auth/session', ({ db }) => {
    const user = currentUser(db);
    return { status: 200, data: { authenticated: !!user, user: user ? serializeUser(db, user) : null } };
});

route('post', '/web/auth/login', ({ db, body }) => {
    const email = String(body.email || '').trim().toLowerCase();
    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user || user.passwordHash !== hashPassword(String(body.password || ''))) fail(401, msg('loginFailed'));
    db.sessionUserId = user!.id;
    commit();
    return ok({ user: serializeUser(db, user!) }, msg('loginSuccess'));
});

route('post', '/web/auth/register', ({ db, body }) => {
    const email = String(body.email || '').trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === email)) fail(422, msg('emailTaken'), { email: [msg('emailTaken')] });
    const now = new Date().toISOString();
    const user = {
        id: ++db.seq.user,
        politeness: String(body.politeness || ''),
        firstname: String(body.firstname || ''),
        lastname: String(body.lastname || ''),
        email,
        passwordHash: hashPassword(String(body.password || '')),
        company: str(body.company),
        address: str(body.address),
        city: str(body.city),
        zip: str(body.zip),
        state: str(body.state),
        country: str(body.country),
        phone: str(body.phone),
        locale: lang(),
        // No emails are sent in the demo, so new accounts are verified straight away.
        email_verified_at: now,
        created_at: now,
        updated_at: now,
    };
    db.users.push(user);
    db.sessionUserId = user.id;
    commit();
    return ok({ user: serializeUser(db, user) }, msg('registerSuccess'), 201);
});

route('post', '/web/auth/logout', ({ db }) => {
    db.sessionUserId = null;
    commit();
    return { status: 204, data: {} };
});

/* ---------- Email & password (no emails in the demo) ---------- */
route('post', '/api/password/email', () => ok({}, msg('password_reset_link_success')));
route('post', '/web/password/reset', () => ok({}, msg('password_reset_success')));
route('post', '/web/email/resend', ({ db }) => {
    const user = requireUser(db);
    user.email_verified_at ||= new Date().toISOString();
    commit();
    return ok({}, msg('verification_success'));
});
route('post', '/api/email/verify/.+', () => ok({}, msg('verification_success')));

/* ---------- Profile ---------- */
route('patch', '/web/profile/edit', ({ db, body }) => {
    const user = requireUser(db);
    for (const key of ['politeness', 'firstname', 'lastname', 'company', 'address', 'city', 'zip', 'state', 'country', 'phone'] as const) {
        if (key in body) (user as any)[key] = body[key] ?? null;
    }
    user.updated_at = new Date().toISOString();
    commit();
    return ok(serializeUser(db, user), msg('profile_update_success'));
});

route('patch', '/web/profile/locale', ({ db, body }) => {
    const user = requireUser(db);
    user.locale = String(body.locale || user.locale);
    commit();
    return ok(serializeUser(db, user), msg('profile_locale_success'));
});

route('delete', '/web/profile/delete', ({ db }) => {
    const user = requireUser(db);
    db.shops.forEach((s) => { if (s.user_id === user.id) s.user_id = null; });
    db.users = db.users.filter((u) => u.id !== user.id);
    db.sessionUserId = null;
    commit();
    return ok([], 'Profile Deleted Successfully');
});

/* ---------- Shops ---------- */
function listShops({ db, query, params }: Ctx) {
    const [lat, lng] = params.map(Number);
    const search = (query.get('search') || '').trim().toLowerCase();
    const category = Number(query.get('category')) || null;
    const city = (query.get('city') || '').trim().toLowerCase();
    const page = Math.max(1, Number(query.get('page')) || 1);

    const matches = db.shops
        .filter((s) => s.status === 1)
        .filter((s) => !search || s.name.toLowerCase().includes(search)
            || db.products.some((p) => p.shop_id === s.id && p.name.toLowerCase().includes(search)))
        .filter((s) => !city || s.city.toLowerCase().includes(city))
        .filter((s) => !category || s.categories_ids.includes(category))
        .map((s) => serializeShop(db, s, lat, lng))
        .sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));

    const total = matches.length;
    const lastPage = Math.max(1, Math.ceil(total / PER_PAGE));
    const from = (page - 1) * PER_PAGE;
    const data = matches.slice(from, from + PER_PAGE);
    const path = `/api/shops/${lat}/${lng}`;
    // Laravel LengthAwarePaginator shape
    return {
        status: 200,
        data: {
            current_page: page,
            data,
            first_page_url: `${path}?page=1`,
            from: data.length ? from + 1 : null,
            last_page: lastPage,
            last_page_url: `${path}?page=${lastPage}`,
            links: null,
            next_page_url: page < lastPage ? `${path}?page=${page + 1}` : null,
            path,
            per_page: PER_PAGE,
            prev_page_url: page > 1 ? `${path}?page=${page - 1}` : null,
            to: data.length ? from + data.length : null,
            total,
        },
    };
}
route('get', '/api/shops/{num}/{num}', listShops);
route('get', '/web/shops/{num}/{num}', listShops);

function getShop({ db, params }: Ctx) {
    const [id, lat, lng] = params.map(Number);
    const shop = db.shops.find((s) => s.id === id);
    if (!shop) fail(404, msg('notFound'));
    return { status: 200, data: serializeShop(db, shop!, lat, lng) };
}
route('get', '/web/shops/(\\d+)/{num}/{num}', getShop);
route('get', '/api/shops/(\\d+)/{num}/{num}', getShop);
route('get', '/(?:web|api)/shops/(\\d+)', getShop);

function shopFields(body: Body) {
    return {
        name: String(body.name || '').trim(),
        description: String(body.description || ''),
        address: String(body.address || ''),
        latitude: num(body.latitude) ?? 0,
        longitude: num(body.longitude) ?? 0,
        state: String(body.state || ''),
        city: String(body.city || ''),
        zip: String(body.zip || ''),
        country: String(body.country || 'CHE'),
        openingTime: str(body.openingTime),
        phone: String(body.phone || ''),
        website: str(body.website),
        type_id: num(body.type_id) ?? 1,
    };
}

route('post', '/web/shops', async ({ db, body }) => {
    const user = requireUser(db);
    const now = new Date().toISOString();
    const id = ++db.seq.shop;
    const shop = {
        id,
        ...shopFields(body),
        // The real app waits for a moderator to approve new shops (status 0) from WordPress.
        // The demo publishes them immediately so visitors can see their shop on the map.
        status: 1,
        label: null,
        user_id: num(body.user_id),
        created_by: user.id,
        categories_ids: (body.categories_ids || []).map(Number),
        images: await toImages(db, body.new_images, 1),
        created_at: now,
        updated_at: now,
    };
    db.shops.push(shop);
    commit();
    return ok(serializeShop(db, shop), msg('shop_create_success'), 201);
});

route('post', '/web/shops/(\\d+)(?:/{num}/{num})?', async (ctx) => {
    const { db, body, params } = ctx;
    if (String(body._method).toUpperCase() !== 'PATCH') fail(405, 'Method not allowed');
    const user = requireUser(db);
    const shop = findShop(db, Number(params[0]));
    if (shop.user_id !== null && shop.user_id !== user.id) fail(403, msg('forbidden'));

    // PATCH: update the fields the form sent; optional ones may be cleared, required ones may not
    const fields = shopFields(body);
    const optional = ['openingTime', 'website', 'state'];
    for (const [key, value] of Object.entries(fields)) {
        if (!(key in body)) continue;
        if (optional.includes(key) || (value !== '' && value !== null)) (shop as any)[key] = value;
    }
    if (Array.isArray(body.categories_ids)) shop.categories_ids = body.categories_ids.map(Number);
    if (Array.isArray(body.deleted_images_ids)) {
        const deleted = body.deleted_images_ids.map(String);
        shop.images = shop.images.filter((img) => !deleted.includes(img.id));
    }
    shop.images.push(...await toImages(db, body.new_images, shop.images.length + 1));
    shop.updated_at = new Date().toISOString();
    commit();
    const lat = params[1] !== undefined ? Number(params[1]) : undefined;
    const lng = params[2] !== undefined ? Number(params[2]) : undefined;
    return ok(serializeShop(db, shop, lat, lng), msg('shop_update_success'));
});

route('delete', '/web/shops/(\\d+)', ({ db, params }) => {
    const user = requireUser(db);
    const shop = findShop(db, Number(params[0]));
    if (shop.user_id !== user.id) fail(403, msg('forbidden'));
    db.shops = db.shops.filter((s) => s.id !== shop.id);
    db.products = db.products.filter((p) => p.shop_id !== shop.id);
    commit();
    return ok(null, msg('shop_delete_success'));
});

route('post', '/web/shops/(\\d+)/report', ({ db, body, params }) => {
    const user = requireUser(db);
    const shop = findShop(db, Number(params[0]));
    const report = { id: ++db.seq.report, shop_id: shop.id, reason: String(body.reason || 'other'), comment: str(body.comment), sent_by: user.id, created_at: new Date().toISOString() };
    db.reports.push(report);
    commit();
    return ok(report, msg('report_create_success'), 201);
});

route('patch', '/web/shops/(\\d+)/owner', ({ db, params }) => {
    const user = requireUser(db);
    const shop = findShop(db, Number(params[0]));
    if (!user.email_verified_at || shop.user_id !== null) fail(403, msg('forbidden'));
    shop.user_id = user.id;
    shop.updated_at = new Date().toISOString();
    commit();
    return ok(serializeShop(db, shop), msg('shop_claim_success'));
});

route('patch', '/web/shops/(\\d+)/unclaim', ({ db, params }) => {
    const user = requireUser(db);
    const shop = findShop(db, Number(params[0]));
    if (shop.user_id !== user.id) fail(403, msg('forbidden'));
    shop.user_id = null;
    shop.updated_at = new Date().toISOString();
    commit();
    return ok(serializeShop(db, shop), msg('shop_unclaim_success'));
});

/* ---------- Products ---------- */
function canEditShop(db: DemoDB, shopId: number) {
    const user = requireUser(db);
    const shop = findShop(db, shopId);
    if (!user.email_verified_at || (shop.user_id !== null && shop.user_id !== user.id)) fail(403, msg('forbidden'));
    return shop;
}

route('post', '/web/products', async ({ db, body }) => {
    const shop = canEditShop(db, Number(body.shop_id));
    const product = {
        id: ++db.seq.product,
        shop_id: shop.id,
        name: String(body.name || ''),
        description: String(body.description || ''),
        unit: String(body.unit || ''),
        price_min: num(body.price_min),
        price_max: num(body.price_max) ?? num(body.price_min),
        available: num(body.available) ?? 1,
        images: await toImages(db, body.new_images, 1),
        created_at: new Date().toISOString(),
        updated_at: null,
    };
    db.products.push(product);
    commit();
    return ok(serializeProduct(product), msg('product_create_success'), 201);
});

route('post', '/web/products/(\\d+)', async ({ db, body, params }) => {
    const product = db.products.find((p) => p.id === Number(params[0]));
    if (!product) fail(404, msg('notFound'));
    canEditShop(db, product!.shop_id);
    const method = String(body._method).toUpperCase();

    if (method === 'DELETE') {
        db.products = db.products.filter((p) => p.id !== product!.id);
        commit();
        return ok([], msg('product_delete_success'));
    }
    if (method !== 'PATCH') fail(405, 'Method not allowed');

    const p = product!;
    if (body.name) p.name = String(body.name);
    if ('description' in body) p.description = String(body.description ?? '');
    if ('unit' in body) p.unit = String(body.unit ?? '');
    if ('price_min' in body) p.price_min = num(body.price_min);
    p.price_max = 'price_max' in body ? num(body.price_max) ?? p.price_min : p.price_max;
    if ('available' in body) p.available = num(body.available) ?? p.available;
    if (Array.isArray(body.deleted_images_ids)) {
        const deleted = body.deleted_images_ids.map(String);
        p.images = p.images.filter((img) => !deleted.includes(img.id));
    }
    p.images.push(...await toImages(db, body.new_images, p.images.length + 1));
    p.updated_at = new Date().toISOString();
    commit();
    return ok(serializeProduct(p), msg('product_update_success'));
});

/* ------------------------------------------------------------------------------------------------
 * Adapter
 * ---------------------------------------------------------------------------------------------- */

export const demoAdapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
    const method = (config.method || 'get').toLowerCase();
    const url = new URL(config.url || '/', 'http://demo.local');
    const body = parseBody(config.data);
    if (config.params) {
        Object.entries(config.params).forEach(([k, v]) => url.searchParams.set(k, String(v)));
    }

    // small artificial latency so loading states stay visible, like with a real API
    await new Promise((r) => setTimeout(r, 120));

    const respond = (status: number, data: unknown): AxiosResponse => ({
        data, status, statusText: String(status), headers: {}, config, request: {},
    });

    for (const [routeMethod, re, handler] of routes) {
        if (routeMethod !== method) continue;
        const match = url.pathname.match(re);
        if (!match) continue;
        try {
            const { status, data } = await handler({ db: getDB(), body, query: url.searchParams, params: match.slice(1).filter((p) => p !== undefined) });
            return respond(status, data);
        } catch (e) {
            if (e instanceof HttpError) {
                const response = respond(e.status, e.data);
                // mimic AxiosError so existing `error.response` handling keeps working
                throw Object.assign(new Error(`Request failed with status code ${e.status}`), { isAxiosError: true, response, config });
            }
            throw e;
        }
    }

    const response = respond(404, { success: false, message: `Demo API: no route for ${method.toUpperCase()} ${url.pathname}`, data: null });
    throw Object.assign(new Error('Not found'), { isAxiosError: true, response, config });
};
