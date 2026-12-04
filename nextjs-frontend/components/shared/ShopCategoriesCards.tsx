'use client'
import React from 'react';
import { withBasePath } from '@/lib/basePath';
import Image from 'next/image'; // Ensure to import Image if you haven't already
import { CATEGORIES_DICT } from '@/lib/consts';
import { Category } from '@/lib/types';

interface ShopCategoriesProps {
    categories: Category[];
    showLabels?: boolean;
    bordered?: boolean;
    className?: string;
    size?: number;
}

const ShopCategoriesCards: React.FC<ShopCategoriesProps> = ({ categories, showLabels = false, bordered = false, className, size = 28 }) => {
    const borderClasses = bordered ? 'border rounded-md py-3' : '';
    return (
        <div className={`flex flex-wrap flex-1 md:gap-2 ${className}`}>
            {categories?.length > 0 ? (
                categories.map((category) => {
                    const cImgName = CATEGORIES_DICT[category.id];
                    return (
                        <div key={category.id} className={`flex flex-col items-center ${borderClasses}`} title={category.name}>
                            <Image
                                width={size}
                                height={size}
                                src={withBasePath(`/assets/images/category/${cImgName}.png`)}
                                alt={category.name}
                                title={category.name}
                            />
                            {showLabels ? (
                                <span className='px-3 text-center text-ellipsis overflow-hidden whitespace-nowrap max-w-32 text-sm'>{category.name}</span>
                            ) : null}
                        </div>
                    );
                })
            ) : null}
        </div>
    );
};

export default ShopCategoriesCards;
