import React from 'react';
import { X } from 'lucide-react';

interface TagProps {
    label: string;
    onRemove: () => void;
}

export function Tag({ label, onRemove }: TagProps) {
    return (
        <span className="flex pl-4 items-center rounded-full text-sm text-green-800 bg-green-100">
            {label}
            <button
                type="button"
                onClick={onRemove}
                className="flex items-center ml-1 px-2 rounded-r-full hover:bg-green-300"
            >
                <X className="h-3 w-3" />
            </button>
        </span>
    );
}