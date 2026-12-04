import React, { useState } from 'react';
import { Product, ProductUpdatePayload } from '@/lib/types';
import { Package, Archive, DollarSign, Ruler } from 'lucide-react';
import { useProfile } from '@/context/ProfileContext';
import InputGroup from 'components/shared/InputGroup';
import { ErrorAlert } from 'components/auth/RegisterForm';
import SelectGroup from 'components/shared/SelectGroup';
import { newProductErrors } from 'components/shops/details/ShopDetails';
import { AVAILABILITY } from '@/lib/consts';
import { useValidationSchemas, validateInput } from '@/lib/validation';
import { useTranslations } from 'next-intl';
import { useShops } from '@/hooks/shops';



interface ProductCardProps {
    product: Product;
    owner: number | null;
    onDelete: (_id: number) => Promise<void>;
    setMessage: React.Dispatch<React.SetStateAction<string>>;
    setIsSuccessVisible: React.Dispatch<React.SetStateAction<boolean>>;

}

export const ProductCard: React.FC<ProductCardProps> = ({ product, owner = null, onDelete, setMessage, setIsSuccessVisible }) => {
    const t = useTranslations('Products')
    const tValidation = useTranslations('Validation')

    const { profile } = useProfile()
    const { updateProduct } = useShops()

    const [formData, setFormData] = useState<ProductUpdatePayload>({
        name: product?.name || '',
        description: product?.description || '',
        unit: product?.unit || '',
        price_min: product?.price_min ?? '',
        price_max: product?.price_max ?? '',
        available: product?.available + 1,
        shop_id: product?.shop_id,
        new_images: [],
        deleted_images_ids: [],
    })
    // state for loading, success/error messages
    const [errorsState, setErrors] = useState<newProductErrors>({ message: '' })
    const [isEditing, setIsEditing] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [isVisible, setIsVisible] = useState(false)

    // state for delete modal
    const [isShown, setIsShown] = useState(false)

    const productId = product.id

    const price_min = typeof product.price_min === 'number' ? product.price_min.toFixed(2) : product.price_min
    const price_max = product.price_max === product.price_min ? '' : typeof product.price_max === 'number' ? product.price_max.toFixed(2) : product.price_max

    const handleModal = (id: number) => {
        onDelete(id)
    }

    const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = event.target;
        setFormData(prev => ({
            ...prev,
            [name]: value === "" ? "" : isNaN(Number(value)) ? value : Number(value), // making sure number values
        }));
        setErrors(prev => ({
            ...prev,
            message: '',
            [name]: ''
        }))
    }

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setIsLoading(true)

        // frontend validation
        const { newProductSchema } = await useValidationSchemas(tValidation)
        const validatedProduct = validateInput(newProductSchema, formData)
        if (!validatedProduct.success) {
            validatedProduct.errors ? setErrors(validatedProduct.errors) : null
            setIsLoading(false)
            return
        }

        setErrors({})
        setIsVisible(false);

        // API call to update product
        const result = await updateProduct(productId, formData)
        if (!result.success) {
            result.errors ? setErrors(result.errors) : null; // Update error state with field-specific errors
            setIsLoading(false)
            return
        }
        result.message ? setMessage(result.message) : null
        setIsSuccessVisible(true)
        setIsLoading(false)
    }

    return (
        !isEditing ? (
            <div className="flex-auto max-w-60 flex flex-col bg-background dark:bg-neutral-700 rounded-lg shadow-md overflow-hidden relative">
                {isShown ? <div id='delete-modal' className='absolute bg-background-alt bottom-0 top-0 right-0 left-0 p-4 flex flex-col items-center justify-center gap-y-2'>
                    <h2>{product.name}</h2>
                    <p>{t('confirmDelete')}</p>
                    <div className='flex flex-wrap justify-center gap-2'>
                        <button type="button" onClick={() => setIsShown(false)} className="py-2 px-4 rounded border border-black hover:border-transparent transition-all">{t('cancelButton')}</button>
                        <button type="button" onClick={() => handleModal(product.id)} className="bg-red-400 text-white hover:bg-red-400/80 transition-all rounded px-4 py-2">{t('confirmButton')}</button>
                    </div>
                </div> : null}
                <div className="aspect-w-16 aspect-h-9 bg-gray-200">
                    {product.images.length > 0 ? (
                        <img
                            src={product.images[0].url}
                            alt={product.name}
                            className="w-full h-48 object-cover"
                        />
                    ) : (
                            <div className="w-full h-48 flex items-center justify-center dark:bg-neutral-600">
                            <Package size={48} className="text-gray-400" />
                        </div>
                    )}
                </div>
                <div className="flex flex-col flex-1 justify-between p-4">
                    <div className="flex items-center gap-1 justify-between mb-2">
                        <h3 className="text-lg font-semibold text-foreground">{product.name}</h3>
                        <span title='availability' className={`${product.available === 0 ? 'w-2 h-2 bg-red-400 rounded-full' : 'w-2 h-2 bg-green-500 rounded-full'}`}>{product.available ? product.available > 1 ? product.available : '' : ''}</span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">{product.description}</p>

                    <div className="flex items-center justify-between text-sm text-foreground">
                        <div className="flex items-center gap-1 bg-neutral-100 dark:bg-neutral-800 py-1 px-2 rounded-lg">
                            <span>{product.price_min ? `${price_min} ${product.price_max ? ' - ' + price_max : ''} CHF` : null}
                            </span>
                        </div>
                    </div>

                    <div className='pt-2 px-2 text-sm text-gray-500 dark:text-gray-400'>
                        {product.unit}
                    </div>

                    {profile?.email_verified_at && (owner === null || profile.id === owner) ?
                        <div className="mt-4 flex justify-between items-center">
                            <button
                            onClick={() => setIsShown(true)}
                            className="text-red-600 hover:text-red-800 text-sm font-medium"
                        >
                            {t('delete')}
                        </button>
                        <button
                            onClick={() => setIsEditing(true)}
                            className="text-green-600 hover:text-green-800 text-sm font-medium"
                        >
                            {t('modify')}
                        </button>
                        </div> : null}
                </div>
            </div>
        ) :
            <form className="flex flex-col dark:bg-neutral-700 rounded-lg shadow-md overflow-hidden gap-4 lg:flex-[calc(33.333%-1rem)] md:flex-[calc(50%-1rem)] flex-[calc(100%-1rem)] relative">
                {isShown ? <div id='delete-modal' className='absolute bg-background-alt bottom-0 top-0 right-0 left-0 p-4 flex flex-col items-center justify-center gap-y-2'>
                    <h2>{product.name}</h2>
                    <p>{t('confirmDelete')}</p>
                    <div className='flex gap-2'>
                        <button type="button" onClick={() => setIsShown(false)} className="btn-alt rounded">{t('cancelButton')}</button>
                        <button type="button" onClick={() => handleModal(product.id)} className="bg-red-400 text-white hover:bg-red-400/80 transition-all rounded px-2 py-1">{t('confirmButton')}</button>
                    </div>
                </div> : null}
                <div className="aspect-w-16 aspect-h-9 bg-gray-200">
                    {product.images.length > 0 ? (
                        <img
                            src={product.images[0].url}
                            alt={product.name}
                            className="w-full h-48 object-cover"
                        />
                    ) : (
                            <div className="w-full h-48 flex items-center justify-center dark:bg-neutral-600">
                            <Package size={48} className="text-gray-400" />
                        </div>
                    )}
                </div>
                <div className="flex flex-col p-4  gap-y-2">
                    <InputGroup name='name' defaultValue={product?.name} onChange={handleChange} type='text' errors={errorsState} placeholder={t('placeholder.name')} />
                    <textarea name='description' defaultValue={product?.description} onChange={handleChange} placeholder={t('labels.description')} />

                    <div className="flex items-center justify-between text-sm text-foreground gap-2">
                        <DollarSign className='shrink-0' size={16} /><InputGroup name='price_min' defaultValue={typeof product.price_min === 'number' ? product?.price_min : undefined} onChange={handleChange} type='number' errors={errorsState} placeholder={t('placeholder.price')} />
                        <InputGroup name='price_max' defaultValue={(product.price_max !== product.price_min) ? typeof product.price_max === 'number' ? product?.price_max : undefined : ''} onChange={handleChange} type='number' errors={errorsState} placeholder={t('placeholder.price_max')} />
                    </div>
                    <div className="flex items-center gap-1" title='disponibilité'>
                        <Archive size={16} />
                        <SelectGroup label={t('labels.available')} labeled={false} name='available' data={AVAILABILITY} selectedOption={formData.available || ""} onChange={handleChange} errors={errorsState} className='flex-1' />
                    </div>

                    <div className='flex items-center gap-1'>
                        <Ruler size={16} />
                        <InputGroup name='unit' defaultValue={product?.unit} onChange={handleChange} type='text' errors={errorsState} placeholder={t('placeholder.unit')} />
                    </div>

                    {isVisible && errorsState.message ? <ErrorAlert onClose={() => setIsVisible(false)} errorMsg={errorsState.message} /> : null}

                    {!isEditing ? (
                        profile?.email_verified_at ?
                            <div className="mt-4 flex justify-between items-center">
                                <button
                                    onClick={() => setIsShown(true)}
                                    className="text-red-600 hover:text-red-800 text-sm font-medium"
                                >
                                    {t('delete')}
                                </button>
                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="text-green-600 hover:text-green-800 text-sm font-medium"
                                >
                                    {t('modify')}
                                </button>
                            </div> :
                            null) :
                        (<div className="mt-4 flex justify-between items-center">
                            <button
                                type='button'
                                onClick={() => setIsEditing(false)}
                                className="text-red-600 hover:text-red-800 text-sm font-medium"
                            >
                                {t('cancelButton')}
                            </button>
                            {!isLoading ? <button
                                type='submit'
                                onClick={handleSubmit}
                                className="btn-main rounded text-sm font-medium"
                            >
                                {t('save')}
                            </button> :
                                <button type="button" className="btn-main rounded-md" disabled>
                                    <svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" fill="transparent" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    <span className='hidden md:block'>{t('saving')}</span>
                                </button>}
                        </div>
                        )}

                </div>
            </form>
    );
};