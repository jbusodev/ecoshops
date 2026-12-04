import React from 'react';

const ShopItemPlaceholder: React.FC = () => {
  return (
    <button className="shop-item bg-background basis-1/2 flex text-left items-start border dark:border-gray-700 rounded-lg hover:shadow-md transition-shadow group animate-pulse">
      <div className="relative h-full w-28 flex items-center justify-center bg-gray-300 rounded-l-lg">
        <div className="h-full w-full object-cover rounded-l-lg bg-gray-300"></div>
      </div>
      <div className="shop-list p-2 flex-1">
        <div className="flex flex-row items-center space-x-2">
          <div className="h-4 w-3/4 bg-gray-300 rounded"></div>
          <div className="h-4 w-4 bg-gray-300 rounded-full"></div>
        </div>
        <div className="h-3 w-1/2 bg-gray-300 rounded mt-2"></div>
        <div className="h-3 w-1/4 bg-gray-300 rounded mt-1"></div>
        <div className="shop-products duration-300 ease-in-out flex flex-wrap md:gap-1 mb-1 group-hover:opacity-100 group-hover:visible mt-3">
          <div className="h-3 w-10 bg-gray-300 rounded mt-1"></div>
          <div className="h-3 w-8 bg-gray-300 rounded mt-1 ml-2"></div>
          <div className="h-3 w-12 bg-gray-300 rounded mt-1 ml-2"></div>
        </div>
        <div className="flex flex-wrap flex-1 md:gap-1 mt-2">
          <div className="h-8 w-8 bg-gray-300 rounded-full"></div>
        </div>
      </div>
    </button>
  );
};

export default ShopItemPlaceholder;
