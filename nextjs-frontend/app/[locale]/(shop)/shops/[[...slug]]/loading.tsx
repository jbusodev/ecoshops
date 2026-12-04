import MapPlaceholder from "@/shops/MapPlaceholder";
import ShopItemPlaceholder from "@/shops/ShopListPlacehover";

export default function Loading() {
    return (
        <>
            <div className={`w-full lg:w-1/2 flex-1 flex flex-col`}>

                <section className="flex items-center justify-between px-6 py-2 gap-2">
                    <div className="flex flex-col">
                        <h2 className="text-xl font-semibold">
                            <span className="animate-pulse bg-gray-200 dark:bg-gray-700 w-24 h-7 rounded"></span>
                        </h2>
                        <h3 className="text-lg mt-1">
                            <span className="animate-pulse bg-gray-200 dark:bg-gray-700 w-32 h-6 rounded"></span>
                        </h3>
                    </div>
                    <div className="w-64 h-10 animate-pulse bg-gray-200 dark:bg-gray-700 rounded"></div>
                </section>

                <section id="filters">
                    <div className="w-48 h-10 animate-pulse bg-gray-200 dark:bg-gray-700 rounded"></div>
                </section>

                <section className="list overflow-y-auto flex-grow h-0">
                    <div className="grid gap-2 xl:grid-cols-2">
                        {Array.from({ length: 8 }).map((_, index) => (
                            <ShopItemPlaceholder key={index} />
                        ))}
                    </div>
                </section>
            </div>
            <div className={`w-full flex-1 hidden lg:block`}>
                <MapPlaceholder />
            </div>
        </>
    );
}