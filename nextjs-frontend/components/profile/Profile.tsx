'use client';
import React, { useState } from "react";
import 'react-phone-number-input/style.css';
import { CircleUser, Edit2, UserX, X } from "lucide-react";
import { Link, useRouter } from "i18n/routing";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { LANGUAGE_INTL_DICT } from "@/lib/consts";
import { Shop, UserUpdatePayload } from "@/lib/types";
import { sanitizeData, translateDict } from "@/lib/utils";
import { useValidationSchemas, validateInput } from "@/lib/validation";
import { useAuth } from "@/hooks/auth";
import { useProfile } from "@/context/ProfileContext";
import PhoneInput from "react-phone-number-input";
import SelectGroup from "../shared/SelectGroup";
import VerifiedBadge from "../shared/VerifiedBadge";
import { ErrorAlert, newUserErrors, SuccessAlert } from "components/auth/RegisterForm";
import ResendVerification from "./ResendVerification";
import ShopItem from "../shops/ShopItem";

// interface ProfileProps {
//     onSelectShop: (_shopId: number | null) => void;
// }

type deleteUserErrors = Partial<UserUpdatePayload> & {
    message?: string;
}

const Profile: React.FC = () => {
    const t = useTranslations('ProfilePage')
    const tValidation = useTranslations('Validation')

    const router = useRouter()
    const searchParams = new URLSearchParams(useSearchParams())

    const { profile, setProfile, updateProfile } = useProfile();
    const { deleteUser, updateLocale, updateUser, resendEmailVerification } = useAuth()

    const [isEditing, setEditing] = useState(false);
    const [showMoodal, setShowModal] = useState(false);

    const [formData, setFormData] = useState<UserUpdatePayload & { email: string, shops: Shop[], locale: string }>({
        politeness: profile?.politeness || '',
        lastname: profile?.lastname || '',
        firstname: profile?.firstname || '',
        email: profile?.email || '',
        address: profile?.address || '',
        state: profile?.state || '',
        city: profile?.city || '',
        company: profile?.company || '',
        country: profile?.country || '',
        zip: profile?.zip || '',
        phone: profile?.phone || '',
        shops: profile?.shops || [],
        email_verified_at: profile?.email_verified_at || undefined,
        locale: profile?.locale || '',
    });
	
    const [errors, setErrors] = useState<newUserErrors>({ message: '' });
    const [errorDeleteUser, setErrorsDeleteUser] = useState<deleteUserErrors>({})
    const [message, setMessage] = useState('')
    const [isLoading, setIsLoading] = useState(false);
    const [isChangingLocale, setIsChangingLocale] = useState(false)
    const [isVisible, setIsVisible] = useState(false);

    const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = event.target;

        setErrors((prev) => {
            if (name === 'fullname') {
                return {
                    ...prev,
                    firstname: '', // Default to empty if no first name is entered
                    lastname: '',   // Default to empty if no last name is entered
                };
            } else {
                return {
                    ...prev,
                    [name]: value,
                };
            }
        })
        setFormData((prev) => {
            if (name === 'fullname') {
                const [firstname, ...rest] = value.split(' ');
                const lastname = rest.join(' '); // Handle cases with multiple words in the last name
                return {
                    ...prev,
                    firstname: firstname || '', // Default to empty if no first name is entered
                    lastname: lastname || '',   // Default to empty if no last name is entered
                };
            } else {
                return {
                    ...prev,
                    [name]: value,
                };
            }
        })
    };

    const handleChangePhone = (value: string | undefined) => {
        setErrors(prev => ({
            ...prev,
            phone: ''
        }))
        setFormData(prevState => ({
            ...prevState,
            phone: value || '',
        }));
    };

    const handleCancel = (event: React.FormEvent) => {
        event.preventDefault();
        setEditing(false); // Exit edit mode
        setErrors({}); // Clear any validation errors
        setIsVisible(false); // Hide any alerts
        if (profile) {
            setFormData(sanitizeData(profile)); // Reset the form to its original state
        }
    }

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setErrors({})

        setIsLoading(true);
        setIsVisible(false);

        // frontend Validation
        const { updateUserSchema } = await useValidationSchemas(tValidation)
        const validatedUser = validateInput(updateUserSchema, formData)
        if (!validatedUser.success) {
            setErrors(validatedUser.errors || {})
            setIsLoading(false);
            setIsVisible(true)
            return
        }

        const result = await updateUser(formData);
        setIsLoading(false);
        if (!result.success) {
            console.log('Errors: ', errors)
            result.errors ? setErrors(result.errors) : null;
            setIsVisible(true);
            return;
        }
        updateProfile(result.data.user)

        // show success alert
        setIsVisible(true)
        result.message ? setMessage(result.message) : null;
        // turn off edit mode
        setEditing(false)
		
		document.getElementById('profile-info')?.scrollIntoView({ behavior: "smooth" });
    };

    const handleEditLocale = async (event: React.ChangeEvent<HTMLSelectElement>) => {
        const { value } = event.target;
        const newLocale = { locale: value }
        // frontend validation
        const { updateUserLocaleSchema } = await useValidationSchemas(tValidation)
        const validatedLocale = validateInput(updateUserLocaleSchema, newLocale)
        if (!validatedLocale.success) {
            setErrors(validatedLocale.errors || {})
            setIsLoading(false);
            return
        }
        const result = await updateLocale(newLocale);
        if (!result.success) {
            result.errors ? setErrors(result.errors) : null
        }
        result.message ? setMessage(result.message) : null
        setProfile(prev => {
            if (!prev) return prev;

            return {
                ...prev,
                locale: formData.locale
            }
        })

        setIsVisible(true)
        setIsChangingLocale(false)
		document.getElementById('profile-info')?.scrollIntoView({ behavior: "smooth" });
    }

    const handleDeleteUser = async () => {
        setIsLoading(true)
        setErrorsDeleteUser({})
        await deleteUser()

        // clearing cookies and redirecting
        router.push('/shops')
    }

    // console.log(formData)
    const isVerified = profile?.email_verified_at !== null ? true : false

    const languages_intl = translateDict(LANGUAGE_INTL_DICT, t) as { value: string; text: string; }[]
    const languages = new Set(languages_intl.sort((a, b) => a.text.localeCompare(b.text)))

    return (
        <div className="bg-background-alt flex flex-col overflow-y-auto h-full">
            {/* Header */}
            <header className="bg-gradient-to-r from-green-600 to-green-400 text-white">
                <div className="container mx-auto flex flex-wrap items-center justify-between py-4 px-6">
                    <h1 className="text-2xl font-bold">{t('myaccount')}</h1>
                    <button onClick={() => (setIsVisible(false), setEditing(true))} className="bg-background text-green-600 px-4 py-2 rounded shadow hover:bg-gray-100 dark:hover:bg-background-alt" disabled={isEditing}>
                        {t('editProfile')}
                    </button>
                </div>
            </header >

            {!isEditing ?
                <div className="content py-8 md:pb-0">
                    {/* Avatar Section */}
                    <section className="container mx-auto px-2 mb-8 md:px-6">
                        <div className="flex flex-col items-center bg-background rounded-lg shadow-lg p-6 space-y-6 md:space-y-0">
                            {/* Profile Picture */}
                            <div className="flex flex-col items-center relative">
                                {/* profile image */}
                                <CircleUser className="h-16 w-16">
                                    {/* <button className="absolute bottom-0 right-0 bg-green-600 text-white p-2 rounded-full shadow hover:bg-green-700">
                                        <ImageDown className="w-full h-full m-auto scale-75" />
                                    </button> */}
                                </CircleUser>
                                <div className="flex items-center">
                                    <h2 className="text-2xl font-bold text-foreground">{profile?.firstname} {profile?.lastname}</h2>
                                    <VerifiedBadge user={profile} />
                                </div>
                            </div>
                            {!isVerified ?
                                <ResendVerification text={t('verifiedStatus')} linkText={t('sendVerifyEmail')} sendEmailAction={resendEmailVerification} />
                                : null}
                        </div>
                    </section>
                    {/* Details Section */}
                    {showMoodal ?
                        <section className="container mx-auto px-2 mb-8 md:px-6">
                            <div className="flex flex-col items-center bg-background rounded-lg shadow-lg p-6 space-y-6 md:space-y-0 gap-y-4">
                                <h2>{profile?.firstname} {profile?.lastname}</h2>
                                <p className="py-4 text-center">{t.rich('confirmDelete', { important: (chunks) => <b>{chunks}</b>, br: () => <br /> })}</p>
                                <div className='flex gap-2'>
                                    <button type="button" onClick={() => setShowModal(false)} className="py-2 px-4 rounded bg-neutral-200 hover:bg-neutral-300 dark:bg-neutral-600 dark:hover:bg-neutral-700 transition-all">{t('cancelButton')}</button>
                                    <button type="button" onClick={handleDeleteUser} className="bg-red-400 text-white hover:bg-red-400/80 transition-all rounded px-4 py-2" disabled={isLoading}>{isLoading ? t('deleting') : t('confirmButton')}</button>
                                </div>
                            </div>
                        </section>

                        :
                        <section id="profile-info" className="container mx-auto px-2 mb-8 md:px-6">
                            <div className="grid gap-6">
                                <div className="bg-background rounded-lg shadow-lg p-6 space-y-2">
                                    {isVisible && message ? <SuccessAlert successMsg={message} onClose={() => setIsVisible(false)} /> : null}
                                    {isVisible && errorDeleteUser.message ? <ErrorAlert errorMsg={errorDeleteUser.message} onClose={() => setIsVisible(false)} /> : null}
                                    <h3 className="text-xl font-bold text-foreground mb-2" id="user-information">{t('info')}</h3>
                                    {/* Contact Information */}
                                    <ul className="text-foreground space-y-2 *:flex *:flex-wrap">
                                        <li>
                                            <span className="font-medium text-foreground w-1/2">{t('labels.politeness')}</span>{' '}
                                            <span className="flex-1">{profile?.politeness}</span>
                                        </li>
                                        <li>
                                            <span className="font-medium text-foreground w-1/2">{t('labels.phone')}</span>{' '}
                                            <span className="flex-1">{profile?.phone}</span>
                                        </li>
                                        <li>
                                            <span className="font-medium text-foreground w-1/2">{t('labels.email')}</span>{' '}
                                            <span className="flex-1">{profile?.email}</span>
                                        </li>
                                        <li>
                                            <span className="font-medium text-foreground w-1/2">{t('labels.company')}</span>{' '}
                                            <span className="flex-1">{profile?.company}</span>
                                        </li>
                                        <li>
                                            <span className="font-medium text-foreground w-1/2">{t('labels.address')}</span>{' '}
                                            <span className="flex-1">{profile?.address}</span>
                                        </li>
                                        <li>
                                            <span className="font-medium text-foreground w-1/2">{t('labels.postCity')}</span>{' '}
                                            <span className="flex-1">{profile?.zip} {profile?.city}</span>
                                        </li>
                                        <li>
                                            <span className="font-medium text-foreground w-1/2">{t('labels.state')}</span>{' '}
                                            <span className="flex-1">{profile?.state}</span>
                                        </li>
                                        <li>
                                            <span className="font-medium text-foreground w-1/2">{t('labels.country')}</span>{' '}
                                            <span className="flex-1">{profile?.country}</span>
                                        </li>
                                    </ul>
                                    {/* User Preferences */}
                                    <h3 className="text-xl font-bold text-foreground mt-4 mb-2" id="user-preferrences">{t('preferences')}</h3>
                                    <div className="flex text-foreground">
                                        {!isChangingLocale ? (
                                            <>
                                                <div className="grid grid-cols-2 w-full items-center">
                                                    <span>{t('labels.locale')}</span>
                                                    <div className="flex items-center">
														<span className="flex-1">{[...languages].find(item => item.value === profile?.locale)?.text || ''}</span>
														<Edit2 onClick={() => (setIsChangingLocale(true), setMessage(''))} />
													</div>
                                                </div>
                                                
                                            </>
                                        ) :
                                            <>
                                                <div className="grid md:grid-cols-2 w-full items-center">
                                                    <span>{t('labels.locale')}</span>
                                                    <div className="flex items-center">
														<SelectGroup selectedOption={profile?.locale} className="shrink-0 flex-1" labeled={false} name="locale" label={t('locale')} data={[...languages]} onChange={handleEditLocale} errors={[]} />
														<X className="text-red-400 cursor-pointer" onClick={() => setIsChangingLocale(false)} />
													</div>
                                                </div>
                                            </>
                                        }
                                    </div>
                                    <div className="grid sm:grid-cols-2 items-center">
                                        <div><span>{t('deleteAccount')}</span></div>
                                        <button onClick={() => setShowModal(true)} className="flex items-center gap-x-2 grid-cols-2 rounded px-4 border-2 border-red-400 hover:border-transparent text-red-400 transition-all" >
                                            <UserX className="shrink-0" /><span>{t('deletePermanently')}</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </section>
                    }
                    {/* Shops Section */}
                    <section id="profile-shops" className="container mx-auto px-2 md:px-6 mb-8">
                        <div className="bg-background rounded-lg shadow-lg p-6">
                            <h3 className="text-xl font-bold text-foreground mb-4">{t('myShops')} {profile?.shops && profile?.shops.length > 0 ? `(${profile?.shops.length})`: ''}</h3>
                            {profile?.shops && profile?.shops.length > 0 ? (
                                <div className="grid gap-2 xl:grid-cols-2">
                                    {profile.shops.map((shop) => (
                                        <ShopItem approvedBadge key={shop.id} shop={shop} />
                                    ))}
                                </div>
                            ) : (
                                <p>
                                    {t('noShops')}{' '}
                                        {profile?.email_verified_at ? <Link href={{ pathname: "/shops/add", query: Object.fromEntries(searchParams) }} className="links">
                                        {t('addShop')}
                                        </Link> : <ResendVerification text={t('toAddShop')} linkText={t('verifyEmail')} sendEmailAction={resendEmailVerification} />}
                                </p>
                            )}
                        </div>
                    </section>
                </div>
                :
                <form className="content pb-8 md:pb-0 bg-background-alt">
                    {/* Profile Section */}
                    <section className="container mx-auto mt-8 px-6">
                        <div className="flex flex-col items-center bg-background rounded-lg shadow-lg p-6 space-y-6 md:space-y-0">
                            {/* Profile Picture */}
                            <div className="relative">
                                <CircleUser className="h-16 w-16" />
                                {/* <button className="absolute bottom-0 right-0 z-10 bg-green-600 text-white p-2 rounded-full shadow hover:bg-green-700 w-8 h-8">
                                    <ImageDown className="w-full h-full m-auto scale-75" />
                                </button> */}
                            </div>
                            {/* User Information */}
                            <input type="text" id="fullname" name="fullname" defaultValue={`${profile?.firstname} ${profile?.lastname}`} onChange={handleChange} placeholder={t('placeholder.fullname')} className={`text-foreground ${errors.firstname || errors.lastname ? 'border border-red-400' : ''}`} />
                            {(errors.firstname || errors.lastname) &&
                                <div className="flex flex-col w-full">
                                    <span className="text-red-400 text-sm md:w-3/4">{errors.firstname}</span>
                                </div>}
                        </div>
                    </section>
                    {/* Details Section */}
                    <section className="container mx-auto px-6">
                        {/* Contact Information */}
                        <div className="bg-background rounded-lg shadow-lg p-6">
                            {isVisible && errors.message ? <ErrorAlert onClose={() => setIsVisible(false)} errorMsg={errors.message} /> : null}
                            <h3 className="text-xl font-bold text-foreground mb-4">{t('info')}</h3>
                            <div className="text-foreground space-y-2 flex flex-col">
                                <SelectGroup name="politeness" className="items-center" selectedOption={formData.politeness} label={t('labels.politeness')} errors={errors} onChange={handleChange} />
                                <div className="flex items-center flex-col md:flex-row">
                                    <label className="md:w-1/3 font-medium text-foreground" htmlFor="phone">{t('labels.phone')}</label>{' '}
                                    <PhoneInput value={formData.phone} onChange={handleChangePhone} className={`w-full ${errors.phone ? 'border border-red-400' : ''}`} />
                                </div>
                                {errors.phone && <div className="flex md:justify-end"><span className="text-red-400 text-sm md:w-3/4">{errors.phone}</span></div>}
                                <div className="flex items-center flex-col md:flex-row">
                                    <label className="md:w-1/3 font-medium text-foreground" htmlFor="email">{t('labels.email')}</label>{' '}
                                    <input className="" type="email" id="email" name="email" defaultValue={profile?.email} onChange={handleChange} placeholder={t('placeholder.email')} disabled />
                                </div>
                                <div className="flex items-center flex-col md:flex-row">
                                    <label className="md:w-1/3 font-medium text-foreground" htmlFor="address">{t('labels.address')}</label>{' '}
                                    <input type="text" id="address" name="address" defaultValue={profile?.address} onChange={handleChange} placeholder={t('placeholder.address')} />
                                </div>
                                {errors.address && <div className="flex md:justify-end"><span className="text-red-400 text-sm md:w-3/4">{errors.address}</span></div>}
                                <div className="flex items-center flex-col md:flex-row">
                                    <label className="md:w-1/3 font-medium text-foreground" htmlFor="company">{t('labels.company')}</label>{' '}
                                    <input type="text" id="company" name="company" defaultValue={profile?.company} onChange={handleChange} placeholder={t('placeholder.company')} />
                                </div>
                                {errors.address && <div className="flex md:justify-end"><span className="text-red-400 text-sm md:w-3/4">{errors.company}</span></div>}
                                <div className="flex items-center flex-col md:flex-row">
                                    <label className="md:w-1/3 font-medium text-foreground" htmlFor="zip">{t('labels.postCity')}</label>{' '}
                                    <div className="flex flex-col gap-2 md:flex-row w-full">
                                        <input type="text" id="zip" name="zip" defaultValue={profile?.zip} onChange={handleChange} placeholder={t('placeholder.zip')} />
                                        <input type="text" id="city" name="city" defaultValue={profile?.city} onChange={handleChange} placeholder={t('placeholder.city')} />
                                    </div>
                                </div>
                                {errors.zip && <div className="flex md:justify-end"><span className="text-red-400 text-sm md:w-3/4">{errors.zip}</span></div>}
                                {errors.city && <div className="flex md:justify-end"><span className="text-red-400 text-sm md:w-3/4">{errors.city}</span></div>}
                                <div className="flex items-center flex-col md:flex-row">
                                    <label className="md:w-1/3 font-medium text-foreground" htmlFor="state">{t('labels.state')}</label>{' '}
                                    <input type="text" id="state" name="state" defaultValue={profile?.state} onChange={handleChange} placeholder={t('placeholder.state')} />
                                </div>
                                {errors.state && <div className="flex md:justify-end"><span className="text-red-400 text-sm md:w-3/4">{errors.state}</span></div>}
                                <div className="flex items-center flex-col md:flex-row">
                                    <label className="md:w-1/3 font-medium text-foreground" htmlFor="country">{t('labels.country')}</label>{' '}
                                    <input type="text" id="country" name="country" defaultValue={profile?.country} onChange={handleChange} placeholder={t('placeholder.country')} />
                                </div>
                                {errors.country && <div className="flex md:justify-end"><span className="text-red-400 text-sm md:w-3/4">{errors.country}</span></div>}
                                <div className="gap-2 flex items-center justify-end">
                                    {!isLoading ?
                                        <>
                                            <button type="button" onClick={handleCancel} className="btn-alt rounded">{t('cancelButton')}</button>
                                            <button type="button" onClick={handleSubmit} className="btn-main rounded">{t('saveButton')}</button>
                                        </>
                                        :
                                        <button type="button" className="btn-main rounded-md" disabled>
                                            <svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" fill="transparent" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            {t('saving')}
                                        </button>
                                    }
                                </div>
                            </div>
                        </div>
                    </section>
                </form>
            }
        </div >
    );
}

export default Profile;
