'use client'
import { useShopsContext } from "@/context/ShopContext";
import { useSlug } from '@/hooks/useSlug';
import { Popover, PopoverContent, PopoverTrigger } from "@nextui-org/popover";
import { Info, Plus } from "lucide-react";
import { Link, useRouter } from "i18n/routing";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useAuth } from "@/hooks/auth";

interface AddShopButtonProps {
  isAuthenticated?: boolean;
  className?: string;
}


const AddShopButton: React.FC<AddShopButtonProps> = ({ className }) => {
  const { user } = useAuth()
  const t = useTranslations('ShopsPage')
  const router = useRouter()
  const slug = useSlug()
  const searchParams = useSearchParams()
  const { setSelectedShop } = useShopsContext()

  const handleVerify = () => {
    setSelectedShop(undefined)
    router.push({ pathname: '/profile', query: Object.fromEntries(searchParams) })
  }

  return (
    user ? user.email_verified_at && slug.length === 0 ?
	  <Link href={{ pathname: '/shops/add', query: Object.fromEntries(searchParams) }} onClick={() => setSelectedShop(undefined)} className={`${className} btn-main rounded-full !p-0 md:!px-4`}>
        <Plus />
        <span className="hidden md:inline">{t('add-button')}</span>
      </Link>
      :
      <div className='flex items-center rounded-full gap-x-2 p-0 cursor-not-allowed'>
		<button className={`btn-main rounded-full cursor-not-allowed !p-0 md:!px-4`} disabled>
          <Plus />
          <span className='hidden md:inline text-nowrap'>{t('add-button')}</span>
        </button>
        {!user.email_verified_at ?
          <Popover id="popover-wrapper" className='bg-background' showArrow={true} classNames={{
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

export default AddShopButton;