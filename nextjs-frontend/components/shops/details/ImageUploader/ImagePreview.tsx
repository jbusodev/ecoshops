import React from 'react';
import { X } from 'lucide-react';
import { Image, ImageFile } from '@/lib/types';

interface ImagePreviewProps {
    file: ImageFile | Image;
    onRemove: (_id: string) => void;
}

export const ImagePreview: React.FC<ImagePreviewProps> = ({ file, onRemove }) => {
    const isImageFile = (file: ImageFile | Image): file is ImageFile => {
        return 'file' in file;
    };

    return (
        <div className="relative group">
            <img
                src={isImageFile(file) ? file.preview : file.url} // Use appropriate field based on type
                alt={isImageFile(file) ? file.file.name : file.original_name} // Example properties
                className="w-32 h-32 object-cover rounded-lg shadow-md"
            />
            <button
                type='button'
                onClick={() => onRemove(file.id)}
                className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-red-600 min-w-0 min-h-0"
                aria-label="Remove image"
            >
                <X size={16} />
            </button>
            <p className="mt-1 text-xs text-gray-500 truncate max-w-[128px]">
                {isImageFile(file) ? file.file.name : file.original_name}
            </p>
        </div>
    );
};