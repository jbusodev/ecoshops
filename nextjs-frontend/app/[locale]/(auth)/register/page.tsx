import { setRequestLocale } from 'next-intl/server';
import RegisterForm from 'components/auth/RegisterForm';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'EcoShops - Register',
};

async function RegisterContent() {
  return <RegisterForm />;
}


export default async function RegisterPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <RegisterContent />;
}
