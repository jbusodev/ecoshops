'use client';
import React, { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { Category, CRIFShop, DatabaseItem, ImageFile, ShopCreatePayload, Type } from '@/lib/types';
import '@/styles/shops.css';

import { Link } from 'i18n/routing';
import { AlertTriangle, ArrowLeft, Info } from 'lucide-react';
import { useProfile } from '@/context/ProfileContext';
import ImageUploader from './ImageUploader/ImageUploader';
import Spinner from 'components/shared/Spinner';
import AddressAutocomplete from '../AddressAutocomplete';
import SelectGroup from 'components/shared/SelectGroup';
import PhoneInput from 'react-phone-number-input';
import { Popover, PopoverContent, PopoverTrigger } from '@nextui-org/popover';
import InputGroup from 'components/shared/InputGroup';
import { MultiSelect } from './MultiSelect/MultiSelect';
import { CATEGORIES_INTL_DICT, COUNTRIES, INIT_LATITUDE, INIT_LONGITUDE, TYPES_INTL_DICT } from '@/lib/consts';
import { useShopsContext } from '@/context/ShopContext';
import { useGeocoder } from '@/hooks/useGeocoding';
import { ErrorAlert } from 'components/auth/RegisterForm';
import { useTranslations } from 'next-intl';
import { translateDict } from '@/lib/utils';
import { useValidationSchemas, validateInput } from '@/lib/validation';
import { useSearchParams } from 'next/navigation';

interface AddShopProps {
    types: Type[];
    categories: Category[];
    onChangeShop: (_shopId: number) => void;
}

type ShopCreateErrors = Partial<ShopCreatePayload> & {
    message?: string;
}

const NewShop: React.FC<AddShopProps> = () => {
    const t = useTranslations('NewShop');
    const tValidation = useTranslations('Validation')

    const [errors, setErrors] = useState<ShopCreateErrors>({ message: '' });
    const [infos, setInfos] = useState<ShopCreateErrors>({ message: '' })
    const [isVisible, setIsVisible] = useState(false)
    const [isReturning, setIsReturning] = useState(false)
    const [isChecking, setIsChecking] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [isSaved, setIsSaved] = useState(false)

    // location and geocoding
    const { location, setLocation, resetLocation, isPickingLocation, handleCreateShop } = useShopsContext()
    const { geocodeAddress } = useGeocoder()

    // shop categories
    const [selectedOptions, setSelectedOptions] = useState<Category[]>([])

    const [formData, setFormData] = useState<ShopCreatePayload>({
        name: '',
        description: '',
        status: 0,
        address: location.address || '',
        latitude: location.latitude || INIT_LATITUDE,
        longitude: location.longitude || INIT_LONGITUDE,
        state: "",
        city: "",
        zip: "",
        country: "",
        openingTime: "",
        label: "",
        phone: "",
        website: "",
        type_id: 0,
        user_id: null,
        new_images: [],
        categories_ids: []
    })
    const [isOwner, setIsOwner] = useState(false)
    const { profile } = useProfile()

    const handleReturn = () => {
        setIsReturning(true)
    }

    const handleChangeImages = (files: ImageFile[]) => {
        const newImages = files.map((image) => image.file);
        setFormData(prev => ({
            ...prev,
            new_images: newImages
        }))
    };

    const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = event.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'type_id' ? (value !== '' ? +value : null) : value, // making sure number values
        }));
        setErrors(prev => ({
            ...prev,
            [name]: ''
        }))
		name === 'name' ? setInfos({}) : null
    };

    const handleChangePhone = (value: string | undefined) => {
        setFormData(prevState => ({
            ...prevState,
            phone: value || '', // If value is undefined, set to empty string
        }));
        setErrors(prev => ({
            ...prev,
            phone: ''
        }))
    };

    // update formData on Shop name verification (CRIF register result, full app only)
    // eslint-disable-next-line no-unused-vars
    const updateFormwithCRIF = async (shop: CRIFShop) => {
        const shopInfo = shop.postalAddress
        const shortAddress = shopInfo && `${shopInfo?.street} ${shopInfo?.houseNumber}`
        const fullAddress = `${shortAddress}, ${shopInfo.city}`
        setErrors(prev => ({
            ...prev,
            name: '',
            address: '',
            city: '',
            country: '',
            state: '',
            zip: ''
        }))
        setFormData(prev => ({
            ...prev,
            name: shop?.companyName || prev.name,
            address: shortAddress || prev.address,
            city: shopInfo?.city || prev.city,
            country: shopInfo?.country || prev.country,
            state: shopInfo?.regionCode || prev.state,
            zip: shopInfo?.zip || prev.city,
        }))

        if (fullAddress) {
            try {
                const geocodedResult = await geocodeAddress(fullAddress);

                if (geocodedResult) {
                    updateFormWithAddress(geocodedResult.formattedAddress)
                    // Update form data with coordinates
                    setFormData(prev => ({
                        ...prev,
                        latitude: geocodedResult.latitude,
                        longitude: geocodedResult.longitude
                    }));

                    // Optionally update location context
                    setLocation({
                        address: geocodedResult.formattedAddress,
                        latitude: geocodedResult.latitude,
                        longitude: geocodedResult.longitude
                    });
                }
            } catch (error) {
                console.error('Geocoding error:', error);
            }
        }
    }

    const updateFormWithAddress = (address: string): void => {
        const addressArray = address.split(',')
        let street = '';
        let npa = '';
        let city = '';
        let countryCode = null;

        // update form form based on location format
        switch (addressArray.length) {
            // when location is imprecise - i.e. XXXX+XX, city, country
            case 2: {
                const parts = addressArray[0].trim().split(' ');
                street = parts[0];
                city = parts.slice(1).join(' '); // Join remaining parts into a single string
                countryCode = COUNTRIES.find(country => country.name === addressArray[1].trim())?.id;
                break;
            }
            // When location is known
            case 3: {
                street = addressArray[0];
                const [npaPart, ...cityParts] = addressArray[1].trim().split(' ');
                npa = npaPart;
                city = cityParts.join(' '); // Join remaining parts into a single string
                countryCode = COUNTRIES.find(country => country.name === addressArray[2].trim())?.id;
                break;
            }
            // other unusual formats
            default: {
                street = location.address
                break;
            }
        }
        setErrors(prev => ({
            ...prev,
            name: '',
            address: '',
            city: '',
            country: '',
            state: '',
            zip: ''
        }))
        setFormData(prev => ({
            ...prev,
            address: street,
            latitude: location.latitude || 0,
            longitude: location.longitude || 0,
            zip: npa,
            city: city,
            country: countryCode || prev.country
        }));
    }

    // Verify shop integrity on CRIF API
    const handleVerifyShop = async () => {
        setIsChecking(true)
        setInfos({})
        const verifiedShop = await checkCompany(formData?.name, t('verifyDemo'));
        setIsChecking(false)
        setIsVisible(true)
        setInfos(prev => ({ ...prev, name: verifiedShop.message }))
    }

    // update zip/city/region in formData and updates location in context
    const handleAddressSelect = async (address: string, _lat: number, _lng: number) => {
        // get location from address and setLocation in context for GMap Pin
        try {
            const geocodedResult = await geocodeAddress(address);

            if (geocodedResult) {
                updateFormWithAddress(geocodedResult.formattedAddress)
                // Update form data with coordinates
                setFormData(prev => ({
                    ...prev,
                    latitude: geocodedResult.latitude,
                    longitude: geocodedResult.longitude
                }));
                // Optionally update location context
                setLocation({
                    address: geocodedResult.formattedAddress,
                    latitude: geocodedResult.latitude,
                    longitude: geocodedResult.longitude
                });
            }
        } catch (error) {
            console.error('Geocoding error:', error);
        }
    }

    // set Owner when checkbox checked
    const handleCheckboxChange = (event: ChangeEvent<HTMLInputElement>) => {
        const isChecked = event.target.checked
        setIsOwner(isChecked);

        const userId = profile?.id ? profile.id : null
        setFormData(prev => ({
            ...prev,
            user_id: isChecked ? userId : null,
        }));
    };

    const handleClearForm = () => {
        setIsSaved(false)
        resetLocation()
        setFormData({
            name: '',
            description: '',
            status: 0,
            address: location.address || '',
            latitude: location.latitude || INIT_LATITUDE,
            longitude: location.longitude || INIT_LONGITUDE,
            state: "",
            city: "",
            zip: "",
            country: "",
            openingTime: "",
            label: "",
            phone: "",
            website: "",
            type_id: 0,
            user_id: null,
            new_images: [],
            categories_ids: []
        })
		
        setSelectedOptions([])
    }

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setIsLoading(true)

        // frontend validation
		const { newShopSchema } = await useValidationSchemas(tValidation)
        const validatedUser = validateInput(newShopSchema, formData)
        if (!validatedUser.success) {
            setErrors(validatedUser.errors || {})
            setIsLoading(false);
            return
        }
        const createdShop = await handleCreateShop(formData)
        if (!createdShop.success) {
            createdShop.data ? setErrors(createdShop.data) : null;
            createdShop.errors?.message ? (setIsVisible(true), setErrors(createdShop.errors)) : null;
            setIsLoading(false)
            return
        }
        setIsLoading(false)
        resetLocation()
        handleClearForm()
        setIsSaved(true)
		document.getElementById('successModal')?.scrollIntoView({behavior: "smooth"});
    }

    // update formData on MultiSelect interaction 
    useEffect(() => {
        setErrors(prev => ({
            ...prev,
            categories_ids: []
        }))

        const uniqueCategoryIds = [...new Set(selectedOptions.map((c) => c.id))];

        setFormData(prev => ({
            ...prev,
            categories_ids: uniqueCategoryIds
        }))
    }, [selectedOptions])

    // Update form data when location changes
    useEffect(() => {
        if (location.address && isPickingLocation) {
            updateFormWithAddress(location.address)
        }
    }, [location]);

    const userId = profile?.id
    const types_intl = translateDict(TYPES_INTL_DICT, t);
    const categories_intl = translateDict(CATEGORIES_INTL_DICT, t, 'db') as DatabaseItem[];

    const searchParams = new URLSearchParams(useSearchParams());
    return (
        <div className="bg-background-alt flex flex-col overflow-y-auto h-full">
            {/* Header */}
            <header className="bg-gradient-to-r from-green-600 to-green-400 text-white">
                <div className="container mx-auto flex items-center justify-between py-4 px-6 gap-x-3">
                    <div className='w-auto'>
                        {!isReturning ?
                            <Link onClick={handleReturn} href={{ pathname: '/shops', query: searchParams.toString() }} className="bg-white text-green-600 px-4 py-2 rounded shadow hover:bg-gray-100 flex">
                                <ArrowLeft /><span className='hidden md:inline'>{t('backButton')}</span>
                            </Link> :
                            <button className="flex bg-white text-green-600 px-4 py-2 rounded shadow" disabled>
                                <Spinner />
                                <span className='hidden md:inline'>{t('returning')}</span>
                            </button>}
                    </div>
                    <h1 className="text-2xl font-bold flex-1 text-center">{t('headline')}</h1>
                </div>
            </header >

            <form onSubmit={handleSubmit} className="content md:px-2 relative">
                {/* Success Overlay */}
                {isSaved ?
                    <div className='absolute flex right-0 left-0 h-full z-10 items-center justify-center'>
                        <div id="successModal" className='mx-auto md:w-3/4 w-[90vw] flex flex-col gap-2 items-center bg-background text-foreground px-16 py-8 rounded-md border shadow-xl'>
                            {t.rich('shopAdded')}
                            <div className='flex flex-col md:flex-row gap-2 md:gap-4'>
                                {!isReturning ?
                                    <Link onClick={handleReturn} href={{ pathname: '/shops', query: searchParams.toString() }} className="flex items-center bg-neutral-100 px-4 py-2 rounded hover:bg-gray-200">
                                        <span className='hidden md:inline'>{t('backButton')}</span>
                                    </Link> :
                                    <button className="flex bg-background-alt px-4 py-2 rounded shadow" disabled>
                                        <Spinner />
                                        <span className='hidden md:inline'>{t('returning')}</span>
                                    </button>}
                                <button type="button" className="btn-main rounded" onClick={handleClearForm}>{t('addAnotherShop')}</button>
                            </div>
                        </div>
                    </div> : null
                }
                <section className={`${isSaved ? 'blur' : ''} relative container mx-auto my-4 md:my-8 p-3 md:px-6 bg-background rounded-lg shadow gap-y-3 flex flex-col`}>

                    <div className='space-y-4'>
                        <h3>{t('images')}</h3>
                        <div className="bg-white rounded-xl">
                            <ImageUploader
                                onImagesChange={handleChangeImages}
                                maxFiles={5}
                                name='new_images'
                            />
                        </div>
                    </div>
                    <div className='space-y-4'>
                        <h3>{t('details')}</h3>
                        <div className="flex md:space-x-4 gap-y-4 flex-col md:flex-row items-baseline">
                            <div className={`company-check flex-col w-full`}>
                                <div className={`flex w-full rounded-r ${errors.name ? 'border border-red-400' : ''}`}>
                                    <input type='text' name='name' onChange={handleChange} value={formData.name} placeholder={t('form.name')} />
                                    {isChecking ?
                                        <button type='button' className='btn-main rounded-r gap-x-1' disabled><Spinner />{t('verifying')}</button>
                                        :
                                        <button type='button' onClick={handleVerifyShop} className='btn-main rounded-r gap-x-1' disabled={formData.name.length < 1}>{t('verifyShop')}
                                            <Popover showArrow>
                                                <PopoverTrigger><Info /></PopoverTrigger>
                                                <PopoverContent className='bg-background text-sm shadow p-2 rounded text-justify'>
                                                    <p>{t('verifyInfo')}</p><p className='flex items-center gap-x-1 text-cyan-400'><AlertTriangle />{t('verifyDisclaimer')}</p>
                                                </PopoverContent>
                                            </Popover>
                                        </button>}
                                </div>
                                {errors && errors.name ? <span className={`text-sm ${errors.name ? 'text-red-400' : 'text-green-500'}`}>{errors.name}</span> : null}
                                {isVisible && !errors.message && infos ? <span className={`flex items-center gap-x-1 text-sm ${infos.name ? 'text-cyan-600' : 'hidden'}`}>{infos.name}</span> : null}
                            </div>
                            <SelectGroup className='w-full flex-1 md:flex-auto' selectedOption={formData.type_id} name='type_id' data={types_intl} label={t('form.shopType')} labeled={false} onChange={handleChange} errors={errors} />
                        </div>
                        <InputGroup type='text' name='label' onChange={handleChange} placeholder={t('form.label')} formData={formData} errors={errors} />
                        <MultiSelect id='categories_ids' options={categories_intl} selectedOptions={selectedOptions} onChange={setSelectedOptions} errors={errors} />
                        <textarea name='description' onChange={handleChange} value={formData.description || ''} placeholder={t('form.description')} className={`${errors.description ? 'border border-red-500' : ''} `} />
                        {errors && errors.description ? <span className={`text-sm ${errors.description ? 'text-red-400' : 'text-green-500'}`}>{errors.description}</span> : null}
                        <AddressAutocomplete onAddressSelect={handleAddressSelect} value={formData.address} onChange={handleChange} errors={errors} />
                        <span className='text-xs text-gray-500'>{t('notice.address')}</span>
                        <input type='number' name='latitude' value={formData.latitude || ''} readOnly placeholder='' className='hidden' />
                        <input type='number' name='longitude' value={formData.longitude || ''} readOnly placeholder='' className='hidden' />

                        <div className='flex space-x-4'>
                            <InputGroup type='text' name='zip' onChange={handleChange} errors={errors} formData={formData} placeholder={t('form.postcode')} />
                            <InputGroup type='text' name='city' onChange={handleChange} errors={errors} formData={formData} placeholder={t('form.city')} />
                        </div>
                        <InputGroup type='text' name='state' onChange={handleChange} errors={errors} formData={formData} placeholder={t('form.region')} />
                        <SelectGroup name='country' label={t('form.country')} labeled={false} selectedOption={formData.country} data={COUNTRIES} onChange={handleChange} errors={errors} />
                        <textarea name='openingTime' onChange={handleChange} placeholder={t('form.openingHours')} />
                        <PhoneInput onChange={handleChangePhone} value={formData.phone || ''} placeholder={t('form.phone')} className={`${errors.phone ? 'border border-red-500' : ''}`} />
                        {errors && errors.phone ? <span className={`text-sm ${errors.phone ? 'text-red-400' : 'text-green-500'}`}>{errors.phone}</span> : null}
                        <input type='text' name='website' onChange={handleChange} placeholder={t('form.website')} />
                    </div>
                    <div className='flex items-center'>
                        <input type='checkbox' id='owner' name='owner' className='w-auto' checked={isOwner} onChange={handleCheckboxChange} />
                        <label htmlFor="owner" className=''>{t('ownerCheck')}</label>
                        <input type='text' name='user_id' id='user_id' value={isOwner ? userId : ''} readOnly={true} className='w-0 invisible' />
                    </div>
                    {isVisible && errors.message ? <ErrorAlert onClose={() => setIsVisible(false)} errorMsg={errors.message} /> : null}
                    <div className="flex items-center md:justify-end w-full">
                        {!isLoading ?
                            <button type="button" onClick={handleSubmit} className="btn-main rounded-md flex-1 md:flex-none" disabled={isReturning}>{t('saveButton')}</button>
                            :
                            <button type="button" className="btn-main rounded-md flex-1 md:flex-none" disabled>
                                <svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" fill="transparent" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                {t('saving')}
                            </button>
                        }
                    </div>
                </section>
            </form>
        </div >
    )
}

/**
 * Company check against the CRIF commercial register (server-side API route with partner
 * credentials in the full app). Not available in the static demo.
 */
async function checkCompany(_companyName: string, demoMessage: string): Promise<{ message: string; companyName?: undefined }> {
    return { message: demoMessage };
}

export default NewShop;
