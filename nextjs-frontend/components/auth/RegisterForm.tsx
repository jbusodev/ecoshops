'use client';
import React, { useState } from 'react';
import { Link } from 'i18n/routing';
import LanguageSwitcher from '../shared/LanguageSwitcher';
import { UserRegisterPayload } from '@/lib/types';
import InputGroup from '../shared/InputGroup';
import SelectGroup from '../shared/SelectGroup';

import 'react-phone-number-input/style.css';
import PhoneGroup from '../shared/PhoneGroup';
import Logo from '../shared/layout/Logo';
import { useLocale, useTranslations } from 'next-intl';
import { useAuth } from '@/hooks/auth';
import { useValidationSchemas, validateInput } from '@/lib/validation';

export interface newUserErrors {
  message?: string;
  email?: string;
  password?: string;
  password_confirmation?: string;
  politeness?: string;
  lastname?: string;
  firstname?: string;
  company?: string;
  address?: string;
  state?: string;
  country?: string;
  zip?: string;
  city?: string;
  phone?: string;
}

const RegisterForm: React.FC = () => {
  const locale = useLocale()
  const t = useTranslations('Register')
  const tValidation = useTranslations('Validation')

  const { register } = useAuth({ redirectIfAuthenticated: '/shops', middleware: 'guest' });

  const [formData, setFormData] = useState<UserRegisterPayload>({
    email: '',
    politeness: '',
    lastname: '',
    firstname: '',
    password: '',
    password_confirmation: '',
    company: '',
    address: '',
    state: '',
    country: '',
    zip: '',
    city: '',
    phone: '',
    locale: locale
  });
  const [errors, setErrors] = useState<newUserErrors>({ message: '' });
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [isVisible, setIsVisible] = useState(false);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setErrors({});
    setIsVisible(false);
    const { name, value } = event.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleChangePhone = (value: string | undefined) => {
    setFormData(prevState => ({
      ...prevState,
      phone: value || '', // If value is undefined, set to empty string
    }));
  };

  // Form Submit
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrors({});
    setIsVisible(false);
    setIsLoading(true);

    // frontend validation
    const { authUserSchema } = await useValidationSchemas(tValidation)
    const validatedUser = validateInput(authUserSchema, formData)
    if (!validatedUser.success) {
      setErrors(validatedUser.errors || {})
      setIsLoading(false);
      return
    }

    // API call
    const response = await register(formData);
    setIsLoading(false);
    if (!response.success) {
      response.data ? setErrors(response.data) : null; // Update error state with field-specific errors
      response.errors?.message ? (setIsVisible(true), setErrors(response.errors)) : null;
      return;
    }
    setIsVisible(true);
    response.message ? setMessage(response.message) : setMessage('');
  };

  return (
    <div className="h-full overflow-y-auto w-full bg-gradient-to-br from-emerald-50 via-white to-green-50 dark:bg-gradient-to-br dark:from-emerald-900 dark:via-gray-800 dark:to-green-900">
      <div className="container flex w-screen flex-col items-center justify-center m-auto p-2">
        <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
          <div className="flex flex-col space-y-2 text-center">
            <Link className="mx-auto" href={'/shops'}>
              <Logo />
            </Link>
            <h1 className="text-2xl font-semibold tracking-tight text-green-950 dark:text-green-200">{t('signup')}</h1>
            <p className="text-sm text-muted-foreground">{t('cta')}</p>
          </div>

          <div className="grid gap-6 bg-background p-2 rounded shadow-lg">
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4">
                {isVisible && errors.message ? <ErrorAlert onClose={() => setIsVisible(false)} errorMsg={errors.message} /> : null}
                {isVisible && message ? <SuccessAlert onClose={() => setIsVisible(false)} successMsg={message} /> : null}
                <SelectGroup name="politeness" label={t('labels.politeness')} onChange={handleChange} errors={errors} />
                <InputGroup name="firstname" label={t('labels.firstname')} placeholder={t('placeholder.firstname')} type="text" formData={formData} onChange={handleChange} errors={errors} />
                <InputGroup name="lastname" label={t('labels.lastname')} placeholder={t('placeholder.lastname')} type="text" formData={formData} onChange={handleChange} errors={errors} />
                <InputGroup name="email" label={t('labels.email')} required placeholder="name@example.com" type="email" formData={formData} onChange={handleChange} errors={errors} />
                <InputGroup name="password" label={t('labels.password')} required confirm placeholder={t('placeholder.password')} type="password" formData={formData} onChange={handleChange} errors={errors} />
                <PhoneGroup name="phone" optional label={t('labels.phone')} placeholder={t('placeholder.phone')} onChange={handleChangePhone} errors={errors} />
                <input name="locale" value={locale} readOnly className='w-0 h-0 absolute -z-1' />
                {!isLoading ? (
                  <button type="submit" className="btn-main cursor-pointer rounded">
                    {t('register')}
                  </button>
                ) : (
                  <button type="submit" className="btn-main rounded" disabled>
                    <svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" fill="transparent" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                      {t('processing')}
                  </button>
                )}
              </div>
            </form>

            {/* <div className="flex items-center my4">
              <hr className="flex-grow border-t border-gray-300" />
              <span className="bg-transparent px-2 text-muted-foreground text-center">{t('altLogin')}</span>
              <hr className="flex-grow border-t border-gray-300" />
            </div>

            <button type="button" onClick={handleGoogleLogin} className="flex items-center justify-center gap-2 bg-background btn-alt py-2 rounded-md shadow-md">
              <svg className="h-4 w-4" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              {t('google')}
            </button> */}
          </div>

          <p className="px-8 text-center text-sm text-muted-foreground">
            <Link href="/login" className="links underline underline-offset-4">
              {t('haveAccount')}
            </Link>
          </p>
          <LanguageSwitcher className="mx-auto" />
        </div>
      </div>
    </div>
  );
};

interface SuccessAlertType {
  successMsg: string;
  onClose: () => void;
  id?: string;
  className?: string;
}

export const SuccessAlert: React.FC<SuccessAlertType> = ({ successMsg, onClose, className = '', id = '' }) => {
  const t = useTranslations('Register')

  const handleClose = () => {
    onClose();
  };

  return successMsg ? (
    <div id={id} className={`bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative flex justify-between ${className}`} role="alert">
      <span className="block sm:inline">
        {successMsg}
        {successMsg.toLowerCase().includes('vérifié') ? (
          <Link href="/login" className="ml-1 links">
            {t('login')}
          </Link>
        ) : null}
      </span>
      <span className="top-0 bottom-0 right-0">
        <svg className="fill-current h-6 w-6 text-green-500 cursor-pointer" role="button" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" onClick={handleClose}>
          <title>{t('close')}</title>
          <path d="M14.348 14.849a1.2 1.2 0 0 1-1.697 0L10 11.819l-2.651 3.029a1.2 1.2 0 1 1-1.697-1.697l2.758-3.15-2.759-3.152a1.2 1.2 0 1 1 1.697-1.697L10 8.183l2.651-3.031a1.2 1.2 0 1 1 1.697 1.697l-2.758 3.152 2.758 3.15a1.2 1.2 0 0 1 0 1.698z" />
        </svg>
      </span>
    </div>
  ) : null;
};

interface ErrorAlertType {
  errorMsg?: { key: string }[] | string;
  onClose: () => void;
  id?: string;
  className?: string;
}

export const ErrorAlert: React.FC<ErrorAlertType> = ({ errorMsg, onClose, className = '', id = '' }) => {
  const t = useTranslations('Register')
  const handleClose = () => {
    onClose();
  };

  return (
    <div id={id} className={`bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded flex justify-between ${className}`} role="alert">
      {errorMsg &&
        (typeof errorMsg === 'string' ? (
          <span className="block sm:inline">{errorMsg}</span>
        ) : (
          Object.keys(errorMsg).length > 0 &&
          Object.entries(errorMsg).map(([_key, value], index) => (
            <div key={index} className="text-red-500">
              {typeof value === 'string' ? (
                <span>{value}</span>
              ) : (
                Object.entries(value).map(([subKey, subValue], subIndex) => (
                  <span key={subIndex} className="block sm:inline">
                    {typeof subValue === 'string' ? subValue : String(subKey)}
                  </span>
                ))
              )}
            </div>
          ))
        ))}
      <span>
        <svg
          className="fill-current h-6 w-6 text-red-500 cursor-pointer"
          role="button"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          onClick={handleClose}
        >
          <title>{t('close')}</title>
          <path d="M14.348 14.849a1.2 1.2 0 0 1-1.697 0L10 11.819l-2.651 3.029a1.2 1.2 0 1 1-1.697-1.697l2.758-3.15-2.759-3.152a1.2 1.2 0 1 1 1.697-1.697L10 8.183l2.651-3.031a1.2 1.2 0 1 1 1.697 1.697l-2.758 3.152 2.758 3.15a1.2 1.2 0 0 1 0 1.698z" />
        </svg>
      </span>
    </div>
  );
};

export default RegisterForm;
