import { Shop } from '@/lib/types';
import { getDB, serializeShop } from '@/lib/demo/db';

/** Returns a shop from the seed data (used at build time for metadata and static params). */
export async function readShop(shopId: number): Promise<Shop> {
    const db = getDB();
    const shop = db.shops.find((s) => s.id === shopId);
    return (shop ? serializeShop(db, shop) : {}) as unknown as Shop;
}

/** Ids of the shops that get a pre-rendered page. */
export async function getShopIds(): Promise<{ id: number; name: string }[]> {
    return getDB().shops.map(({ id, name }) => ({ id, name }));
}
