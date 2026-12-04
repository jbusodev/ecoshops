import { useState } from "react";

export const withPing = <P extends object>(WrappedComponent: React.ComponentType<P>) =>
    ({ className = "", ...props }: P & { className?: string }) => {
        const [hidePing, setHidePing] = useState(false);
        return (
            <div className={`flex relative w-full max-w-60 ${className}`}>
                <WrappedComponent {...(props as P)} />
                <span className={`absolute flex size-3 -top-1.5 -right-1.5 ${hidePing ? "hidden" : ""}`} onMouseEnter={() => setHidePing(true)}>
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex size-3 rounded-full bg-theme"></span>
                </span>
            </div>
        );
    };

export const WrapWithPing: React.FC<{children: React.ReactNode }> = ({children}) => {
	const [hidePing, setHidePing] = useState(false);
    return (
	<span className="relative inline-flex items-center">
        <span className={`absolute -top-1 -right-1 flex h-2 w-2 ${hidePing ? "hidden" : ''}`} onMouseEnter={() => setHidePing(true)}>
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-theme" />
        </span>
        {children}
    </span>
	)
};
