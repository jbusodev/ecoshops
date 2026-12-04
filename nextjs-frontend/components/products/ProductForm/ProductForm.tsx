import React, { useState } from 'react';
import { useSlug } from '@/hooks/useSlug';
import { pushUrl } from '@/lib/basePath';
import ImageUploader from 'components/shops/details/ImageUploader/ImageUploader';
import { ImageFile, ProductCreatePayload } from '@/lib/types';
import { ShoppingBag, Package, DollarSign, Archive, ImagePlus, Ruler } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import { ErrorAlert } from '@/auth/RegisterForm';
import { newProductErrors } from '@/shops/details/ShopDetails';
import { useShops } from '@/hooks/shops';
import { useValidationSchemas, validateInput } from '@/lib/validation';

interface ProductFormProps {
    // onSubmit: (_product: ProductCreatePayload) => Promise<boolean>;
    onImagesChange?: (_files: ImageFile[]) => void;
    setMessage: React.Dispatch<React.SetStateAction<string>>;
    setIsSuccessVisible: React.Dispatch<React.SetStateAction<boolean>>;
}


export const ProductForm: React.FC<ProductFormProps> = ({ setMessage, setIsSuccessVisible }) => {
    const t = useTranslations('Products')
    const tValidation = useTranslations('Validation')

    // getting products from the current shop
    const { createProduct } = useShops();
    const slug = useSlug();
    const id = slug ? parseInt(slug[0]) : null;

    const pathname = usePathname()
    const [formData, setFormData] = useState<ProductCreatePayload>({
        name: '',
        description: '',
        unit: '',
        price_min: '',
        price_max: '',
        available: 1,
        shop_id: id || null,
        new_images: []
    });
    const [errors, setErrors] = useState<newProductErrors>({ message: '' });
    const [isVisible, setIsVisible] = useState(false)

    const clearForm = () => {
        setFormData(prev => ({
            ...prev,
			name: '',
            description: '',
            unit: '',
            price_min: '',
            price_max: '',
            available: 1,
            new_images: []
        }))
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
            [name]: value === "" ? "" : isNaN(Number(value)) ? value : Number(value)
        }));
        setErrors(prev => ({
            ...prev,
            message: '',
            [name]: ''
        }))
    }

    const handleCancel = (event: React.FormEvent) => {
        event.preventDefault();
        // return to product list
        pushUrl(pathname.replace('/products', '')) // Exit edit mode
        setErrors({}); // Clear any validation errors
        setIsVisible(false); // Hide any alerts
        clearForm()
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrors({})
        setIsVisible(false);

        // frontend validation
        const { newProductSchema } = await useValidationSchemas(tValidation)
        const validatedProduct = validateInput(newProductSchema, formData)
        if (!validatedProduct.success) {
            setErrors(validatedProduct.errors || {})
            return true
        }

        const result = await createProduct(formData)
        if (!result.success) {
            result.errors ? setErrors(result.errors) : null; // Update error state with field-specific errors
            result.errors?.message ? setErrors(result.errors) : null;
            return false;
        }

        // show success alert
        setIsSuccessVisible(true)
        setMessage(result.message ? result.message : '')
        clearForm()
    };

    return (
        <form className="space-y-6">
            {isVisible && errors?.message ? <ErrorAlert id='errorNotice' onClose={() => setIsVisible(false)} errorMsg={errors.message} /> : null}
            <div className="flex flex-wrap justify-around gap-6">

                <div className="flex-auto space-y-4">
                    <div>
                        <label htmlFor='name' className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-400 mb-1">
                            <ShoppingBag size={16} />
                            {t('labels.name')}
                        </label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                            placeholder={t('placeholder.name')}
                        />
                        {errors && errors.name ? <span className={`p-2 text-sm ${errors.name ? 'text-red-400' : 'text-green-500'}`}>{errors.name}</span> : null}
                    </div>

                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-400 mb-1">
                            <Package size={16} />
                            {t('labels.description')}
                        </label>
                        <textarea
                            name='description'
                            value={formData.description}
                            onChange={handleChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 h-32"
                            placeholder={t('placeholder.description')}
                        />
                        {errors && errors.description ? <span className={`p-2 text-sm ${errors.description ? 'text-red-400' : 'text-green-500'}`}>{errors.description}</span> : null}
                    </div>

                    <div className="grid gap-4">
                        <div>
                            <label htmlFor='price_min' className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-400 mb-1">
                                <DollarSign size={16} />
                                {t('labels.price')}
                            </label>
                            <input
                                type="number"
                                min={0}
                                step={0.1}
                                name='price_min'
                                value={formData.price_min || ''}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                placeholder="0.00"
                            />
                            {errors && errors.price_min ? <span className={`p-2 text-sm ${errors.price_min ? 'text-red-400' : 'text-green-500'}`}>{errors.price_min}</span> : null}
                        </div>

                        <div>
                            <label htmlFor='price_max' className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-400 mb-1" >
                                <DollarSign size={16} />
                                {t('labels.price_max')}
                            </label>
                            <input
                                type='number'
                                min={0}
                                step={0.1}
                                onChange={handleChange}
                                name='price_max'
                                value={formData.price_max || ''}
                                className='w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500'
                                placeholder={t('placeholder.price_max')}
                            />
                            {errors && errors.price_max ? <span className={`p-2 text-sm ${errors.price_max ? 'text-red-400' : 'text-green-500'}`}>{errors.price_max}</span> : null}
                        </div>
                    </div>
                </div>

                <div className="flex-1 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-400 mb-1">
                                <Ruler size={16} />
                                {t('labels.unit')}
                            </label>
                            <input
                                type="text"
                                name='unit'
                                value={formData.unit}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                placeholder={t('placeholder.unit')}
                            />
                            {errors && errors.unit ? <span className={`p-2 text-sm ${errors.unit ? 'text-red-400' : 'text-green-500'}`}>{errors.unit}</span> : null}
                        </div>

                        <div>
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-400 mb-1" >
                                <Archive size={16} />
                                {t('labels.available')}
                            </label>
                            <input
                                type='number'
                                min={0}
                                onChange={handleChange}
                                name='available'
                                value={formData.available || ''}
                                className='w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500'
                                placeholder={t('placeholder.available')}
                            />
                            {errors && errors.available ? <span className={`p-2 text-sm ${errors.available ? 'text-red-400' : 'text-green-500'}`}>{errors.available}</span> : null}
                        </div>
                    </div>

                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-400 mb-1">
                        <ImagePlus size={16} />
                        {t('labels.images')}
                    </label>
                    <ImageUploader
                        onImagesChange={handleChangeImages}
                        maxFiles={5}
                    />
                </div>
            </div>

            <div className="flex md:flex-wrap justify-between gap-2">
                <button type='button' onClick={handleCancel} className='py-2 px-4 bg-background-alt hover:bg-gray-200 dark:hover:bg-neutral-700 transition-all rounded'>{t('cancelButton')}</button>
                <button type="button" onClick={handleSubmit} className="btn-main rounded">{t('addProductButton')}</button>
            </div>
        </form>
    );
};