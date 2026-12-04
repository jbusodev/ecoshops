import { capitalize } from '@/lib/utils';
import { Link } from 'i18n/routing';
import { useTranslations } from 'next-intl';

interface InputGroupProps {
  name: string;
  label?: string;
  type: string;
  confirm?: boolean;
  className?: string;
  onChange: (_event: React.ChangeEvent<HTMLInputElement>) => void;
  formData?: any;
  defaultValue?: string | number;
  errors?: any;
  placeholder?: string;
  min?: number;
  inline?: boolean;
  forgotLink?: boolean;
  required?: boolean;
  autoFocus?: boolean;
  disabled?: boolean;
}

const InputGroup: React.FC<InputGroupProps> = ({ name, label, type, confirm, forgotLink, onChange, formData, defaultValue, min, errors, className = '', placeholder, inline, required, disabled = false }) => {
  const t = useTranslations('Password')

  const mandatory = required ? 'mandatory' : '';

  return (
    <div className={`${inline} w-full gap-2 justify-between`}>
      {label ? (
        <label className={`md:w-1/3 ${mandatory}`} htmlFor={name}>
          {label ? capitalize(label) : capitalize(name)}
        </label>
      ) : null}
      <div className="grid flex-1">
        <input
          id={name}
          name={name}
          defaultValue={defaultValue}
          value={formData ? formData[name] : undefined}
          onChange={e => {
            onChange(e); 
          }}
          className={`rounded ${errors[name] ? 'border border-red-500' : 'border-background'} ${className}`}
          placeholder={placeholder}
          type={type}
          min={typeof type === 'number' ? min : 0}
          autoCapitalize="none"
          autoComplete="off"
          disabled={disabled}
        />
        {errors[name] && <span className="text-red-400 text-sm w-fit">{errors[name]}</span>}
        {name.includes('password') && forgotLink ? (
          <Link className="links underline underline-offset-4 px-2" href={{ pathname: `/password-reset`, query: { email: formData.email || '' } }}>
            {t('forgottenPassword')}
          </Link>
        ) : null}
        {confirm ? (
          <>
            <input
              id={`${name}_confirmation`}
              name={`${name}_confirmation`}
              value={formData[`${name}_confirmation`]}
              onChange={onChange}
              className={`border ${errors?.[`${name}_confirmation`] ? 'border-red-500' : 'border-background'} mt-3`}
              placeholder={t('placeholder.password_confirm')}
              type="password"
              autoCapitalize="none"
              autoComplete={type === 'password' ? 'current-password' : 'on'}
              autoCorrect="off"
            />
            <span className="text-red-400 text-sm">{errors?.[`${name}_confirmation`] ? errors[`${name}_confirmation`] : null}</span>
          </>
        ) : null}
      </div>
    </div>
  );
};

export default InputGroup;
