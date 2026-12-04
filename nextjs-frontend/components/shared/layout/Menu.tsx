// components/Menu.tsx
'use client';
import React, { useState } from 'react';
import { User, Menu as MenuIcon, LogOut, LogIn, Map, UserPen } from 'lucide-react';
import LanguageSwitcher from '../LanguageSwitcher';
import { Link, useRouter } from 'i18n/routing';
import { useLocale, useTranslations } from 'next-intl';
import { useAuth } from '@/hooks/auth';
import { useSearchParams } from 'next/navigation';

const Menu: React.FC = () => {
  const { authenticated, user, logout } = useAuth()
  const t = useTranslations('Menu')
  const locale = useLocale()

  const searchParams = useSearchParams()
  const query = Object.fromEntries(searchParams.entries())
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isDisconnecting, setIsDisconnecting] = useState(false);

  const toggleMenu = () => setIsOpen(!isOpen);

  const handleLogout = async () => {
    try {
      setIsDisconnecting(true)
      await logout();
      router.push({ pathname: '/', query: query });
      setIsDisconnecting(false)
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  return (
    <div className="max-w-7xl py-2 px-2 sm:px-6 lg:px-4 relative flex items-center">
      {/* Hamburger Icon */}
      <button onClick={toggleMenu} className="p-2 block md:hidden">
        <MenuIcon size={24} />
      </button>

      <div className='flex items-center'>
        {/* Language Toggle */}
        <LanguageSwitcher dropdown className='justify-center hidden md:flex' />

        {/* Menu Items */}
        <ul className="hidden md:flex items-center text-xl">
          <li className='px-4'>
            <Link href={{ pathname: "/shops", query: query }} className="flex items-center space-x-2">
              <Map className="w-5 h-5 shrink-0" />
              <span>{t('find')}</span>
            </Link>
          </li>
          {authenticated ? (
            <li className='px-4'>
              <Link href={{ pathname: '/profile', query: query }} className="flex items-center space-x-2" title={t('profile')}>
                  <User className="w-5 h-5 shrink-0" />
                  {/* <span>{t('profile')}</span> */}
              </Link>
            </li>
          ) : null}
          {user ? (
            <li className=''>
              <button onClick={handleLogout} className="flex items-center bg-red-400 text-white rounded-lg" disabled={isDisconnecting} title={t('logout')}>
                {/* <span>{t('logout')}</span> */}
                {isDisconnecting ?
                  <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" fill="transparent" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg> :
                  <LogOut className="w-5 h-5 shrink-0" />}
              </button>
            </li>
          ) : (
            <>
              <li className='px-4'>
                  <Link href={{ pathname: "/login", query: query }} className="flex items-center space-x-2">
                  <LogIn className="w-5 h-5 shrink-0" />
                  <span>{t('login')}</span>
                </Link>
              </li>
              <li className='px-4'>
                  <Link href={{ pathname: "/register", query: query }} className="flex items-center space-x-2">
                  <UserPen className="w-5 h-5 shrink-0" />
                  <span>{t('signup')}</span>
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className={`absolute z-20 right-0 py-4 flex flex-col gap-4 md:gap-2 top-full min-w-56 w-fit bg-background rounded-lg shadow-lg transform transition-transform duration-300 ease-out ${isOpen ? 'pacity-100' : 'scale-95 opacity-0 pointer-events-none'}`}>

          <LanguageSwitcher className='justify-center' />
          {/* Menu Items */}
          <ul className="text-xl flex flex-col gap-4 md:gap-2">
            <li className='px-4'>
              <Link href={{ pathname: "/shops", query: query }} className="flex items-center space-x-2">
                <Map className="w-5 h-5 shrink-0" />
                <span>{t('find')}</span>
              </Link>
            </li>
            {user ? (
              <li className='px-4'>
                <Link href={{ pathname: '/profile', query: query }} locale={locale} className="flex items-center space-x-2">
                    <User className="w-5 h-5 shrink-0" />
                    <span>{t('profile')}</span>
                </Link>
              </li>
            ) : null}
            {user ? (
              <li className='px-4 text-red-400 rounded-bl-lg rounded-br-lg'>
                <button onClick={handleLogout} className={`flex items-center space-x-2 ${isDisconnecting ? 'cursor-not-allowed' : ''}`} disabled={isDisconnecting}>
                  <LogOut className="w-5 h-5 shrink-0" />
                  <span>{t('logout')}</span>
                  {isDisconnecting ? <svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" fill="transparent" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg> : null}
                </button>
              </li>
            ) : (
              <>
                <li className='px-4'>
                    <Link href={{ pathname: "/login", query: query }} className="flex items-center space-x-2">
                      <LogIn className="w-5 h-5 shrink-0" />
                      <span>{t('login')}</span>
                    </Link>
                </li>
                  <li className='px-4'>
                    <Link href={{ pathname: "/register", query: query }} className="flex items-center space-x-2">
                      <UserPen className="w-5 h-5 shrink-0" />
                      <span>{t('signup')}</span>
                    </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

export default Menu;
