import React from 'react';
import { Upload } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface DropZoneProps {
    isDragging: boolean;
    inputRef: React.RefObject<HTMLInputElement>;
    name?: string;
    onClickUpload: () => void;
    onFilesSelected: (_files: File[]) => void;
}

export const DropZone: React.FC<DropZoneProps> = ({ isDragging, inputRef, name, onClickUpload, onFilesSelected }) => {
    const t = useTranslations('Images')
    return (
        <button
            onClick={onClickUpload}
            type='button'
            className={`
        w-full p-4 border-2 border-dashed rounded-lg cursor-pointer
        transition-colors duration-200 ease-in-out
        flex md:flex-col flex-row items-center justify-center gap-4 bg-background-alt
        ${isDragging
                ? 'border-green-500'
                : 'border-gray-300 hover:border-green-400 hover:bg-slate-50 dark:hover:bg-gray-700'
                }
      `}
        >
            <input
                ref={inputRef}
                name={name}
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                    const files = Array.from(e.target.files || []);
                    onFilesSelected(files);
                    e.target.value = '';
                }}
            />
            <Upload size={32} className={`${isDragging ? 'text-green-500' : 'text-gray-400'} transition-colors duration-200`}
            />
            <div className="text-center">
                <p className="text-lg font-medium text-foreground hidden md:block">
                    {t('dragdrop')}{' '}
                    <span className="text-green-500">{t('browseImages')}</span>
                </p>
                <p className="text-sm text-gray-400  mt-1">
                    {t('acceptsImages')}
                </p>
            </div>
        </button>
    );
};