// app/[locale]/charter/page.tsx
import { useTranslations } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
    const t = await getTranslations({ locale: (await params).locale, namespace: 'CharterPage' });

    return {
        title: t('metaTitle'),
        description: t('metaDescription')
    };
}

function CharterPageContent() {
    const t = useTranslations('CharterPage');

    const values = [
        'promote_local_purchases',
        'promote_short_circuits',
        'support_eco_practices',
        'help_small_producers',
        'increase_participation',
        'build_label',
        'start_locally'
    ];

    return (
        <div className="w-full flex-1">
            <div className="overflow-y-auto h-full px-4 py-8">
                <div className="max-w-[1024px] mx-auto">
                    <h2 className="text-3xl font-bold mb-6">{t('title')}</h2>

                    <section className="space-y-6">
                        <p className="font-bold">{t('subtitle')}</p>

                        <p className="text-green-600">{t('intro')}</p>

                        <p>{t('values_intro')}</p>

                        <ul className="list-disc pl-8 space-y-3">
                            {values.map((value) => (
                                <li key={value}>{t(`values.${value}`)}</li>
                            ))}
                        </ul>

                        <p>{t('conclusion')}</p>

                        <p className="text-green-600 italic font-bold">
                            {t('footer')}
                        </p>
                    </section>
                </div>
            </div>
        </div>
    );
}

export default async function CharterPagePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <CharterPageContent />;
}
