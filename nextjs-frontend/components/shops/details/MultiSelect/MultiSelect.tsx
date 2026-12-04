import React, { useState, useRef, RefObject, useEffect } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { Tag } from './Tag';
import { Dropdown } from './Dropdown';
import { useOutsideClick } from '@/hooks/useOutsideClick';
import { Option } from './Dropdown';
import { useKeyboardNavigation } from '@/hooks/useKeyboardNavigation';
import { useTranslations } from 'next-intl';

interface MultiSelectProps {
    id: string;
    options: Option[];
    selectedOptions: Option[];
    onChange: (_selected: Option[]) => void;
    initialOptions?: Option[];
    errors: any;
}

export function MultiSelect({ id, options, selectedOptions, onChange, initialOptions = [], errors }: MultiSelectProps) {
    const t = useTranslations('ShopsPage')

    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // intial Options
    useEffect(() => {
        if (initialOptions.length > 0 && selectedOptions.length === 0) {
            onChange(initialOptions);
        }
    }, []);

    useOutsideClick(containerRef as RefObject<HTMLElement>, () => setIsOpen(false));

    const filteredOptions = options.filter(
        (option) =>
            option.name.toLowerCase().includes(search.toLowerCase()) &&
            !selectedOptions.some((selected) => selected.name === option.name)
    );

    const handleRemoveOption = (optionToRemove: Option) => {
        onChange(selectedOptions.filter((option) => option.id !== optionToRemove.id));
    };

    const handleSelectOption = (option: Option) => {
        onChange([...selectedOptions, option]);
        setSearch('');
        inputRef.current?.focus();
    };

    const handleInputClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsOpen(true);
    };

    const { focusedIndex } = useKeyboardNavigation(
        filteredOptions,
        isOpen,
        setIsOpen,
        handleSelectOption,
        inputRef as RefObject<HTMLInputElement>
    );

    return (
        <div ref={containerRef} className="relative w-full">
            <div className={`w-full px-3 py-2 custom-input ${errors && errors[id] && errors[id].length > 0 ? 'border border-red-500' : ''}`}>
                <div className="flex flex-wrap gap-2">
                    {selectedOptions.map((option) => (
                        <Tag
                            key={option.id}
                            label={option.name}
                            onRemove={() => handleRemoveOption(option)}
                        />
                    ))}
                    <div className="flex-1">
                        <div className="flex items-center">
                            <Search className="mr-2 h-4 w-4 text-gray-400 shrink-0" />
                            <input
                                id={id}
                                ref={inputRef}
                                type="text"
                                className="w-full border-none p-1 focus:outline-none"
                                placeholder={t('placeholder.categories')}
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onClick={handleInputClick}
                            />
                            <button
                                type="button"
                                className="ml-2 text-gray-400 hover:text-gray-600"
                                onClick={() => setIsOpen(!isOpen)}
                            >
                                <ChevronDown
                                    className={`h-5 w-5 transform transition-transform ${isOpen ? 'rotate-180' : ''
                                        }`}
                                />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            {errors && errors[id] ? <span className={`text-sm ${errors[id] ? 'text-red-400' : 'text-green-500'}`}>{errors[id]}</span> : null}
            {isOpen && (
                <Dropdown
                    options={filteredOptions}
                    onSelect={handleSelectOption}
                    search={search}
                    focusedIndex={focusedIndex}
                />
            )}
        </div>
    );
}