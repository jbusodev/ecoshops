import { useShopsContext } from "@/context/ShopContext";
import { useProfile } from "@/context/ProfileContext";
import { Popover, PopoverContent, PopoverTrigger } from "@nextui-org/popover";
import { Edit, Info } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "i18n/routing";

interface EditButtonProps {

}

const EditButton: React.FC<EditButtonProps> = () => {
    const t = useTranslations('Edit')
    const router = useRouter()
    const { profile } = useProfile()
    const { setSelectedShop } = useShopsContext()

    const handleVerify = () => {
        setSelectedShop(undefined)
        router.push({ pathname: '/profile', query: Object.fromEntries(new URLSearchParams(window.location.search)) })
    }

    const handleEdit = () => {
        // read the URL now: shop pages change it client-side after this component rendered
        const url = new URL(window.location.href)
        url.searchParams.set('action', 'edit')
        window.history.pushState(null, '', url.toString())
    }

    return (
        profile && profile.email_verified_at ? (
            <button onClick={handleEdit} className="btn-main flex items-center rounded-lg transition-all text-nowrap !p-0 md:!px-4">
            <Edit />
                <span className="ml-1 hidden md:inline">{t('edit')}</span>
            </button>) :
            (<div className='flex items-center gap-x-2 py-2'>
                <button className="btn-main rounded cursor-not-allowed" disabled><Edit /><span className="ml-1 hidden md:inline">{t('edit')}</span></button>
                <Popover id="popover-wrapper" className='bg-background' showArrow={true} classNames={{
                    base: "py-3 px-4 rounded border border-gray-600 bg-gradient-to-br from-background to-default-300 dark:from-default-100 dark:to-default-50",
                    arrow: "bg-default-200",
                }}>
                    <PopoverTrigger><Info className="rounded-full stroke-current cursor-pointer shrink-0" /></PopoverTrigger>
                    <PopoverContent>
                        <p>{t('verifyEmailPre')} <span className="links cursor-pointer"><button onClick={handleVerify}>{t('verifyEmail')}</button></span> {t('verifyEmailPost')}</p>
                    </PopoverContent>
                </Popover>
            </div>)
    );
}

export default EditButton;