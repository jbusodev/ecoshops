import { useTranslations } from 'next-intl';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const t = await getTranslations({ locale: (await params).locale, namespace: 'FAQPage' });

    return {
        title: t('metaTitle'),
        description: t('description')
    };
}

type FAQItem =
    | { question: string; type: 'text'; answer: string }
    | { question: string; type: 'list'; answer: string[] };

const categories = [
    'fruits-vegetables',
    'dairy-eggs',
    'meat-fish',
    'drinks',
    'grocery',
    'flowers-plants',
    'body-care',
    'arts-crafts',
    'second-hand'
] as const;

function FAQPageContent() {
    const t = useTranslations('FAQPage');

    const faqItems: FAQItem[] = [
        { question: t('what-is'), answer: t('what-is-answer'), type: 'text' },
        { question: t('is-free'), answer: t('is-free-answer'), type: 'text' },
        { question: t('categories'), answer: categories.map(cat => t(`category-${cat}`)), type: 'list' },
        { question: t('demo'), answer: t('demo-answer'), type: 'text' },
    ];

    return (
        <div className="w-full flex-1">
            <div className="overflow-y-auto h-full px-4 py-8">
                <div className="max-w-[1024px] mx-auto">
                    <h1 className="text-3xl font-bold mb-8">{t('title')}</h1>

                    <div className="grid gap-2">
                        {faqItems.map((item, index) => (
                            <div key={index}>
                                <div className="p-2">
                                    <h3 className="text-xl font-semibold mb-2">{item.question}</h3>

                                    {item.type === 'list' ? (
                                        <ul className="list-disc pl-6 space-y-2">
                                            {item.answer.map((line, i) => (
                                                <li key={i}>{line}</li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p>{item.answer}</p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default async function FAQPagePage({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    setRequestLocale(locale);
    return <FAQPageContent />;
}
