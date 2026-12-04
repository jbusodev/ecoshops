// components/shared/layout/Search.tsx
"use client";

import React, { useCallback } from "react";
import { LucideSearch } from "lucide-react"; // adjust import based on your setup
import SearchBar from "components/shops/SearchBar";
import { useSearchContext } from "@/context/SearchContext";
import { Shop } from "@/lib/types";
import { usePathname } from "i18n/routing";
import { useSearchParams } from "next/navigation";
import { useShops } from "@/hooks/shops";

interface SearchProps {
    initialShops?: Shop[];
}

const SearchContent: React.FC<SearchProps> = () => {
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const { isSearchBarVisible, toggleSearchBar } = useSearchContext();


    const lat = parseFloat(searchParams.get('lat') || '')
    const lng = parseFloat(searchParams.get('lng') || '')
    const searchTerm = searchParams.get('search') || '';
    const categoryId = searchParams.get('category') || '';
    const { searchShops } = useShops(lat, lng, 0, searchTerm, categoryId);

    // Search filter
    const handleSearch = useCallback((searchTerm: string) => {
        searchShops(searchTerm)
    }, [searchParams.get('search'), searchParams.get('category')]);

    const isShopsPage = pathname.startsWith("/shops");

    if (!isShopsPage) return null;

    return (
        <div className="flex justify-end w-full">
            {/* Search Icon */}
            <button id="searchToggle" onClick={toggleSearchBar} className="p-2 order-3">
                <LucideSearch size={24} />
            </button>
            {/* Conditional Rendering of SearchBar */}
            {isSearchBarVisible && (
                <div className="z-10 top-full right-0 order-2 w-full">
                    <SearchBar onSearch={handleSearch} />
                </div>
            )}
        </div>
    );
};


export const Search: React.FC<SearchProps> = (props) => {
    return (
        <SearchContent {...props} />
    );
};
