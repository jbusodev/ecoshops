"use client";

import Spinner from "@/shared/Spinner";

const MapPlaceholder: React.FC = () => {
  return (
    <div className="h-full bg-background-alt flex items-center justify-center">
      <Spinner className="h-20 w-20" />
    </div>
  );
};

export default MapPlaceholder;
