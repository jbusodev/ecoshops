import { Metadata } from 'next';
import { useTranslations } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Github } from 'lucide-react';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const t = await getTranslations({ locale: (await params).locale, namespace: 'AboutPage' });
    return { title: t('metaTitle'), description: t('metaDescription') };
}

function AboutContent() {
    const t = useTranslations('AboutPage');
    const features = Object.values(t.raw('features') as Record<string, string>);
    const stack = Object.values(t.raw('stack') as Record<string, string>);

    return (
        <div className="w-full flex-1">
            <div className="overflow-y-auto h-full px-4 py-8">
                <div className="max-w-[1024px] mx-auto space-y-8">
                    <section>
                        <h1 className="text-3xl text-theme font-bold mb-4">{t('title')}</h1>
                        <p>{t('intro')}</p>
                    </section>
                    <section>
                        <h2 className="text-2xl font-semibold mb-2">{t('demoTitle')}</h2>
                        <p>{t('demo')}</p>
                    </section>
                    <section>
                        <h2 className="text-2xl font-semibold mb-2">{t('featuresTitle')}</h2>
                        <ul className="list-disc pl-6 space-y-1">
                            {features.map((item) => <li key={item}>{item}</li>)}
                        </ul>
                    </section>
                    <section>
                        <h2 className="text-2xl font-semibold mb-2">{t('stackTitle')}</h2>
                        <ul className="list-disc pl-6 space-y-1">
                            {stack.map((item) => <li key={item}>{item}</li>)}
                        </ul>
                    </section>
                    <a href={t('github')} target="_blank" rel="noopener noreferrer" className="btn-main inline-flex items-center gap-2 px-4 py-2 rounded-lg">
                        <Github className="w-5 h-5" />{t('source')}
                    </a>
                </div>
            </div>
        </div>
    );
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    setRequestLocale(locale);
    return <AboutContent />;
}
