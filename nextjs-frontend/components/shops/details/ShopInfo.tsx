'use client';
// React & Next
import React, { useEffect, useState } from 'react';
import { useSlug } from '@/hooks/useSlug';
import { usePathname, useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
// Third-party libraries
import PhoneInput from 'react-phone-number-input';
import { Clock, Globe, Lock, LockOpen, MapPin, Phone, Store, Tag } from 'lucide-react';
// Types & Constants
import { Category, DatabaseItem, ImageFile, ReportCreatePayload, Shop, ShopUpdatePayload, Type } from '@/lib/types';
import { CATEGORIES_INTL_DICT, COUNTRIES, INIT_LATITUDE, INIT_LONGITUDE, REPORT_INTL_DICT, TYPES_INTL_DICT } from '@/lib/consts';
// Utils & Validation
import { sanitizeData, slugUrl, translateDict } from '@/lib/utils';
import { useValidationSchemas, validateInput } from '@/lib/validation';
// Context Providers
import { useProfile } from '@/context/ProfileContext';
import { useShopsContext } from '@/context/ShopContext';
// Custom Hooks
import { useShops } from '@/hooks/shops';
import { useGeocoder } from '@/hooks/useGeocoding';
import { pushUrl } from '@/lib/basePath';
import { useAuth } from '@/hooks/auth';
// Shared components
import VerifiedBadge from '@/shared/VerifiedBadge';
import EditButton from '@/shared/EditButton';
import TextTruncator from '@/shared/TextTruncator';
import InputGroup from '@/shared/InputGroup';
import SelectGroup from '@/shared/SelectGroup';
import { ErrorAlert, SuccessAlert } from 'components/auth/RegisterForm';
import Spinner from '@/shared/Spinner';
import ShopCategoriesCards from '@/shared/ShopCategoriesCards';
// Module-scoped components
import { MultiSelect } from './MultiSelect/MultiSelect';
import ImageUploader from './ImageUploader/ImageUploader';
import { shopDetailsErrors } from './ShopDetails';
import AddressAutocomplete from '../AddressAutocomplete';
import { ReportButton } from '../ReportShopButton';

interface ShopInfoProps {
  // shop: Shop | undefined;
  types: Type[];
  categories: Category[];
  errors: shopDetailsErrors;
  setErrors: React.Dispatch<React.SetStateAction<shopDetailsErrors>>;
}

type reportErrors = Partial<ReportCreatePayload> & {
  message?: string;
}

const ShopInfo: React.FC<ShopInfoProps> = ({ errors, setErrors }) => {
  const locale = useLocale()
  const t = useTranslations('ShopsPage')
  const tNewShop = useTranslations('NewShop')
  const tValidation = useTranslations('Validation')

  const { location, setLocation, resetLocation, isPickingLocation, setSelectedShop, confirmedLocation } = useShopsContext()
  const searchParams = useSearchParams();
  const lat = parseFloat(searchParams.get('lat') || INIT_LATITUDE.toString())
  const lng = parseFloat(searchParams.get('lng') || INIT_LONGITUDE.toString())
  const slug = useSlug()
  const shopId = slug[0] ? parseInt(slug[0]) : 0

  const { user } = useAuth()
  const { updateShop, reportShop, unclaimShop, claimShop, shop } = useShops(lat, lng, shopId);
  const { geocodeAddress } = useGeocoder()

  const [formData, setFormData] = useState<ShopUpdatePayload>({
    name: shop?.name || '',
    status: shop?.status || 0,
    type_id: shop?.type_id || -1,
    user_id: shop?.user_id || null,
    new_images: [],
    deleted_images_ids: [],
    categories_ids: shop?.categories_ids || [],
    description: shop?.description || '',
    label: shop?.label || '',
    address: shop?.address || '',
    longitude: shop?.longitude || 0,
    latitude: shop?.latitude || 0,
    zip: shop?.zip || '',
    city: shop?.city || '',
    state: shop?.state || '',
    country: shop?.country || '',
    openingTime: shop?.openingTime || '',
    phone: shop?.phone || '',
    website: shop?.website || '',
  })

  const [reportFormData, setReportFormData] = useState<ReportCreatePayload>({
    reason: 'impersonification',
    comment: '',
    shop_id: shopId || 0
  })

  const [selectedOptions, setSelectedOptions] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false)
  const [isVisible, setIsVisible] = useState(false)

  const [message, setMessage] = useState('')
  const [reportErrors, setReportErrors] = useState<reportErrors>({ message: '' })
  const [showMoodal, setShowModal] = useState(false)

  const pathname = usePathname();
  const action = searchParams.get('action')
  const { profile, setProfile } = useProfile()
  const [canEdit, setCanEdit] = useState(false)

  // Create a new URLSearchParams object to preserve existing searchParams
  const newSearchParams = new URLSearchParams(searchParams.toString());

  // -------------------------------- URL RELATED FUNCTIONS ------------------------ //
  const addToShop = () => {
    newSearchParams.set('action', 'edit');
    pushUrl(`${pathname}?${newSearchParams.toString()}`);
  }

  const editLink = !profile?.email_verified_at ? null : shop?.user_id !== null ? (
    // <Link className="links" href={{ pathname, query: { action: 'edit' } }}>
    //   {t('contactOwner')}
    // </Link>
    null
  ) :
    <button className="links" onClick={addToShop}>
      {t('addToShop')}
    </button>

  // -------------------------------- FORM RELATED FUNCTIONS ------------------------ //
  const handleUploadImages = (files: ImageFile[]) => {
    const newImages = files.map((image) => image.file);
    setFormData(prev => ({
      ...prev,
      new_images: newImages
    }))
  }

  const handleDeleteImages = (id: string) => {
    setFormData(prev => ({
      ...prev,
      deleted_images_ids: Array.from(new Set([...(prev.deleted_images_ids || []), id])),
    }))
  }

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'type_id' ? (value !== '' ? +value : null) : value, // making sure number values
    }));
    setErrors(prev => ({
      ...prev,
      message: '',
      [name]: ''
    }))
  }

  const handleChangeReport = (event: React.ChangeEvent<HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setReportFormData(prev => ({
      ...prev,
      [name]: value, // making sure number values
    }));
    setReportErrors({})
  }

  const handleChangePhone = (value: string | undefined) => {
    setFormData(prevState => ({
      ...prevState,
      phone: value || '',
    }));
  }

  const updateFormWithAddress = (address: string): void => {
    const addressArray = address.split(',')
    let street = '';
    let npa = '';
    let city = '';
    let countryCode = null;

    // update form fields based on location format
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
      zip: npa,
      city: city,
      country: countryCode || prev.country,
    }));
  }

  // update zip/city/region in formData and updates location in context
  const handleAddressSelect = async (address: string, _lat: number, _lng: number) => {
    // get location from address and setLocation in context for GMap Pin
    try {
      const geocodedResult = await geocodeAddress(address);

      if (geocodedResult) {
        // update form fileds with address
        updateFormWithAddress(geocodedResult.formattedAddress)
        // Update location context
        setLocation({
          address: geocodedResult.formattedAddress,
          latitude: geocodedResult.latitude,
          longitude: geocodedResult.longitude
        });
        // Update form data coordinates (hidden inputs)
        setFormData(prev => ({
          ...prev,
          latitude: geocodedResult.latitude,
          longitude: geocodedResult.longitude
        }));
      }
    } catch (error) {
      console.error('Geocoding error:', error);
    }
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrors({})
    setIsLoading(true);
    setIsVisible(false);
    // frontend validation
    const { newShopSchema } = await useValidationSchemas(tValidation)
    const validatedShop = validateInput(newShopSchema, formData)
    if (!validatedShop.success) {
      setErrors(validatedShop.errors || {})
      setIsLoading(false);
      return
    }
    const result = await updateShop(shopId, formData);
    if (!result.success) {
      result.errors ? setErrors(result.errors) : null; // Update error state with field-specific errors
      result.errors?.message ? setErrors(result.errors) : null;
      setIsLoading(false);
      setIsVisible(true);
      return;
    }

    // show success alert
    setIsVisible(true)

    // clearing form images
    setFormData(prev => ({
      ...prev,
      new_images: [],
      deleted_images_ids: [],
    }))
    setSelectedShop(result.data as Shop) // ADJUST TO UPDATE SHOP IMAGES
    result.message ? setMessage(result.message) : setMessage('');
    setIsLoading(false);

    // refresh shops without reloading page
    pushUrl(slugUrl(locale, result.data as Shop))
    window.scrollTo({ top: 0 });
    // window.location.reload() // find better solution to avoid refresh
  }

  const handleCancel = (event: React.FormEvent) => {
    event.preventDefault();
    resetLocation()
    const url = new URL(window.location.href)
    url.searchParams.delete('action')
    window.history.pushState(null, '', url) // Exit edit mode
    setErrors({}); // Clear any validation errors
    setIsVisible(false); // Hide any alerts
    if (shop) {
      setFormData(sanitizeData(shop)); // Reset the form to its original state
      setSelectedOptions(shopCategories)
    }
  }
  // -------------------------------- END FORM RELATED FUNCTIONS ------------------------ //

  // -------------------------------- Shop actions functions ---------------------------- //
  const handleClaimShop = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!shopId || !profile) {
      return
    }
    setErrors({})
    setIsLoading(true)
    setIsVisible(false)

    if (shopId && profile.id) {
      const result = await claimShop(shopId, profile.id);
      setIsLoading(false)
      if (!result.success) {
        result.errors ? setErrors(result.errors) : null; // Update error state with field-specific errors
        result.errors?.message ? setErrors(result.errors) : null;
        setIsVisible(true);
        return;
      }
      const newShop = result.data as Shop

      // show success alert
      setIsVisible(true)
      // updating shops
      setSelectedShop(prev => prev ? { ...prev, user_id: newShop.user_id } : newShop)
      result.message ? setMessage(result.message) : setMessage('');
      document.getElementById('shop-details')?.scrollIntoView({ behavior: "smooth" });
    }
  }

  const handleUnclaimShop = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!shopId) {
      return
    }
    setErrors({})
    setIsLoading(true)
    setIsVisible(false)
    const result = await unclaimShop(shopId);
    setIsLoading(false);
    if (!result.success) {
      result.errors ? setErrors(result.errors) : null; // Update error state with field-specific errors
      result.errors?.message ? (setIsVisible(true), setErrors(result.errors)) : null;
      setIsVisible(true);
      return;
    }
    const newShop = result.data as Shop

    // show success alert
    setIsVisible(true)
    setSelectedShop(prev => prev ? { ...prev, user_id: newShop.user_id } : newShop)

    result.message ? setMessage(result.message) : setMessage('');
    document.getElementById('shop-details')?.scrollIntoView({ behavior: "smooth" });
  }
  // -------------------------------- END shop actions functions ------------------------ //


  const handleReport = async (event: React.FormEvent) => {
    event.preventDefault()
    setReportErrors({})
    setIsLoading(true);
    setIsVisible(false);
    // frontend validation
    const { newReportSchema } = await useValidationSchemas(tValidation)
    const validatedReport = validateInput(newReportSchema, reportFormData)
    if (!validatedReport.success) {
      setErrors(validatedReport.errors || {})
      setIsLoading(false);
      return
    }

    const result = await reportShop(shopId, reportFormData)
    if (!result.success) {
      result.errors ? setReportErrors(result.errors) : null; // Update error state with field-specific errors
      result.errors?.message ? (setIsVisible(true), setReportErrors(result.errors)) : null;
      setIsLoading(false);
      setIsVisible(true);
      return;
    }

    // show success alert
    setIsVisible(true)
    setShowModal(false)

    result.message ? setMessage(result.message) : setMessage('');
    setIsLoading(false);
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
      categories_ids: uniqueCategoryIds.sort()
    }))
  }, [selectedOptions])

  // Update form data when location changes
  useEffect(() => {
    if (location.address && isPickingLocation) {
      updateFormWithAddress(location.address)
      setFormData(prev => ({
        ...prev,
        latitude: location.latitude,
        longitude: location.longitude
      }));
    }
  }, [location]);

  // determine status based on auth, verificiation and ownership status
  useEffect(() => {
    const userCanEdit = shop?.user_id === null || profile?.id === shop?.user_id
    setCanEdit(userCanEdit || false)
  }, [profile, shop])

  // update profile state on profile update success
  useEffect(() => {
    setProfile(user)
  }, [updateShop])

  // update formData on location confirmation
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      latitude: location.latitude,
      longitude: location.longitude
    }));
  }, [confirmedLocation]);

  useEffect(() => {
    shop && setFormData(sanitizeData(shop)); // Reset the form to its original state
  }, [shop])

  const shopFullAddress = shop?.address && shop?.zip && shop?.city && shop?.country ? `${shop.address}\n${shop.zip} ${shop.city}, ${shop.country}` : '';
  const dividerClass = shop?.categories && shop.categories.length > 0 ? ' divider-after' : '';

  const categories_intl = translateDict(CATEGORIES_INTL_DICT, t, 'db') as DatabaseItem[];
  const types_intl = translateDict(TYPES_INTL_DICT, t);
  const reasons_intl = translateDict(REPORT_INTL_DICT, t) as { value: string; text: string; }[];

  // localizing existing shop categories
  const shopCategories = categories_intl.filter(c => shop?.categories_ids.includes(c.id))

  // custom components
  const LoadingButton = () => (
    <button type="button" className="flex btn-alt rounded-md" disabled>
      <svg className="animate-spin h-5 w-5 mr-3 text-theme" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" fill="transparent" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      {t('saving')}
    </button>
  );

  const ClaimShopButton = () => (
    <button
      onClick={handleClaimShop}
      className="flex items-center gap-1 btn-alt rounded-md border border-theme hover:border-transparent"
      type="button"
    >
      <Lock size={20} />
      <span className="text-nowrap">{t('claimShop')}</span>
    </button>
  );

  const UnclaimShopButton = () => (
    <button
      onClick={handleUnclaimShop}
      className="flex items-center gap-1 btn-alt rounded-md border border-theme hover:border-transparent"
      type="button"
    >
      <LockOpen size={20} />
      <span className="text-nowrap">{t('unclaimShop')}</span>
    </button>
  );

  return (
    !action || action !== 'edit' ?
      <div id="shop-details" className="max-w-7xl mx-auto px-2 sm:px-6 md:px-4 lg:px-8 -mt-20 relative z-1">
        <section className="shop-details bg-background rounded-lg shadow-xl p-6 md:p-8">
          {showMoodal ?
            // Report Modal
            <form id='report-modal' className='flex flex-col justify-center gap-4'>
              {reportErrors.message ? <ErrorAlert errorMsg={reportErrors.message} onClose={() => setIsVisible(false)} /> : null}
              <h2>{shop?.name}</h2>
              <p>{t('reportReason')}</p>
              <SelectGroup labeled={false} label={t('labels.reason')} name='reason' selectedOption={reportFormData.reason} className='w-auto' data={reasons_intl} onChange={handleChangeReport} errors={reportErrors} />
              <div className='flex flex-col'>
                <textarea name="comment" id="" placeholder={t('reportRemark')}></textarea>
                {reportErrors && reportErrors.comment ? <span className={`p-2 text-sm ${reportErrors.comment ? 'text-red-400' : 'text-green-500'}`}>{reportErrors.comment}</span> : null}
                <span className='text-xs text-gray-400'>{t('mandatoryRemark')}</span>
              </div>
              <div className='flex gap-4 flex-wrap justify-center'>
                <button type="button" onClick={() => setShowModal(false)} className="py-2 px-4 rounded bg-neutral-200 hover:bg-neutral-300 dark:bg-neutral-600 dark:hover:bg-neutral-700 transition-all" disabled={isLoading}>{t('cancel')}</button>
                <button type="submit" onClick={handleReport} className="bg-red-400 text-white hover:bg-red-400/80 transition-all rounded px-4 py-2" disabled={isLoading}>
                  {isLoading ?
                    <>
                      <Spinner className='h-5 w-5' />{t('reporting')}
                    </> :
                    t('report')}
                </button>
              </div>
            </form>
            :
            // Shop Info
            <div className="flex flex-col lg:items-start lg:justify-between gap-2">
              {isVisible && message ? <SuccessAlert successMsg={message} onClose={() => setIsVisible(false)} className="w-full" /> : null}
              <div className="title-line flex items-center mb-4 justify-between w-full sm:flex-row">
                <h1 className="flex text-4xl font-bold text-foreground items-baseline gap-x-2">
                  {shop?.name}
                  <VerifiedBadge shop={shop} />
                </h1>
                {profile && canEdit ? <ReportButton className='' onShow={() => setShowModal(true)} /> : null}
              </div>

              <div className="type-categories-line flex flex-wrap gap-3">
                {/* Shop Label & Type */}
                {shop?.label ? (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                    <Tag className="w-4 h-4 mr-1" />
                    {shop?.label}
                  </span>
                ) : null}
                {shop?.type?.name ? (
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800${dividerClass}`}>
                    <Store className="w-4 h-4 mr-1" />
                    {t(TYPES_INTL_DICT[shop.type_id])}
                  </span>
                ) : null}
                {/* Shop Categories */}
                <ShopCategoriesCards className='gap-2' categories={shopCategories} showLabels={false} />
              </div>

              <TextTruncator text={shop?.description || ''} maxHeight={50} />

              <div className="shop-info-line w-full">
                <span className="flex items-center text-gray-600 dark:text-gray-300 whitespace-pre-line">
                  <MapPin className="w-5 h-5 mr-3 text-gray-400 shrink-0" />
                  {shop?.address ? shopFullAddress : profile && profile.id === shop?.user_id ? '' : editLink}
                </span>
                <span className="flex items-center text-gray-600 dark:text-gray-300">
                  <Clock className="w-5 h-5 mr-3 text-gray-400 shrink-0" />
                  <span>{shop?.openingTime ? shop.openingTime : profile && profile.id === shop?.user_id ? '' : editLink}</span>
                </span>
                <span className="flex items-center  text-gray-600 dark:text-gray-300">
                  <Phone className="w-5 h-5 mr-3 text-gray-400 shrink-0" />
                  <span>{shop?.phone ? shop.phone : profile && profile.id === shop?.user_id ? '' : editLink}</span>
                </span>
                <span className="flex items-center text-gray-600 dark:text-gray-300">
                  <Globe className="w-5 h-5 mr-3 flex-shrink-0 text-gray-400" />
                  <div className="truncate flex-1">
                    {shop?.website ? (
                      <a href={shop.website} className="links truncate" title={shop.website}>
                        {t('toShopWebsite')}
                      </a>
                    ) : (
                        profile && profile.id === shop?.user_id ? '' : editLink
                    )}
                  </div>
                </span>
              </div>

              {profile?.email_verified_at ? (
                <div className='w-full py-2 flex md:flex-wrap justify-between gap-2'>
                  {shop?.user_id == null || shop?.user_id == profile?.id ? (
                    isLoading ? <LoadingButton /> : shop?.user_id == null ? <ClaimShopButton /> : <UnclaimShopButton />
                  ) : null}

                  {/* Show Edit button when shop is unclaimed or user is owner */}
                  {profile?.id && canEdit ?
                    <div className="w-full sm:w-auto flex justify-end sm:order-2">
                      <EditButton />
                    </div> : null}
                </div>
              ) : null}
            </div>
          }
        </section>
      </div> :
      shop && <form encType='multipart/form-data' className={`max-w-7xl mx-auto px-0 sm:px-6 lg:px-8 ${action && action !== 'edit' ? '-mt-20' : 'my-10'} relative space-y-4`}>
        <div className="bg-background rounded-lg shadow-xl md:p-8 p-4">
          <div className="flex flex-col lg:justify-between">
            <section className='flex mb-4'>
              <ImageUploader shopImages={shop?.images} onImagesChange={handleUploadImages} onImagesRemove={handleDeleteImages} />
            </section>
            <section className="title-section flex items-center mb-4 justify-between w-full sm:flex-row flex-col">
              <InputGroup defaultValue={shop?.name} name="name" label={t('labels.name')} onChange={handleChange} type="text" errors={errors} />
            </section>

            <section className="flex md:flex-row flex-col flex-wrap gap-3 mb-6 w-full items-start">
              {/* Shop Label & Type */}
              <SelectGroup className='w-full md:w-auto' name='type_id' label={t('labels.type')} onChange={handleChange} selectedOption={String(shop?.type_id)} data={types_intl} errors={errors} />
              <div className='flex flex-col items-start flex-1'>
                <label className='mandatory' htmlFor='categoriesIds'>{t('labels.categories')}</label>
                <MultiSelect
                  id='categories_ids'
                  options={categories_intl}
                  selectedOptions={selectedOptions}
                  initialOptions={shopCategories}
                  onChange={setSelectedOptions}
                  errors={errors}
                />
              </div>

              <div className="flex flex-col md:flex-row w-full">
                <label className='mandatory flex' htmlFor='description'>{t('labels.description')}</label>
                <textarea id='description' name='description' defaultValue={shop?.description || ''} onChange={handleChange} className='h-24 flex-1'></textarea>
              </div>
            </section>
            <section className="shop-details space-y-4 w-full mb-3">
              <AddressAutocomplete onAddressSelect={handleAddressSelect} value={formData?.address || ''} onChange={handleChange} errors={errors} labeled className='shrink-0' />
              <input type='number' name='latitude' value={formData.latitude} readOnly placeholder='' className='hidden' />
              <input type='number' name='longitude' value={formData.longitude} readOnly placeholder='' className='hidden' />
              <div className="flex gap-x-4">
                <input id='zip' name='zip' value={formData.zip} onChange={handleChange} placeholder={t('placeholder.zip')} />
                <input id='city' name='city' value={formData.city} onChange={handleChange} placeholder={t('placeholder.city')} />
              </div>
              <input id='state' name='state' value={formData.state || ''} onChange={handleChange} placeholder={tNewShop('form.region')} />
              <SelectGroup name='country' labeled={false} label={t('labels.country')} selectedOption={shop?.country} data={COUNTRIES} onChange={handleChange} errors={errors} />
              <div className='flex flex-col md:flex-row'>
                <label className="flex items-center text-gray-600 dark:text-gray-300" htmlFor='openingTime'>
                  <Clock className="w-5 h-5 mr-3 text-gray-400 shrink-0" />{t('labels.openingHours')}
                </label>
                <textarea id='openingTime' name='openingTime' defaultValue={shop?.openingTime || ''} onChange={handleChange} />
              </div>
              <div className='flex flex-col md:flex-row'>
                <label className="flex items-center  text-gray-600 dark:text-gray-300 mandatory" htmlFor='phone'>
                  <Phone className="w-5 h-5 mr-3 text-gray-400 shrink-0" />{t('labels.phone')}
                </label>
                <PhoneInput value={shop?.phone || ''} countries={['BE', 'FR', 'DE', 'IT', 'PT', 'ES', 'CH', 'AU']} onChange={handleChangePhone} className='flex-1' />

              </div>
              {errors && errors.phone ? <span className={`p-2 text-sm ${errors.phone ? 'text-red-400' : 'text-green-500'}`}>{errors.phone}</span> : null}
              <div className="flex flex-col md:flex-row items-baseline">
                <label className="flex text-gray-600 dark:text-gray-300 shrink-0" htmlFor='website'>
                  <Globe className="w-5 h-5 mr-3 shrink-0 text-gray-400" />{t('labels.website')}
                </label>
                <input id='website' name='website' defaultValue={shop?.website || ''} onChange={handleChange} className='truncate' />
              </div>
            </section>
          </div>
          {isVisible && errors.message ? <ErrorAlert onClose={() => setIsVisible(false)} errorMsg={errors.message} /> : null}
          <div className="gap-2 flex flex-wrap items-center justify-end mt-2">
            {!isLoading ?
              <>
                <button type="button" onClick={handleCancel} className="btn-alt rounded">{t('cancel')}</button>
                <button type="button" onClick={handleSubmit} className="btn-main rounded">{t('save')}</button>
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

      </form>
  );
};

export default ShopInfo;
