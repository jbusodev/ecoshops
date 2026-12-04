import { Profile } from "@/context/ProfileContext";
import { Shop } from "@/lib/types";
import { ShieldCheck, ShieldX } from 'lucide-react';
import { useTranslations } from "next-intl";

interface VerifiedBadgeProps {
    shop?: Shop | null;
    user?: Profile | null;
}

const VerifiedBadge: React.FC<VerifiedBadgeProps> = ({ shop, user }) => {
    const t = useTranslations('Verified')
    const title = shop ? t('verifiedOwner') : t('verifiedEmail');

    if (user) {
        return (
            user?.email_verified_at ? (
                <div className="verified-badge" title={title}>
                    <ShieldCheck size={20} color="#16a34a" className='shrink-0' />
                </div>
            ) : (
                <div className="unverified-badge" title={t('unverifiedEmail')}>
                    <ShieldX size={20} color="#f87171" className='shrink-0' />
                </div>
            )
        );
    }

    return (
        shop?.user_id && shop.user_id !== null ? (
            <div className="verified-badge" title={title}>
                <ShieldCheck size={20} color="#16a34a" className='shrink-0' />
            </div>
        ) : (
            null
        )
    );
}

export default VerifiedBadge;