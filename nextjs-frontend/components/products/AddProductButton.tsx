'use client'
import { useShopsContext } from "@/context/ShopContext";
import { pushUrl } from '@/lib/basePath';
import { Popover, PopoverContent, PopoverTrigger } from "@nextui-org/popover";
import { Info, Plus } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useRouter } from "i18n/routing";

interface AddProductButtonProps {
    isAuthenticated?: boolean;
    verified: boolean;
}


const AddProductButton: React.FC<AddProductButtonProps> = ({ isAuthenticated, verified = false }) => {
    const t = useTranslations('Products')
    const pathname = usePathname()
    const router = useRouter()
    const searchParams = useSearchParams()
    const [isLoading, setLoading] = useState(false)
    const { setSelectedShop } = useShopsContext()
    const action = searchParams.get('action')

    const handleShowForm = () => {
        if (pathname.split('/').pop() !== 'products') {
            setLoading(true)
            pushUrl(`${pathname}/products`)
            setLoading(false)
        }
    }

    const handleVerify = () => {
        setSelectedShop(undefined)
        router.push('/profile')
    }

    return (
        isAuthenticated ? verified && !action ?
            <button onClick={handleShowForm} className={`btn-main rounded-full !p-0 md:!py-2 md:!px-6`} disabled={isLoading}>
                {!isLoading ?
                    <Plus /> :
                    <svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" fill="transparent" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>}
                <span className="hidden md:inline">{t('addProducts')}</span>
            </button> :
            <div className='flex items-center gap-x-2 py-2'>
                <button className="btn-main !p-0 md:!py-2 md:!px-4 rounded-full cursor-not-allowed" disabled>
                    <Plus /><span className='hidden md:inline'>{t('addProducts')}</span>
                </button>
                {!verified ? <Popover id="popover-wrapper" className='bg-background' showArrow={true} classNames={{
                    base: "py-3 px-4 rounded border border-gray-600 bg-gradient-to-br from-gray to-default-300 dark:from-default-100 dark:to-default-50",
                    arrow: "bg-default-200",
                }}>
                    <PopoverTrigger><Info className="rounded-full stroke-current cursor-pointer shrink-0" /></PopoverTrigger>
                    <PopoverContent>
                        <p>{t('verifyEmailPre')} <span className="links cursor-pointer"><button onClick={handleVerify}>{t('verifyEmail')}</button></span> {t('verifyEmailPost')}</p>
                    </PopoverContent>
                </Popover> : null}
            </div>
            : null
    );
}

export default AddProductButton;