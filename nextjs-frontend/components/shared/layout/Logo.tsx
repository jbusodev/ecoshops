'use client';
import Image from "next/image";
import { withBasePath } from '@/lib/basePath';

interface LogoProps {
    title?: string;
}

const Logo: React.FC<LogoProps> = ({ title }) => {
    return (
        <div className="mx-auto">
            <Image width="64"
                height="64"
                src={withBasePath(`/assets/icon/logo.svg`)}
                alt='EcoShops logo'
                title={title}
                priority={true} />
        </div>
    );
}

export default Logo;