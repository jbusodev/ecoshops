import React from 'react';

export interface Option {
    id: number;
    name: string;
}

interface DropdownProps {
    options: Option[];
    onSelect: (_option: Option) => void;
    search: string;
    focusedIndex: number;
}

export function Dropdown({ options, onSelect, search, focusedIndex }: DropdownProps) {
    if (options.length === 0) {
        return (
            <div className="absolute mt-1 w-full rounded-lg border border-gray-300 bg-white p-2 shadow-lg">
                <div className="py-2 px-3 text-sm text-gray-500">
                    {search ? 'No matching options' : 'No options available'}
                </div>
            </div>
        );
    }

    return (
        <div className="absolute max-h-60 w-full overflow-auto rounded-b-lg border-b-2 border-x border-gray-300 bg-white shadow-lg z-1">
            {options.map((option, index) => (
                <button
                    key={option.id}
                    type="button"
                    className={`w-full px-4 py-2 text-left text-sm ${index === focusedIndex
                        ? 'bg-green-50 text-green-700'
                        : 'hover:bg-blue-50 focus:bg-blue-50'
                        } focus:outline-none`}
                    onClick={() => onSelect(option)}
                >
                    {option.name}
                </button>
            ))}
        </div>
    );
}