'use client'
import React from "react";
import { withBasePath } from "@/lib/basePath";
import { useState } from "react";
import { Store, PlusCircle, MapPin, ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";

const HowTo: React.FC = () => {
  const t = useTranslations('HomePage')
  const [step, setStep] = useState(0);

  const steps = [
    {
      title: t('steps.discoverFarmers.title'),
      description: t('steps.discoverFarmers.description'),
      icon: <Store className="h-12 w-12" />,
      media: withBasePath('/assets/images/howto/discover-shops.png'),
      mediaM: withBasePath('/assets/images/howto/discover-shops-mobile.png')
    },
    {
      title: t('steps.findPopUps.title'),
      description: t('steps.findPopUps.description'),
      icon: <MapPin className="h-12 w-12" />,
      media: withBasePath('/assets/images/howto/find-shops.png'),
      mediaM: withBasePath('/assets/images/howto/find-shops-mobile.png')
    },
    {
      title: t('steps.addShops.title'),
      description: t('steps.addShops.description'),
      icon: <PlusCircle className="h-12 w-12" />,
      media: withBasePath('/assets/images/howto/add-shops.png'),
      mediaM: withBasePath('/assets/images/howto/add-shops-mobile.png'),
    },
  ];

  const handleNext = () => {
    setStep((prevStep) => (prevStep + 1) % steps.length);
  };

  const handlePrevious = () => {
    setStep((prevStep) => (prevStep - 1 + steps.length) % steps.length);
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-background-alt h-auto">
      <div className="flex justify-evenly gap-x-2 w-full items-center">
        <button
          onClick={handlePrevious}
          className="hidden md:flex bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300 h-auto"
        >
          <ChevronLeft /><span className='hidden md:block'>{t('previous')}</span>
        </button>
        <div>
          <div id="video-explainer" className="flex md:hidden flex-col">
            <div className="flex items-center justify-center mb-4">{steps[step].icon}</div>
            <h1 className="text-2xl font-bold mb-2">{steps[step].title}</h1>
            <p className="mb-6">{steps[step].description}</p>
          </div>
          <div id="video-wrapper" className="flex gap-4 relative max-w-[1024px] h-auto w-full items-end">
            <div id="video-overlay" className={`hidden md:flex flex-col justify-end md:justify-start absolute align-bottom h-full max-h-[66%] md:max-h-full md:w-1/3 p-4 z-1 md:bg-background-transparent bg-gradient-to-t rounded-b-xl from-green-600 text-white ${(step + 1) % 2 === 0 ? "md:ml-auto md:bg-gradient-to-l md:rounded-r-xl md:rounded-bl-none right-0" : "md:bg-gradient-to-r md:rounded-l-xl md:rounded-br-none"} transition-all duration-300`}>
              <div className="flex flex-col">
                <div className="flex items-center justify-center mb-4">{steps[step].icon}</div>
                <h1 className="text-2xl font-bold mb-2 drop-shadow-lg">{steps[step].title}</h1>
                <p className="mb-6 drop-shadow-lg">{steps[step].description}</p>
              </div>
            </div>
            <div className="flex-1 relative md:block top-0 right-0 bottom-0 left-0 z-0 w-full h-full">
              <img key={steps[step].media} src={steps[step].media} alt={steps[step].title} className="hidden md:block w-full h-full object-contain rounded-xl shadow-lg" />
              <img key={steps[step].mediaM} src={steps[step].mediaM} alt={steps[step].title} className="md:hidden w-full h-full object-cover object-top rounded-xl shadow-lg max-h-[70vh]" />
            </div>
          </div>
        </div>
        <button
          onClick={handleNext}
          className="hidden md:flex bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
        >
          <span className='hidden md:block'>{t('next')}</span><ChevronRight />
        </button>
      </div>
      {/* controls */}
      <div className="flex justify-between w-full mt-4">
        <button
          onClick={handlePrevious}
          className="flex md:hidden bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300 h-auto"
        >
          <ChevronLeft /><span className='hidden md:block'>{t('previous')}</span>
        </button>
        <button
          onClick={handleNext}
          className="flex md:hidden bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
        >
          <span className='hidden md:block'>{t('next')}</span><ChevronRight />
        </button>
      </div>
      <div className="mt-4 flex space-x-2">
        {steps.map((_, index) => (
          <div
            key={index}
            className={`w-3 h-3 rounded-full ${
              index === step ? "bg-green-500" : "bg-gray-300"
            }`}
          ></div>
        ))}
      </div>
    </div>
  );
};

export default HowTo;
