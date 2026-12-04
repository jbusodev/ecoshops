import HeroPlaceholder from "@/home/HeroPlaceholder";
import HowToPlaceholder from "@/home/HowToPlaceholder";
import StatsPlaceholder from "@/home/StatsPlaceholder";

export default function Loading() {
    return (
        <div className='flex flex-col flex-1 overflow-auto'>
            <HeroPlaceholder />
            <HowToPlaceholder />
            <StatsPlaceholder />
        </div>
    )
}