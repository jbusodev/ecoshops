// components/SearchBar.tsx
"use client";
import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useShopsContext } from '@/context/ShopContext';
import { useTranslations } from 'next-intl';

interface SearchBarProps {
  onSearch: (_searchTerm: string) => void;
  initialValue?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch }) => {
  const t = useTranslations('Search')

  const router = useRouter();
  const searchParams = useSearchParams();
  const { setSelectedShop } = useShopsContext()
  const [searchTerm, setSearchTerm] = useState<string>('');

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const searchTerm = e.currentTarget.value.trim();

      // Call onSearch and trigger the search logic when Enter is pressed
      onSearch(searchTerm);

      const newSearchParams = new URLSearchParams(window.location.search);

      setSelectedShop(undefined)
      // update the URL with search
      if (searchTerm !== '') {
        newSearchParams.set('search', searchTerm);
      } else {
        newSearchParams.delete('search');
      }

      const newUrl = `/shops?${newSearchParams.toString()}`;
      router.replace(newUrl);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
  };

  useEffect(() => {
    const query = searchParams.get('search') || '';
    setSearchTerm(query);
  }, [searchParams]);

  const inputRef = useRef<HTMLInputElement>(null);

  // focus searchBar on toggle
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  return (
    <div className="searchbar">
      <input
        ref={inputRef}
        type="text"
        placeholder={t("searchplaceholder")}
        className="w-full p-2 border border-gray-300 rounded"
        value={searchTerm}
        onChange={handleSearchChange}
        onKeyDown={handleKeyDown}
        enterKeyHint='search'
      />
    </div>
  );
};

export default SearchBar;
