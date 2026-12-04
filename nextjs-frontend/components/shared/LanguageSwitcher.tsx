// components/LanguageSwitcher.tsx
'use client';

import { usePathname } from 'next/navigation';
import { routing } from '@/../i18n/routing';
import { withBasePath } from '@/lib/basePath';
import { useState } from 'react';
import { useLocale } from 'next-intl';
import { ChevronDown, Globe } from 'lucide-react';

const LanguageSwitcher = ({ className, dropdown = false }: { className?: string; dropdown?: boolean; }) => {
  const locale = useLocale()
  const pathname = usePathname() // `/{locale}/...`, kept in sync with client-side shop navigation
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Full page load: each locale is a separate set of static pages with its own messages.
  const handleLanguageChange = (language: string) => {
    const rest = pathname.split('/').slice(2).join('/');
    window.location.assign(withBasePath(`/${language.toLowerCase()}${rest ? `/${rest}` : ''}${window.location.search}`));
  };

  return (
    <div className={`flex space-x-2 ${className}`}>
      {/* Button to toggle dropdown */}
      {dropdown ?
        <>
          <button onClick={() => setIsDropdownOpen(!isDropdownOpen)} className="flex px-2 py-1 gap-1 rounded items-center">
            <Globe className='w-5 h-5' strokeWidth={2} />
            {locale.toUpperCase()}
            <ChevronDown className={isDropdownOpen ? '-scale-y-100' : ''} />
          </button>

          {isDropdownOpen && (
            <div className="absolute top-full bg-background-alt shadow-md rounded-md mt-2 z-20">
              {routing.locales.map((lang) => (
                lang !== locale ?
                  <button
                    key={lang}
                    onClick={() => {
                      handleLanguageChange(lang);
                      setIsDropdownOpen(false); // Close the dropdown after selection
                    }}
                    className="block w-full px-4 py-2 text-left"
                  >
                    {lang.toUpperCase()}
                  </button> :
                  null
              ))}
            </div>
          )}
        </> :
        (<div className="space-x-2">
          {routing.locales.map(lang => (
            <button
              key={lang}
              onClick={() => handleLanguageChange(lang)}
              className={`px-2 py-1 rounded ${locale === lang ? 'font-bold bg-neutral-200 dark:bg-neutral-700' : ''}`}
            >
              {lang.toUpperCase()}
            </button>
          ))}
        </div>)
      }
    </div>
  );
};

export default LanguageSwitcher;