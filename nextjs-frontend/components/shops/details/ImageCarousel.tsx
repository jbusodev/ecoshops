'use client';
import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Image as ImageType } from '@/lib/types';
// import Image from 'next/image';
import DefaultShop from 'components/shared/DefaultShop';

interface ImageCarouselProps {
  images: ImageType[];
}

const ImageCarousel: React.FC<ImageCarouselProps> = ({ images }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex(prevIndex => (prevIndex + 1) % images.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [images.length]);

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  const goToPrevious = () => {
    setCurrentIndex(prevIndex => (prevIndex === 0 ? images.length - 1 : prevIndex - 1));
  };

  const goToNext = () => {
    setCurrentIndex(prevIndex => (prevIndex + 1) % images.length);
  };

  // if 0 or 1 image
  if (images.length <= 1) {
    const imgUrl = images.length === 1 ? images[0].url : '/assets/images/default-shop.svg';
    const zIndex = imgUrl.includes('svg') ? 'z-1' : '';
    const sizeClasses = images.length === 0 ? ' w-[250px] h-[250px]' : ' w-full h-full';
    return (
      <div className="flex items-center w-full h-full relative overflow-hidden">
        {imgUrl.includes('default-shop.svg') ? <DefaultShop /> : <img src={imgUrl} alt="Shop" className={`object-cover m-auto ${sizeClasses} ${zIndex}`} width={150} height={150} />}
        <div className="absolute inset-0 bg-black bg-opacity-20 dark:bg-gray-700/20"></div>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative overflow-hidden">
      <div className="absolute inset-0 transition-transform duration-500 ease-in-out" style={{ transform: `translateX(-${currentIndex * 100}%)` }}>
        {images.map((image, index) => (
          <div key={index} className="absolute top-0 left-0 w-full h-full" style={{ transform: `translateX(${index * 100}%)` }}>
            <img src={image.url} alt={`Slide ${index + 1}`} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black bg-opacity-20"></div>
          </div>
        ))}
      </div>

      {/* Navigation Arrows */}
      <button onClick={goToPrevious} className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-background/50 transition-colors">
        <ChevronLeft className="w-6 h-6" color='white' />
      </button>
      <button onClick={goToNext} className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-background/50 transition-colors">
        <ChevronRight className="w-6 h-6" color='white' />
      </button>

      {/* Dots */}
      <div className="absolute bottom-24 left-1/2 -translate-x-1/2 flex space-x-2">
        {images.map((_, index) => (
          <button key={index} onClick={() => goToSlide(index)} className={`w-2 h-2 !min-w-0 !min-h-0 rounded-full transition-colors ${index === currentIndex ? 'bg-white' : 'bg-gray-200/30'}`} />
        ))}
      </div>
    </div>
  );
};

export default ImageCarousel;
