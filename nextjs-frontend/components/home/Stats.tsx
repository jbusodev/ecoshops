import React from 'react';
import { Users, Store, Globe } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface statsProps {
    shopsCount: number;
    userCount: number;
    countryCount?: number;
}

const Stats: React.FC<statsProps> = ({ shopsCount = 0, userCount = 0, countryCount = 0 }) => {
    const t = useTranslations('HomePage')
    return (
        <div className="py-20 bg-background">
            <div className="container mx-auto px-4">
                <div className="flex overflow-x-auto gap-x-4 md:gap-0">
                    <div className="text-center shrink-0 w-[70%] md:w-1/3">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                            <Store className="w-8 h-8 text-green-600" />
                        </div>
                        <h3 className="text-4xl font-bold mb-2">{shopsCount}+</h3>
                        <p className="text-gray-600 dark:text-gray-400">{t('shopsNb')}</p>
                    </div>
                    <div className="text-center shrink-0 w-[70%] md:w-1/3">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                            <Users className="w-8 h-8 text-green-600" />
                        </div>
                        <h3 className="text-4xl font-bold mb-2">{userCount}+</h3>
                        <p className="text-gray-600 dark:text-gray-400">{t('usersNb')}</p>
                    </div>
                    <div className="text-center shrink-0 w-[70%] md:w-1/3">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                            <Globe className="w-8 h-8 text-green-600" />
                        </div>
                        <h3 className="text-4xl font-bold mb-2">{countryCount}</h3>
                        <p className="text-gray-600 dark:text-gray-400">{t('countriesNb')}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Stats