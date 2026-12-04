'use client'
import React from "react";

const HowToPlaceholder: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center p-6 bg-background-alt h-auto">
      <div className="flex justify-evenly gap-x-2 w-full items-center">
        <span className="hidden md:flex bg-gray-200 dark:bg-gray-500 rounded-lg h-10 w-28"
        ></span>
        <div id="video-wrapper" className="flex gap-4 relative max-w-[1024px] h-[500px] w-full items-end">
          <div className="flex-1 bg-gray-300 dark:bg-neutral-500 md:block top-0 right-0 bottom-0 left-0 z-0 w-full h-full animate-pulse rounded-xl">
          </div>
        </div>
        <span className="hidden md:flex bg-green-500 rounded-lg h-10 w-28">
        </span>
      </div>
      {/* controls */}
      <div className="flex justify-between w-full mt-4">
        <button className="flex md:hidden bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300 h-auto">
          <span className='h-4 w-12 bg-gray-300 animate-pulse'></span>
        </button>
        <button className="flex md:hidden bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600">
          <span className='h-4 w-4 bg-gray-300 animate-pulse'></span>
        </button>
      </div>
      <div className="mt-4 flex space-x-2">
        {Array.from({ length: 3 }).map((_, index) => (
          <span key={index} className="h-3 w-3 rounded-full bg-gray-300"></span>
        ))}
      </div>
    </div>
  );
};

export default HowToPlaceholder;
