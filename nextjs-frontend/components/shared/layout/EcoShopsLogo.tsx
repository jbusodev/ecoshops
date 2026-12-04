'use client';
import Image from "next/image";
import { Link } from "i18n/routing";
import { withBasePath } from "@/lib/basePath";

const EcoShopsLogo: React.FC = () => {
    return (
        <Link href="/" className={`md:block`}>
            <Image
                className="h-auto max-h-16 dark:hidden"
                priority={true}
                src={withBasePath("/assets/images/ecoshops_logo.svg")}
                alt="EcoShops"
                width={200}
                height={51}
                style={{ width: '200px', maxWidth: '100%', height: 'auto' }}
            />
            <Image
                className="h-auto max-h-16 hidden dark:block"
                priority={true}
                src={withBasePath("/assets/images/ecoshops_logo_dark.svg")}
                alt="EcoShops"
                width={200}
                height={51}
                style={{ width: '200px', maxWidth: '100%', height: 'auto' }}
            />
        </Link>
    );
}

export default EcoShopsLogo;
