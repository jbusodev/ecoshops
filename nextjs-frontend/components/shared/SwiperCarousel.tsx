import React, { useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import type { Swiper as SwiperType } from 'swiper';
import { Autoplay, FreeMode, Navigation, Pagination, Thumbs } from 'swiper/modules';
import Image from 'next/image';

interface SwiperCarouselProps {
    images: Array<{ id: number; url: string; imageNumber: number }>; // Array of image objects
    className?: string; // Optional className for styling
    thumbClassName?: string; // Optional className for thumbnail Swiper
    loop?: boolean; // Optional loop setting
    spaceBetween?: number; // Optional space between slides
}

const SwiperCarousel: React.FC<SwiperCarouselProps> = ({ images, className = '', thumbClassName = '', loop = true, spaceBetween = 0, }) => {
    const [thumbsSwiper, setThumbsSwiper] = useState<SwiperType | null>(null);

    return (
        <div className={`swiperWrapper max-w-[100%] mx-auto ${className}`}>
            <Swiper
                style={{
                    '--swiper-navigation-color': 'black',
                    '--swiper-pagination-color': 'white',
                } as React.CSSProperties}
                loop={loop}
                className='swiperView w-full h-full'
                spaceBetween={spaceBetween}
                thumbs={{ swiper: thumbsSwiper }}
                navigation={true}
                autoplay={true}
                pagination={true}
                modules={[FreeMode, Navigation, Thumbs, Autoplay, Pagination]}
            >
                {images.sort((a, b) => a.imageNumber - b.imageNumber).map((image) => (
                    <SwiperSlide key={image.id} className='flex items-center justify-center'>
                        <Image
                            src={image.url}
                            alt={`image-${image.id}`}
                            title={`Image ${image.id}`}
                            width={500}
                            height={200}
                            className='w-full h-auto max-h-[300px] object-contain'
                        />
                    </SwiperSlide>
                ))}
            </Swiper>
            {/* thumbnails */}
            <Swiper
                onSwiper={(swiper) => setThumbsSwiper(swiper)}
                loop={loop}
                spaceBetween={spaceBetween}
                slidesPerView={4}
                freeMode={true}
                watchSlidesProgress={true}
                modules={[FreeMode, Navigation, Thumbs]}
                className={`thumbs-swiper  ${thumbClassName}`}
            >
                {images.sort((a, b) => a.imageNumber - b.imageNumber).map((image) => (
                    <SwiperSlide key={image.id} className='opacity-50 hover:opacity-100 cursor-pointer'>
                        <Image
                            src={image.url}
                            alt={`image-${image.id}`}
                            title={`Image ${image.id}`}
                            width={500}
                            height={200}
                            className='w-full h-[100px] object-cover m-4'
                        />
                    </SwiperSlide>
                ))}
            </Swiper>
        </div>
    );
};

export default SwiperCarousel;
