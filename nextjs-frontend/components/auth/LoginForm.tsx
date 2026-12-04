'use client';
import React, { useState } from 'react';
import { DEMO_ACCOUNT } from '@/lib/demo/seed';
import { UserLoginPayload } from '@/lib/types';
import { useRouter, Link } from 'i18n/routing';
import InputGroup from '../shared/InputGroup';
import LanguageSwitcher from '../shared/LanguageSwitcher';
import { SuccessAlert } from './RegisterForm';
import Logo from '../shared/layout/Logo';
import { useTranslations } from 'next-intl';
import { useAuth } from '@/hooks/auth';
import { useValidationSchemas, validateInput } from '@/lib/validation';
import { useSearchParams } from 'next/navigation';

const LoginForm: React.FC = () => {
  const t = useTranslations('Login');
  const tValidation = useTranslations('Validation')
  const { login } = useAuth({ redirectIfAuthenticated: '/shops', middleware: 'guest' });

  const router = useRouter();
  const searchParams = new URLSearchParams(useSearchParams())
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState('');
  const [formData, setFormData] = useState<UserLoginPayload>({
    email: '',
    password: '',
    remember: false,
  });
  const [errors, setErrors] = useState<{ email?: string; password?: string; message?: string }>({ message: '' });
  const [isLoading, setIsLoading] = useState(false);

  const [isVisible, setIsVisible] = useState(false);

  const toggleRemember = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { checked } = event.target;
    setFormData(prev => ({
      ...prev,
      remember: checked,
    }));
  }

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  // Form Submit
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrors({}); // Reset errors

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
    const response = await login(formData);
    setIsLoading(false);
    setIsVisible(true);
    setSuccess(true);
    if (!response.success) {
      setErrors({ message: response.errors?.message });
      return;
    }
    response.message ? setMessage(response.message) : setMessage('');
    router.push({ pathname: '/shops', query: Object.fromEntries(searchParams) });
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-emerald-50 via-white to-green-50 dark:bg-gradient-to-br dark:from-emerald-900 dark:via-neutral-800 dark:to-green-900">
      <div className="container flex h-screen w-screen flex-col items-center justify-center m-auto p-2">
        <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
          <div className="flex flex-col space-y-2 text-center">
            <Link className="mx-auto" href={'/shops'}>
              <Logo />
            </Link>
            <h1 className="text-2xl font-semibold tracking-tight text-green-950 dark:text-green-200">{t('title')}</h1>
            <p className="text-sm text-muted-foreground">{t('cta')}</p>
          </div>

          {process.env.NEXT_PUBLIC_DEMO_MODE === 'true' &&
            <div className="flex flex-col items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-900 dark:border-amber-700 p-3 text-sm text-amber-900 dark:text-amber-50">
              <p>{t('demoAccount', DEMO_ACCOUNT)}</p>
              <button type="button" className="underline underline-offset-2 bg-transparent !p-0 !min-h-0" onClick={() => setFormData(prev => ({ ...prev, ...DEMO_ACCOUNT }))}>
                {t('useDemoAccount')}
              </button>
            </div>}

          <div className="grid gap-6 bg-background rounded-lg p-2 shadow-lg">
            <form onSubmit={handleSubmit}>
              <div className="flex flex-col gap-4">
                {isVisible ? <ErrorAlert onClose={() => setIsVisible(false)} errorMsg={errors.message} /> : null}
                {isVisible && message ? <SuccessAlert onClose={() => setIsVisible(false)} successMsg={message} /> : null}
                <InputGroup name="email" label={t('labels.email')} placeholder={t('email-placeholder')} type="email" formData={formData} onChange={handleChange} errors={errors} />
                <InputGroup name="password" forgotLink label={t('labels.password')} placeholder={t('password-placeholder')} type="password" formData={formData} onChange={handleChange} errors={errors} />
                <div id='remember-chechbox' className={`flex w-full gap-2 items-center`}><input id='remember' name='remember' type='checkbox' className='w-4 h-4 accent-green-600 bg-gray-100 border-gray-300 rounded-sm dark:bg-gray-700 dark:border-gray-600' checked={formData.remember} onChange={toggleRemember} /><label htmlFor="remember">{t('remember')}</label></div>
                {!isLoading ? (
                  success ? (
                    <button type="submit" className="btn-main cursor-pointer rounded-md" disabled>
                      <svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" fill="transparent" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      {t('signingin')}
                    </button>
                  ) : (
                    <button type="submit" className="btn-main cursor-pointer rounded-md">
                        {t('signin')}
                    </button>
                  )
                ) : (
                  <button type="submit" className="btn-main rounded-md" disabled>
                    <svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" fill="transparent" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                      {t('processing')}
                  </button>
                )}
              </div>
            </form>


          </div>

          <p className="px-8 text-center text-sm text-muted-foreground">
            <Link href={{ pathname: "/register", query: Object.fromEntries(searchParams) }} className="links underline underline-offset-4">
              {t('noaccount-signup')}
            </Link>
          </p>
          <LanguageSwitcher className="mx-auto" />
        </div>
      </div>
    </div>
  );
};

interface ErrorAlertType {
  errorMsg?: string;
  onClose: () => void;
}

const ErrorAlert: React.FC<ErrorAlertType> = ({ errorMsg, onClose }) => {
  const t = useTranslations('Login')

  const handleClose = () => {
    onClose();
  };

  return errorMsg ? ( // Step 3: Check if alert should be visible
    <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded flex justify-between" role="alert">
      <span className="block sm:inline">{errorMsg}</span>
      <span>
        <svg
          className="fill-current h-6 w-6 text-red-500 cursor-pointer"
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

export default LoginForm;
