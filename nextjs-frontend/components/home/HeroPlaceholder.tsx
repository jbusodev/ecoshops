'use client'
import React from 'react';

export default function HeroPlaceholder() {
    return (
        <div className="relative flex items-center bg-gray-100 dark:bg-neutral-700">
            <div className="container h-[50vh] mx-auto p-4 z-10">
                <div className="max-w-3xl h-full flex flex-col justify-center animate-pulse">
                    <h1 className="h-8 w-2/3 text-5xl md:text-6xl font-bold bg-gray-300 dark:bg-neutral-400 mb-2">
                    </h1>
                    <h1 className="h-8 text-5xl md:text-6xl font-bold bg-gray-300 dark:bg-neutral-400 mb-2">
                    </h1>
                    <h1 className="h-8 w-1/4 text-5xl md:text-6xl font-bold bg-gray-300 dark:bg-neutral-400 mb-12">
                    </h1>
                    <p className="h-6 w-3/4 bg-gray-300 dark:bg-neutral-400 mb-12">
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="flex flex-1">
                            <span className='w-14 h-12 bg-theme'></span>
                            <span className='flex-1 h-12 bg-background-alt'></span>
                        </div>
                        <span className='h-12 w-1/4 bg-theme'></span>
                    </div>
                </div>
            </div>
        </div>
    );
}