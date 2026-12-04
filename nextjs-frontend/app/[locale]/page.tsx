import { setRequestLocale } from 'next-intl/server';
import Hero from '../../components/home/Hero';
import Stats from '../../components/home/Stats';
import { getCountriesCount, getShopsCount, getUserCount } from '../actions/generic';
import { customRound } from '../lib/utils';
import HowTo from '../../components/home/HowTo';

async function HomeContent() {
  const shopsCount = customRound(await getShopsCount())
  const userCount = customRound(await getUserCount())
  const countriesCount = await getCountriesCount()

  return (
    <div className='flex flex-col flex-1 overflow-auto'>
      <Hero />
      <HowTo />
      <Stats shopsCount={shopsCount} userCount={userCount} countryCount={countriesCount} />
    </div>
  );
}


export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <HomeContent />;
}
