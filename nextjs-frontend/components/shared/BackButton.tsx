'use client';
import { FC } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { Link } from 'i18n/routing';
import { useShopsContext } from '@/context/ShopContext';

interface BackButtonProps {
  withArrow?: boolean;
  className?: string;
}

const BackButton: FC<BackButtonProps> = ({ withArrow = false, className }) => {
  const searchParams = useSearchParams()
  const { setSelectedShop } = useShopsContext()
  const t = useTranslations('ShopsPage')
  return (
    <div className={className}>
      <Link href={{ pathname: '/shops', query: Object.fromEntries(searchParams) }} onClick={() => setSelectedShop(undefined)} className="flex items-center gap-2 ml-2 sm:ml-6 md:ml-4 lg:ml-8 px-4 py-2 btn-alt rounded shadow-lg transition-all duration-200 group bg-white dark:bg-neutral-600 dark:text-white">
        {withArrow ? <ArrowLeft className="w-5 h-5  group-hover:-translate-x-1 transition-transform duration-200" /> : null}
        <span className="font-medium ">{t('back-button')}</span>
      </Link>
    </div>
  );
};

export default BackButton;
