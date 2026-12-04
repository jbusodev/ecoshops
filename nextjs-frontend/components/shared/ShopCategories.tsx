'use client'
import React from 'react';
import { Category } from '@/lib/types';
import { ICONS, CATEGORIES_ICONS_DICT, CATEGORIES_DICT } from '@/lib/consts';
import { useTranslations } from 'next-intl';

interface ShopCategoriesProps {
    categories: Category[];
    showLabels?: boolean;
    bordered?: boolean;
    className?: string;
}

const ShopCategories: React.FC<ShopCategoriesProps> = ({ categories, showLabels = true, bordered = false }) => {
    const t = useTranslations('Categories')
    const borderClasses = bordered ? 'border rounded-md py-3' : '';
    return (
        <>
            {categories?.length > 0 ? (
                categories.map((category) => {
                    const iconCategory = CATEGORIES_ICONS_DICT.find(cat => cat.index === Number(category.id)) ?? null;

                    const IconComponent = iconCategory ? ICONS[iconCategory?.name] : null;
                    const imageName = CATEGORIES_DICT[Number(category.id) as keyof typeof CATEGORIES_DICT];

                    return (
                        <span key={category.id} className={`inline-flex items-center px-3 py-1 rounded-full truncate text-sm font-medium bg-gray-100 text-gray-800 ${borderClasses}`} title={t(`${imageName}`)}>
                            {IconComponent ? <IconComponent className={`w-4 h-4 mr-1 shrink-0`} /> : null}
                            {showLabels === true ? <span className="truncate">{t(`${imageName}`)}</span> : null}
                        </span>
                    );
                })
            ) : null}
        </>
    );
};

export default ShopCategories;
