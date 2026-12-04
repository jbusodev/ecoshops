import React, { RefObject, useCallback, useRef, useState } from 'react';
import { Image, ImagePayload } from '@/lib/types';
import { DropZone } from './DropZone';
import { ImagePreview } from './ImagePreview';
import { createImagePreview, generateUniqueId } from '@/lib/utils';
import { useTranslations } from 'next-intl';

interface ImageUploaderProps {
    shopImages?: Image[];
    onImagesChange?: (_newImages: ImagePayload[]) => void;
    onImagesRemove?: (_deletedImage: string) => void;
    maxFiles?: number;
    name?: string;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ shopImages = [], onImagesChange, onImagesRemove, maxFiles = 5, name }) => {
    const t = useTranslations('Images')

    const [images, setImages] = useState<ImagePayload[]>([]);
    const [remainingImg, setRemainingImg] = useState<Image[]>(shopImages)
    const [isDragging, setIsDragging] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleFiles = useCallback(
        async (files: File[]) => {
            const remainingSlots = maxFiles - images.length;
            const allowedFiles = files
                .filter((file) => file.type.startsWith('image/'))
                .slice(0, remainingSlots);

            const newImages = await Promise.all(
                allowedFiles.map(async (file) => ({
                    id: generateUniqueId(),
                    file,
                    original_name: file.name,
                    preview: await createImagePreview(file),
                    imageNumber: images.length + allowedFiles.indexOf(file)
                }))
            );
            const updatedImages = [...images, ...newImages];
            setImages(updatedImages);
            onImagesChange?.(updatedImages);
        },
        [images, maxFiles, onImagesChange]
    );

    const handleDrop = useCallback(
        (e: React.DragEvent<HTMLDivElement>) => {
            e.preventDefault();
            setIsDragging(false);
            const droppedFiles = Array.from(e.dataTransfer.files);
            handleFiles(droppedFiles);
        },
        [handleFiles]
    );

    const handleRemove = useCallback((id: string) => {
        // Find the deleted element (you can log it if you want)
        const deletedElement = shopImages.find((img) => img.id === id);

        // If you want to pass the id to the parent
        if (deletedElement) {
            setRemainingImg((prev) => prev.filter((img) => img.id !== deletedElement.id));
            onImagesRemove?.(deletedElement.id);
        }
        const updatedImages = images.filter((img) => img.id !== id);
        setImages(updatedImages);
        !deletedElement ? onImagesChange?.(updatedImages) : null

    },
        [images, onImagesRemove]
    );


    const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const onClickUpload = useCallback(() => {
        inputRef.current?.click();
    }, []);

    return (
        <div className="w-full space-y-4">
            <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
            >
                <DropZone
                    isDragging={isDragging}
                    inputRef={inputRef as RefObject<HTMLInputElement>}
                    name={name} onClickUpload={onClickUpload}
                    onFilesSelected={handleFiles}
                />
            </div>

            {(images.length > 0 || remainingImg.length > 0) && (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {remainingImg.map((simage) => (
                        <ImagePreview
                            key={simage.id}
                            file={simage}
                            onRemove={handleRemove}
                        />
                    ))}
                    {images.map((image) => (
                        <ImagePreview
                            key={image.id}
                            file={image}
                            onRemove={handleRemove}
                        />
                    ))}
                </div>
            )}

            {(images.length > 0 || remainingImg.length > 0) && (
                <p className="text-sm text-gray-500">
                    {images.length + remainingImg.length} {t('of')} {maxFiles} {t('imagesSelected')}
                </p>
            )}
        </div>
    );
};

export default ImageUploader