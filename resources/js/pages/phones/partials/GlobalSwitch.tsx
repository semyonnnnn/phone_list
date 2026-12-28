import { useEffect, useRef, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { usePhoneContext, TerritoryFilterValue } from '@/pages/phones/context/PhonesContext';
import { TerritoryItem } from '@/pages/versions/types';

export function GlobalSwitch() {
    const { globalTerritoryValue, setGlobalTerritoryValue } = usePhoneContext();
    const { territories = [] } = usePage<{
        territories?: TerritoryItem[];
    }>().props;

    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const options: Array<{ id: TerritoryFilterValue; label: string }> = [
        ...territories.map((t) => ({ id: t.id, label: t.name })),
        { id: 'all', label: 'ВСЕ' },
    ];

    const currentOption =
        options.find((o) => o.id === globalTerritoryValue) ?? options[options.length - 1];

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    return (
        <div
            ref={dropdownRef}
            className="relative select-none"
            style={{ fontFamily: '"Courier New", Courier, monospace' }}
        >
            <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-label={`Территория: ${currentOption.label}`}
                title="Выбрать территорию"
                className={[
                    'inline-flex h-7 min-w-[6.5rem] items-center justify-between gap-2.5 border border-black bg-transparent px-2.5 text-[0.95rem] leading-none text-black outline-none',
                    'cursor-pointer transition-colors hover:bg-black hover:text-white active:bg-[#222] focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-1',
                ].join(' ')}
            >
                <span className="truncate">{currentOption.label}</span>
                <span
                    aria-hidden="true"
                    className={`text-[0.7rem] transition-transform duration-150 ${isOpen ? 'rotate-180' : ''
                        }`}
                >
                    ▼
                </span>
            </button>

            {isOpen && (
                <ul
                    role="listbox"
                    aria-label="Список территорий"
                    className="absolute left-0 top-full z-50 mt-1 min-w-full w-max border border-black bg-[#1c1c1c] shadow-[4px_4px_0px_rgba(0,0,0,0.4)]"
                >
                    {options.map((opt) => {
                        const isSelected = opt.id === currentOption.id;
                        return (
                            <li
                                key={String(opt.id)}
                                role="option"
                                aria-selected={isSelected}
                                onClick={() => {
                                    setGlobalTerritoryValue(opt.id);
                                    setIsOpen(false);
                                }}
                                className={`cursor-pointer border-b border-[#333] px-3 py-1.5 text-[0.95rem] leading-none transition-colors last:border-b-0 ${isSelected
                                    ? 'bg-white font-bold text-[#111]'
                                    : 'bg-[#1c1c1c] text-[#f5f5f5] hover:bg-[#667] hover:text-white'
                                    }`}
                            >
                                {opt.label}
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}