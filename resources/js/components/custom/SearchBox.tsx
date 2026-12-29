import { useEffect, useState, useRef } from "react";

export const SearchBox = ({
    initialValue,
    onSearch,
    onClear,
}: {
    initialValue: string;
    onSearch: (value: string) => void;
    onClear: () => void;
}) => {
    const [localQuery, setLocalQuery] = useState(initialValue);
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const isInitialMount = useRef(true);

    const SEARCH_DEBOUNCE_MS = 400;

    useEffect(() => {
        setLocalQuery(initialValue);
    }, [initialValue]);

    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }

        if (localQuery === initialValue) {
            return;
        }

        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }

        debounceRef.current = setTimeout(() => {
            onSearch(localQuery);
        }, SEARCH_DEBOUNCE_MS);

        return () => {
            if (debounceRef.current) {
                clearTimeout(debounceRef.current);
            }
        };
    }, [localQuery]);

    const handleClear = () => {
        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }
        setLocalQuery('');
        onClear();
    };

    return (
        <div className="relative w-75 border border-black bg-[#f5f5f5]">
            <input
                type="text"
                value={localQuery}
                onChange={(e) => setLocalQuery(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        if (debounceRef.current) {
                            clearTimeout(debounceRef.current);
                        }
                        onSearch(localQuery);
                    } else if (e.key === 'Escape' && localQuery) {
                        e.preventDefault();
                        handleClear();
                    }
                }}
                className="h-7 w-full bg-transparent px-2 pr-7 text-[0.95rem] text-[#111] placeholder-[#666] outline-none"
                style={{ fontFamily: '"Courier New", Courier, monospace' }}
                placeholder="Поиск по ФИО / телефону..."
            />

            {localQuery && (
                <button
                    type="button"
                    onClick={handleClear}
                    className="absolute top-1/2 right-1 flex h-4 w-4 -translate-y-1/2 cursor-pointer items-center justify-center border border-[#555] bg-white text-[0.85rem] leading-none text-[#222] transition-colors hover:bg-[#222] hover:text-white"
                    aria-label="Очистить поиск"
                >
                    ×
                </button>
            )}
        </div>
    );
}