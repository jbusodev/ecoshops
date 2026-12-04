import React from 'react';
import { Users, Store, Globe } from 'lucide-react';

const StatsPlaceholder: React.FC = () => {
    return (
        <div className="py-20 bg-background">
            <div className="container mx-auto px-4">
                <div className="flex overflow-x-auto">
                    <div className="text-center shrink-0 w-full md:w-1/2 lg:w-1/3">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                            <Store className="w-8 h-8 text-green-600" />
                        </div>
                        <h3 className="text-4xl font-bold mb-2 text-gray-300 animate-pulse">-</h3>
                        <p className="bg-gray-600 dark:bg-gray-400"></p>
                    </div>
                    <div className="text-center shrink-0 w-full md:w-1/2 lg:w-1/3">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                            <Users className="w-8 h-8 text-green-600" />
                        </div>
                        <h3 className="text-4xl font-bold mb-2 text-gray-300 animate-pulse">-</h3>
                        <p className="bg-gray-600 dark:bg-gray-400"></p>
                    </div>
                    <div className="text-center shrink-0 w-full md:w-1/2 lg:w-1/3">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                            <Globe className="w-8 h-8 text-green-600" />
                        </div>
                        <h3 className="text-4xl font-bold mb-2 text-gray-300 animate-pulse">-</h3>
                        <p className="bg-gray-600 dark:bg-gray-400"></p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default StatsPlaceholder;