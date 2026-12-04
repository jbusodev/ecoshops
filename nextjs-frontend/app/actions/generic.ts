/**
 * Reference data and stats used by server-rendered (statically generated) pages.
 *
 * In the static build these are read from the demo seed at build time; with a live backend
 * they map to the Laravel endpoints `/api/types`, `/api/categories` and `/api/stats/*`.
 */
import { getDB } from '@/lib/demo/db';
import { DEMO_CATEGORIES, DEMO_TYPES } from '@/lib/demo/seed';

export async function getTypes() {
    return DEMO_TYPES;
}

export async function getCategories() {
    return DEMO_CATEGORIES;
}

export async function getShopsCount() {
    return getDB().shops.length;
}

export async function getUserCount() {
    return getDB().users.length;
}

export async function getCountriesCount() {
    return new Set(getDB().shops.map((s) => s.country)).size;
}
