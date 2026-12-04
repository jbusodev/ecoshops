'use client';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Info, RotateCcw, X } from 'lucide-react';
import { resetDB } from '@/lib/demo/db';

/** Explains that the site runs on demo data stored in the visitor's browser. */
export default function DemoBanner() {
    const t = useTranslations('Demo');
    const [hidden, setHidden] = useState(false);

    if (process.env.NEXT_PUBLIC_DEMO_MODE !== 'true' || hidden) return null;

    const handleReset = () => {
        if (window.confirm(t('resetConfirm'))) {
            resetDB();
            window.location.reload();
        }
    };

    return (
        <div className="demo-banner flex items-center justify-center gap-2 bg-amber-50 dark:bg-amber-900 text-amber-900 dark:text-amber-50 text-xs sm:text-sm px-3 py-1.5 border-b border-amber-200 dark:border-amber-700">
            <Info className="w-4 h-4 shrink-0" />
            <p className="text-center">{t('text')}</p>
            <button type="button" onClick={handleReset} className="flex items-center gap-1 underline underline-offset-2 shrink-0 !p-0 !min-h-0 !min-w-0 bg-transparent">
                <RotateCcw className="w-3.5 h-3.5" />{t('reset')}
            </button>
            <button type="button" onClick={() => setHidden(true)} title={t('close')} className="shrink-0 !p-0 !min-h-0 !min-w-0 bg-transparent">
                <X className="w-4 h-4" />
            </button>
        </div>
    );
}
