import { capitalize } from "@/lib/utils";
import { useTranslations } from "next-intl";

interface SelectGroupProps {
    name: string;
    label?: string;
    className?: string;
    onChange: (_event: React.ChangeEvent<HTMLSelectElement>) => void;
    data?: {
        id: number | string;
        name: string;
    }[] | {
        value: string;
        text: string;
    }[] | null;
    selectedOption?: string | number;
    errors: any;
    required?: boolean;
    labeled?: boolean;
    options?: [];
}



const SelectGroup: React.FC<SelectGroupProps> = ({ name, label, labeled = true, onChange, data, selectedOption = undefined, errors, required, className }) => {
    const t = useTranslations('Select')

    const defaultOptions = [
        {
            id: t('politeness.madam'),
            name: t('politeness.madam'),
        },
        {
            id: t('politeness.mister'),
            name: t('politeness.mister'),
        },
        {
            id: t('politeness.not-say'),
            name: t('politeness.not-say'),
        }
    ]

    data = !data ? defaultOptions : data
    const mandatory = required ? 'mandatory' : ''
    return (
        <div className={`flex flex-col justify-center ${className}`}>
            <div className="flex flex-col">
                {labeled ? <label className={`md:w-auto text-foreground shrink-0 ${mandatory}`} htmlFor={name}>{label ? capitalize(label) : capitalize(name)}</label> : null}
                <select
                    id={name}
                    name={name}
                    defaultValue={selectedOption || ''}
                    onChange={onChange}
                    className={`w-full ${errors[name] ? "border border-red-500" : ""}`}
                    autoCapitalize=""
                >
					{!labeled && <option className="hidden md:block" value="" disabled>{t('default')} {label ? label : name}</option>}
					{!labeled && <option className="block md:hidden" value="" disabled>{label ? capitalize(label) : name}</option>}
                    {data && data.map((item) => {
                        if ('id' in item) {
                            return (
                                <option key={item.id} value={item.id}>
                                    {item.name}
                                </option>
                            );
                        } else {
                            return (
                                <option key={item.value} value={item.value}>
                                    {item.text}
                                </option>
                            );
                        }
                    })}
                </select>
            </div>
            {errors[name] && <span className="text-red-400 text-sm">{errors[name]}</span>}
        </div>
    );
}

export default SelectGroup;