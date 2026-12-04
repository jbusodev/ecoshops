"use client";

import { NextUIProvider } from "@nextui-org/system";
import { NextIntlClientProvider } from "next-intl";
import React from "react";
import { ProfileProvider } from "../context/ProfileContext";
import { SearchProvider } from "../context/SearchContext";
import { ShopsProvider } from "../context/ShopContext";
import { Shop } from "../lib/types";
import { ViewProvider } from "../context/ViewContext";
import SpaPathRestore from "@/shared/SpaPathRestore";
import { useAuth } from "@/hooks/auth";


type ProvidersProps = {
  children: React.ReactNode;
  shops: Shop[] | [];
  messages?: any; /* internationalization object */
  locale: string;
};

const Providers: React.FC<ProvidersProps> = ({ children, messages, locale }) => {
  const { user } = useAuth();
  const timeZone = 'Europe/Zurich';
  return (
    <NextUIProvider>
      <NextIntlClientProvider messages={messages} locale={locale} timeZone={timeZone}>
        <ProfileProvider initialProfile={user}>
          <ViewProvider>
            <SearchProvider>
              <ShopsProvider>
                <SpaPathRestore />
                {children}
              </ShopsProvider>
            </SearchProvider>
          </ViewProvider>
        </ProfileProvider>
      </NextIntlClientProvider>
    </NextUIProvider >
  );
};

export default Providers;
