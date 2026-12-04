'use client';
import React, { useEffect, useState } from 'react';
import { Link } from 'i18n/routing';
import InputGroup from '../shared/InputGroup';
import { password_resend, password_reset } from '@/actions/auth';
import LanguageSwitcher from '../shared/LanguageSwitcher';
import { useSearchParams } from 'next/navigation';
import Logo from '../shared/layout/Logo';
import { useTranslations } from 'next-intl';

const PasswordResetForm: React.FC = () => {
  const t = useTranslations('PasswordResetPage')
  
  const searchParams = useSearchParams();
  const emailFromSearchParams = searchParams.get('email');
  const [formData, setFormData] = useState<{ email: string; password: string; password_confirmation: string; token: string; }>({
    email: '',
    password: '',
    password_confirmation: '',
    token: ''
  });
  const [errors, setErrors] = useState<{ email?: string; message?: string | '' }>({});
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [isVisible, setIsVisible] = useState(true);

  // on init
  useEffect(() => {
    if (emailFromSearchParams) {
      setFormData(prev => ({
        ...prev,
        email: emailFromSearchParams,
      }));
    }
  }, [searchParams]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const token = searchParams.get('token');

  // Form Submit
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrors({}); // Reset errors
    setMessage('');
    setIsLoading(true);

    // Create a copy of formData and append the token if it exists
    const resetData = {
      ...formData,
      ...(emailFromSearchParams && { email: emailFromSearchParams }),
      token: token || "",
    };
    const response = token ? await password_reset(resetData) : await password_resend(formData);

    setIsLoading(false);
    if (!response.success) {
      response.errors ? setErrors(response.errors) : null; // Update error state with field-specific errors
      // console.log(response.errors);
      setIsVisible(true);
      return;
    }
    response.message ? setMessage(response.message) : setMessage('');
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-emerald-50 via-white to-green-50 dark:bg-gradient-to-br dark:from-emerald-900 dark:via-gray-800 dark:to-green-900">
      <div className="container flex h-screen w-screen flex-col items-center justify-center m-auto p-2">
        <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
          <div className="flex flex-col space-y-2 text-center">
            <Link className="mx-auto" href={'/shops'}>
              <Logo />
            </Link>
            <h1 className="text-2xl font-semibold tracking-tight text-green-950 dark:text-green-200">{t('page_title')}</h1>
            <p className="text-sm text-muted-foreground">{token ? t('reset_description') : t('description')}</p>
          </div>

          <div className="grid gap-6">
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4">
                {isVisible && errors ? <ErrorAlert onClose={() => setIsVisible(false)} clearErrors={() => setErrors({})} errorMsg={errors.message} /> : null}
                {isVisible && message ? <SuccessAlert onClose={() => setIsVisible(false)} successMsg={message} /> : null}
                {!token ? <InputGroup name="email" label={t('labels.email')} placeholder="name@example.com" type="email" formData={formData} onChange={handleChange} errors={errors} disabled={token ? true : false} /> : null}
                {!message && token ? <InputGroup name="password" confirm label={t('labels.password')} placeholder={t('placeholder.password')} type="password" formData={formData} onChange={handleChange} errors={errors} /> : null}
                {!message ? (!isLoading ? (
                  <button type="submit" className="btn-main cursor-pointer rounded-md">
                    {token ? t('resetPassword') : t('sendLink')}
                  </button>
                ) : (
                  <button type="submit" className="btn-main rounded-md" disabled>
                    <svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" fill="transparent" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {t('processing')}
                  </button>
                )) : null}
              </div>
            </form>
          </div>

          <p className="px-8 text-center text-sm text-muted-foreground">
            <Link href="/login" className="links underline underline-offset-4">
              {t('backLogin')}
            </Link>
          </p>
          <p className="px-8 text-center text-sm text-muted-foreground">
            <Link href="/register" className="links underline underline-offset-4">
              {t('noAccountSignup')}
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
}

const SuccessAlert: React.FC<SuccessAlertType> = ({ successMsg, onClose }) => {
  const t = useTranslations('SuccessAlert')

  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const handleClose = () => {
    onClose();
  };

  return successMsg ? ( // Step 3: Check if alert should be visible
    <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative flex" role="alert">
      <span className="block sm:inline">
        {token ? t('messagePasswordReset') : t('messageEmail')}
        {successMsg.toLowerCase().includes('succès') ? (
          <>
            {' '}
            {t.rich('connect', {
              link: (chunks) => <Link href="/login" className='links'>{chunks}</Link>
            })}
          </>
        ) : null}
      </span>
      <span className="top-0 bottom-0 right-0">
        <svg
          className="fill-current h-6 w-6 text-green-500 cursor-pointer"
          role="button"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          onClick={handleClose} // Step 4: Attach the close handler
        >
          <title>{t('close')}</title>
          <path d="M14.348 14.849a1.2 1.2 0 0 1-1.697 0L10 11.819l-2.651 3.029a1.2 1.2 0 1 1-1.697-1.697l2.758-3.15-2.759-3.152a1.2 1.2 0 1 1 1.697-1.697L10 8.183l2.651-3.031a1.2 1.2 0 1 1 1.697 1.697l-2.758 3.152 2.758 3.15a1.2 1.2 0 0 1 0 1.698z" />
        </svg>
      </span>
    </div>
  ) : null;
};

interface ErrorAlertType {
  errorMsg?: string;
  onClose: () => void;
  clearErrors: () => void;
}

const ErrorAlert: React.FC<ErrorAlertType> = ({ errorMsg, onClose, clearErrors }) => {
  const t = useTranslations('PasswordResetPage')

  const searchParams = useSearchParams();
  const emailFromSearchParams = searchParams.get('email');

  const handleClose = () => {
    onClose();
  };

  return errorMsg ? (
    <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded relative justify-between flex" role="alert">
      <div>
        <p>{errorMsg}</p>
        <p>
          {errorMsg.toLocaleLowerCase().includes('invalid') || errorMsg.toLocaleLowerCase().includes('ungültig') || errorMsg.toLocaleLowerCase().includes('non valido') ? (
            <Link onClick={clearErrors} href={{ pathname: '/password-reset', query: { email: emailFromSearchParams } }} className="underline hover:no-underline">
              {t('sendNewLink')}
            </Link>
          ) : null}
        </p>
      </div>
      <span className="">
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
  ) : null;
};

export default PasswordResetForm;
