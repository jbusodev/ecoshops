import { capitalize } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import PhoneInput from 'react-phone-number-input';

interface PhoneGroupProps {
  name: string;
  label?: string;
  confirm?: boolean;
  className?: string;
  onChange: (_value: string | undefined) => void;
  formData?: any;
  errors?: any;
  placeholder?: string;
  optional?: boolean;
  notice?: boolean;
  options?: [];
}

const PhoneGroup: React.FC<PhoneGroupProps> = ({ name, label, onChange, formData, errors, placeholder, optional, notice = true }) => {
  const t = useTranslations('Phone')
  const mandatory = !optional ? 'mandatory' : ''
  const value = formData?.[name] ? formData[name] : ''
  return (
    <div className="flex md:gap-2 justify-between md:items-baseline w-full flex-col md:flex-row">
      <label className={`md:w-1/3 ${mandatory}`} htmlFor={name}>
        {label ? capitalize(label) : capitalize(name)}
      </label>
      <div className="flex flex-col flex-1">
        <PhoneInput className="border-2 rounded-sm border-transparent" countries={['BE', 'FR', 'DE', 'IT', 'PT', 'ES', 'CH', 'AU']} value={value} placeholder={placeholder} onChange={onChange} />
        {notice && <span className='text-xs text-gray-400'>{t('notice')}</span>}
        {errors[name] && <span className="text-red-400 text-sm">{errors[name]}</span>}
      </div>
    </div>
  );
};

export default PhoneGroup;
