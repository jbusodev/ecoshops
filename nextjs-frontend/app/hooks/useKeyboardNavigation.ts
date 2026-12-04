import { useState, useEffect, RefObject } from 'react';
import { Option } from 'components/shops/details/MultiSelect/Dropdown';

/**
 * Custom hook to handle keyboard navigation for MultiSelect component
 * @param {Option[]} options /components/shops/details/Multiselect/Dropdown.tsx Option[]
 * @param {boolean} isOpen Toggle state for dropdown
 * @param {Dispatch<React.SetStateAction<boolean>>} setIsOpen Toggler function for dropdown
 * @param onSelect Option selection handler
 * @param inputRef input element reference for keyboard event listener
 * @returns focusedIndex - index of focused option
 */
export function useKeyboardNavigation(
    options: Option[],
    isOpen: boolean,
    setIsOpen: (_isOpen: boolean) => void,
    onSelect: (_option: Option) => void,
    inputRef: RefObject<HTMLInputElement>
) {
    const [focusedIndex, setFocusedIndex] = useState<number>(-1);

    useEffect(() => {
        if (!isOpen) {
            setFocusedIndex(-1);
        }
    }, [isOpen]);

    const handleKeyDown = (event: KeyboardEvent) => {
        if (!isOpen && event.key === 'ArrowDown') {
            event.preventDefault();
            setIsOpen(true);
            setFocusedIndex(0);
            return;
        }

        if (!isOpen) return;

        switch (event.key) {
            case 'ArrowDown':
                event.preventDefault();
                setFocusedIndex((prev) =>
                    prev < options.length - 1 ? prev + 1 : prev
                );
                break;

            case 'ArrowUp':
                event.preventDefault();
                setFocusedIndex((prev) => (prev > 0 ? prev - 1 : prev));
                break;

            case 'Enter':
                event.preventDefault();
                if (focusedIndex >= 0 && focusedIndex < options.length) {
                    onSelect(options[focusedIndex]);
                    setFocusedIndex(-1);
                }
                break;

            case 'Escape':
                event.preventDefault();
                setIsOpen(false);
                setFocusedIndex(-1);
                break;
        }
    };

    useEffect(() => {
        const currentInput = inputRef.current;
        if (currentInput) {
            currentInput.addEventListener('keydown', handleKeyDown);
            return () => {
                currentInput.removeEventListener('keydown', handleKeyDown);
            };
        }
    }, [isOpen, focusedIndex, options, inputRef]);

    return { focusedIndex };
}