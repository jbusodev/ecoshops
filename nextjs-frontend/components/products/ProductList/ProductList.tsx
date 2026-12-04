import React from 'react';
import { useSlug } from '@/hooks/useSlug';
import { ProductCard } from './ProductCard';
import { withPing } from '@/shared/withPing';
import { useShops } from '@/hooks/shops';

interface ProductListProps {
    owner: number | null;
    onDelete: (_id: number) => Promise<void>;
    setMessage: React.Dispatch<React.SetStateAction<string>>
    setIsSuccessVisible: React.Dispatch<React.SetStateAction<boolean>>
}

export const ProductList: React.FC<ProductListProps> = ({ owner = null, onDelete, setMessage, setIsSuccessVisible }) => {
    // getting products from the current shop
    const { shops } = useShops();
    const slug = useSlug();
    const id = slug ? parseInt(slug[0]) : null;
    const productsData = shops.find((shop) => shop.id === id)?.products

    return (
        <div className="flex flex-wrap justify-center md:justify-normal gap-4">
            {productsData && productsData.map((product) => {
                const oneMonthAgo = new Date();
                oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

                const isNew = new Date(product.created_at) >= oneMonthAgo;
                const ProductComponent = isNew ? withPing(ProductCard) : ProductCard;
                return (
                    <ProductComponent key={`product-${product.id}`} product={product} onDelete={onDelete} setMessage={setMessage} setIsSuccessVisible={setIsSuccessVisible} owner={owner} />
                )
            })}
        </div>

    );
};