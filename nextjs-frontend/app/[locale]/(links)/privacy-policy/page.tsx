import { Metadata } from 'next';
import { useTranslations } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const t = await getTranslations({ locale: (await params).locale, namespace: 'PrivacyPage' });
    return { title: t('metaTitle'), description: t('metaDescription') };
}

function PrivacyPolicyContent() {
    const t = useTranslations('PrivacyPage');
    const sections = Object.keys(t.raw('sections') as Record<string, unknown>);

    return (
        <div className="w-full flex-1">
            <div className="overflow-y-auto h-full p-4">
                <div className="max-w-[1024px] mx-auto">
                    <h1 className="text-3xl text-theme font-bold mb-6">{t('title')}</h1>
                    <p className="mb-6 font-semibold">{t('intro')}</p>
                    {sections.map((key) => (
                        <div key={key} className="mb-6">
                            <h2 className="text-2xl font-semibold mb-2">{t(`sections.${key}.title`)}</h2>
                            <p>{t(`sections.${key}.description`)}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default async function PrivacyPolicyPage({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    setRequestLocale(locale);
    return <PrivacyPolicyContent />;
}
