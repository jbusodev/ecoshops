'use client';
import React, { useEffect, useState } from 'react';
import { Category, Product, ProductCreatePayload, ShopUpdatePayload, Type } from '@/lib/types';
import '@/styles/shops.css';

import { Link } from 'i18n/routing';
import { useTranslations } from 'next-intl';
import { usePathname, useSearchParams } from 'next/navigation';
import { INIT_LATITUDE, INIT_LONGITUDE } from '@/lib/consts';
import { useProfile } from '@/context/ProfileContext';
import { useShopsContext } from '@/context/ShopContext';
import { useShops } from '@/hooks/shops';
import BackButton from '@/shared/BackButton';
import { ErrorAlert, SuccessAlert } from 'components/auth/RegisterForm';
import { ProductForm } from '@/products/ProductForm/ProductForm';
import { ProductList } from '@/products/ProductList/ProductList';
import AddProductButton from '@/products/AddProductButton';
import ShopInfo from './ShopInfo';
import ImageCarousel from './ImageCarousel';

interface ShopDetailsProps {
  types: Type[];
  categories: Category[];
}

export type shopDetailsErrors = Partial<ShopUpdatePayload> & {
  message?: string;
}

export type newProductErrors = Partial<ProductCreatePayload> & {
  message?: string;
}

const ShopDetails: React.FC<ShopDetailsProps> = ({ types, categories }) => {
  const t = useTranslations('ShopsPage')

  const pathname = usePathname()
  const tailPathname = pathname.split('/').pop()
  const searchParams = useSearchParams()
  const lat = parseFloat(searchParams.get('lat') || INIT_LATITUDE.toString())
  const lng = parseFloat(searchParams.get('lng') || INIT_LONGITUDE.toString())
  const action = searchParams.get('action')
  const shopId = parseInt(pathname.split('/')[3] || '')

  const { deleteProduct, shop } = useShops(lat, lng, shopId)
  const { selectedShop } = useShopsContext()

  const { profile } = useProfile()
  const [products, setProducts] = useState<Product[]>(shop?.products || []);

  const [errors, setErrors] = useState<shopDetailsErrors>({ message: '' })
  const [errorsProducts, setProductErrors] = useState<newProductErrors>({ message: '' })
  const [messageProducts, setProductMessage] = useState('')
  const [canAdd, setCanAdd] = useState(false)
  const [isVisible, setIsVisible] = useState(false)

  const handleDelete = async (productId: number) => {
    const result = await deleteProduct(productId)
    if (!result.success) {
      result.errors?.message ? setProductErrors(result.errors) : null;
      setIsVisible(true)
      return
    }
    setIsVisible(true)
    setProductMessage(result.message ? result.message : '')
  }

  // determine status based on auth, verificiation and ownership status
  useEffect(() => {
    const userCanAdd = selectedShop?.user_id === null || (profile?.id === selectedShop?.user_id)
    setCanAdd(userCanAdd || false)
  }, [profile])

  useEffect(() => {
    shop && setProducts(shop?.products)
  }, [shop])

  const shopImages = shop?.images && shop.images.length > 0 ? shop?.images : [];

  return (
    <div className="overflow-y-auto h-full bg-background-alt relative">
      {!action && <BackButton withArrow className="fixed pt-4 z-20" />}
      {/* Hero Section with Carousel */}
      {!action && action !== 'edit' ?
        <div className="w-full h-2/5 relative">
          <ImageCarousel images={shopImages} />
        </div> :
        null}
      <ShopInfo types={types} categories={categories} errors={errors} setErrors={setErrors} />

      {/* Products Section */}
      {!action ? (
        <div className="max-w-7xl mx-auto px-2 sm:px-6 md:px-4 lg:px-8 py-12 z-1">
          <section id='products' className='bg-background p-8 shadow-xl rounded-lg'>
            <div className="flex md:flex-wrap justify-between items-center mb-4">
              <h3 className="text-2xl font-bold text-foreground">{t('products')} ({products && products?.length})</h3>
              {profile && canAdd && tailPathname !== 'products' ?
                <div><AddProductButton isAuthenticated={!!profile && Object.keys(profile).length > 0} verified={!!profile?.email_verified_at} /></div>
                : null}
            </div>
            {isVisible && errorsProducts?.message ? <ErrorAlert id='errorNotice' className='mb-4' onClose={() => setIsVisible(false)} errorMsg={errorsProducts.message} /> : null}
            {isVisible && messageProducts ? <SuccessAlert id='successNotice' className='mb-4' onClose={() => setIsVisible(false)} successMsg={messageProducts} /> : null}
            {tailPathname === 'products' ? (
              <ProductForm setMessage={setProductMessage} setIsSuccessVisible={setIsVisible} />
            ) : products && products.length > 0 ?
                <ProductList onDelete={handleDelete} setMessage={setProductMessage} setIsSuccessVisible={setIsVisible} owner={shop?.user_id || null} />
              :
              <p>{t('noProducts')}
                {!profile &&
                  <span>
                    {' '}
                    <Link className="links" href="/login">{t('loginText')}</Link>{' '}
                    {t('loginCTA')}
                  </span>}
              </p>}
          </section>
        </div>
      ) :
        null
      }
    </div>
  );
};

export default ShopDetails;
