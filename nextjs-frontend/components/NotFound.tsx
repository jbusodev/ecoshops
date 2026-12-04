'use client'
import React from 'react';
import { withBasePath } from '@/lib/basePath';
import { Link, usePathname } from 'i18n/routing';
import Image from 'next/image';
import { useTranslations } from 'next-intl';

const NotFoundPage: React.FC = () => {
    const t = useTranslations('NotFound');
    const pathname = usePathname();

    // dynamically sets Return link based on route 
    // Regex to match "/{locale}/shops/**" or "/shops/**"
    const shopsPattern = /^\/[^/]+\/shops\/.+|^\/shops(\/.*)?$/;

    // Determine redirect link
    const link = shopsPattern.test(pathname) ? '/shops' : '/';

    return (
        <div className="w-full bg-background flex flex-1 flex-col gap-4 items-center justify-center text-[#292929] p-4">
            <h1 className="text-[6rem] font-bold text-[#00AE65] leading-tight">
                {t('404')}
            </h1>
            <p className="text-xl font-medium text-center">
                {t.rich('text', {
                    br: () => <br />
                })}
            </p>
            <Link href={link} className="px-6 py-3 rounded-lg btn-main transition-all">
                {link === '/' ? t('linkHome') : t('linkShops')}
            </Link>
            <div className="max-w-sm">
                <Image
                    src={withBasePath("/assets/images/not-found.svg")}
                    alt={t('image-alt')}
                    className="w-full h-auto"
                    width={300}
                    height={300}
                />
            </div>
        </div>
    );
};

export default NotFoundPage;
