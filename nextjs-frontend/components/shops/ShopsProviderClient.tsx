'use client';

import { ShopsProvider } from "@/context/ShopContext";
import React from "react";

interface ShopsProviderClientProps {
    children: React.ReactNode;
}

const ShopsProviderClient: React.FC<ShopsProviderClientProps> = ({ children }) => {
    return <ShopsProvider>{children}</ShopsProvider>;
}

export default ShopsProviderClient;