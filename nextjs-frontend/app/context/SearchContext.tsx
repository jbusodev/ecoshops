// context/SearchBarContext.tsx
import React, { createContext, useState, useCallback, useContext } from "react";

interface SearchContextType {
    isSearchBarVisible: boolean;
    toggleSearchBar: () => void;
}

export const SearchContext = createContext<SearchContextType>({
    isSearchBarVisible: false,
    toggleSearchBar: () => { },
});

export const SearchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isSearchBarVisible, setIsSearchBarVisible] = useState(false);

    const toggleSearchBar = useCallback(() => {
        setIsSearchBarVisible((prev) => !prev);
    }, []);

    return (
        <SearchContext.Provider value={{ isSearchBarVisible, toggleSearchBar }}>
            {children}
        </SearchContext.Provider>
    );
};

export const useSearchContext = () => {
    const context = useContext(SearchContext);
    if (context === undefined) {
        throw new Error('useSearchContext must be used within a SearchProvider');
    }
    return context;
};