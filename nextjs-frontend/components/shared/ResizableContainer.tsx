// ResizableContainer.tsx
'use client';

import React, { useState, useRef, useEffect, ReactNode, MouseEvent } from 'react';

interface ResizableContainerProps {
    children: ReactNode[];
}

const ResizableContainer: React.FC<ResizableContainerProps> = ({ children }) => {
    const [isResizing, setIsResizing] = useState<boolean>(false);
    const [contentWidth, setContentWidth] = useState<number>(50); // Initial content width percentage
    const containerRef = useRef<HTMLDivElement | null>(null);

    // Load saved preference from localStorage or update based on view context
    useEffect(() => {
        const savedWidth = localStorage.getItem('shop-content-width');
        if (savedWidth) {
            setContentWidth(parseInt(savedWidth, 10));
        }
    }, []);

    // // Update width based on view context
    // useEffect(() => {
    //     if (view === 'list') {
    //         setContentWidth(100);
    //     } else if (view === 'map') {
    //         setContentWidth(0);
    //     }
    //     // Only save to localStorage when user manually resizes
    // }, [view]);

    const handleMouseDown = (e: MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        setIsResizing(true);
        document.body.style.userSelect = 'none'; // Prevent text selection during resize
    };

    const handleMouseMove = (e: MouseEvent) => {
        if (!isResizing || !containerRef.current) return;

        const containerRect = containerRef.current.getBoundingClientRect();
        const containerWidth = containerRect.width;
        const mouseX = e.clientX - containerRect.left;

        // Calculate percentage (clamped between 0% and 100%)
        let newContentWidth = (mouseX / containerWidth) * 100;
        newContentWidth = Math.max(0, Math.min(100, newContentWidth));

        setContentWidth(newContentWidth);

        // Dispatch a global resize event that can be caught anywhere
        window.dispatchEvent(new CustomEvent('container-resized', {
            detail: { contentWidth: newContentWidth }
        }));
    };

    const handleMouseUp = () => {
        if (isResizing) {
            setIsResizing(false);
            document.body.style.userSelect = '';

            // Save preference to localStorage only for manual resizing
            localStorage.setItem('shop-content-width', contentWidth.toString());

            // Also dispatch one final resize event when done
            window.dispatchEvent(new CustomEvent('container-resized', {
                detail: { contentWidth }
            }));
        }
    };

    useEffect(() => {
        if (isResizing) {
            // Need to cast to any because MouseEvent from React is different from DOM MouseEvent
            document.addEventListener('mousemove', handleMouseMove as any);
            document.addEventListener('mouseup', handleMouseUp);
        }

        return () => {
            document.removeEventListener('mousemove', handleMouseMove as any);
            document.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isResizing, contentWidth]);

    // Map width is the remaining percentage
    const mapWidth = 100 - contentWidth;

    return (
        <div
            ref={containerRef}
            id="resizable-container"
            className="flex h-full relative"
            style={{ cursor: isResizing ? 'col-resize' : 'auto' }}
        >
            {/* Content panel - shows only if width > 0 */}
            <div
                id="content-panel"
                style={{ width: `${contentWidth}%` }}
                className={`h-full ${contentWidth === 0 ? 'hidden' : 'block'}`}
            >
                {children[0]}
            </div>

            {/* Resizer handle - hidden when at extremes */}
            <button
                id="resizer-handle"
                onMouseDown={handleMouseDown}
                className={`w-1 !min-w-0 bg-gray-300 hover:bg-[#00e083] cursor-col-resize relative z-10 ${isResizing ? 'bg-green-300' : ''
                    }`}
            >
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-6 h-12 flex items-center justify-center">
                    <div className="w-1 h-8 bg-gray-400 rounded-full"></div>
                </div>
            </button>

            {/* Map panel - shows only if width > 0 */}
            <div
                id="map-panel"
                style={{ width: `${mapWidth}%` }}
                className={`h-full ${mapWidth === 0 ? 'hidden' : 'block'}`}
            >
                {children[1]}
            </div>
        </div>
    );
};

export default ResizableContainer;