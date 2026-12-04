// context/ViewBarContext.tsx
import React, { createContext, useState, useContext } from "react";

interface ViewContextType {
    view: 'list' | 'map';
    setView: React.Dispatch<React.SetStateAction<'list' | 'map'>>;
}

export const ViewContext = createContext<ViewContextType | undefined>(undefined);

export const ViewProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [view, setView] = useState<'list' | 'map'>('list');

    return (
        <ViewContext.Provider value={{ view, setView }}>
            {children}
        </ViewContext.Provider>
    );
};

export const useView = () => {
    const context = useContext(ViewContext);
    if (context === undefined) {
        throw new Error('useView must be used within a Provider');
    }
    return context;
};