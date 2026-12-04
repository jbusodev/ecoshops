// components/shared/layout/SearchIcon.tsx
'use client'
import { Search } from "lucide-react";
import React, { useContext } from "react";
import { SearchContext } from "@/context/SearchContext";

const SearchIcon: React.FC = () => {
    const { toggleSearchBar } = useContext(SearchContext);

    return (
        <button onClick={toggleSearchBar} className="p-2">
            <Search size={24} />
        </button>
    );
};

export default SearchIcon;
