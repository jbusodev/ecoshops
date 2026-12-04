import MapPlaceholder from "@/shops/MapPlaceholder";
import ShopItemPlaceholder from "@/shops/ShopListPlacehover";
import { CircleUser } from "lucide-react";

export default function Loading() {
	return (
        <>
            <div className={`w-full lg:w-1/2 flex-1 flex flex-col bg-background-alt`}>
                <header className="bg-gradient-to-r from-green-600 to-green-400 text-white">
                    <div className="container mx-auto flex items-center justify-between py-4 px-6">
                        <span className="w-14 h-8 bg-background text-green-600 px-4 py-2 rounded shadow hover:bg-gray-100 dark:hover:bg-background-alt">
                        </span>
                    </div>
                </header >

                <div className="content py-8 md:pb-0">
                    {/* Avatar Section */}
                    <section className="container mx-auto px-2 mb-8 md:px-6">
                        <div className="flex flex-col items-center bg-background rounded-lg shadow-lg p-6 space-y-6 md:space-y-0">
                            {/* Profile Picture */}
                            <div className="flex flex-col items-center relative">
                                {/* profile image */}
                                <CircleUser className="h-16 w-16" />
                                <div className="flex items-center">
                                    <span className="w-14 h-8 text-2xl font-bold text-foreground"></span>
                                </div>
                            </div>
                        </div>
                    </section>
                    {/* Details Section */}
                    <section className="container mx-auto px-2 mb-8 md:px-6">
                        <div className="grid grid-cols-1 gap-6">
                            <div className="bg-background rounded-lg shadow-lg p-6 space-y-4">
                                <span className="w-1/3 h-8 text-xl font-bold bg-gray-300 animate-pulse" id="user-information"></span>
                                {/* Contact Information */}
                                <ul className="text-foreground space-y-4 *:flex *:flex-wrap">
									{Array.from({ length: 4 }).map((_, index) => (
										<li key={index} className="font-medium text-foreground w-full h-4 gap-x-2">
											<span className="w-1/2 h-full bg-gray-100" ></span>{' '}
											<span className="flex-1 h-full bg-gray-100"></span>
										</li>
									))}
                                </ul>
                                {/* User Preferences */}
                                <span className="w-1/3 h-8 text-xl font-bold bg-gray-300 mt-4 mb-2" id="user-preferrences"></span>
                                <ul className="text-foreground space-y-4 *:flex *:flex-wrap">
									<li className="font-medium text-foreground w-full h-4 gap-x-2">
										<span className="w-1/2 h-full bg-gray-100" ></span>{' '}
										<span className="flex-1 h-full bg-gray-100"></span>
									</li>
									<li className="font-medium text-foreground w-full h-4 gap-x-2">
										<span className="w-1/2 h-full bg-gray-100" ></span>{' '}
										<span className="flex-1 h-full bg-gray-100" ></span>
									</li>
                                </ul>
                            </div>
                        </div>
                    </section>
                    {/* Shops Section */}
                    <section className="container mx-auto px-2 mb-8 md:px-6">
                        <div className="bg-background rounded-lg shadow-lg p-6 space-y-4">
                            <span className="w-1/3 h-8 text-xl font-bold bg-gray-300 mt-4 mb-2" id="user-preferrences"></span>
                            <div className="flex flex-wrap gap-y-2">
							{Array.from({ length: 2 }).map((_, index) => (
                                <ShopItemPlaceholder key={index} />
                            ))}
							</div>
                        </div>
                    </section>
                </div>
            </div>
            <div className={`w-full flex-1 hidden lg:block`}>
                <MapPlaceholder />
            </div>
        </>
    );
}