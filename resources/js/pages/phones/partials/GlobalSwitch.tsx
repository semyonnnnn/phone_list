import { usePage } from '@inertiajs/react';
import { usePhoneContext, TerritoryFilterValue } from '@/pages/phones/context/PhonesContext';
import { TerritoryItem } from '@/pages/versions/types';

export function GlobalSwitch() {
    const { globalTerritoryValue, setGlobalTerritoryValue } = usePhoneContext();
    const { territories = [] } = usePage<{
        territories?: TerritoryItem[];
    }>().props;

    const options: Array<{ id: TerritoryFilterValue; label: string }> = [
        ...territories.map((t) => ({ id: t.id, label: t.name })),
        { id: 'all', label: 'ВСЕ' },
    ];

    const currentIdx = options.findIndex((o) => o.id === globalTerritoryValue);
    const safeIdx = currentIdx >= 0 ? currentIdx : options.length - 1;
    const nextOption = options[(safeIdx + 1) % options.length];
    const label = options[safeIdx]?.label ?? 'ВСЕ';
    const nextLabel = nextOption?.label ?? 'ВСЕ';

    return (
        <button
            type="button"
            onClick={() => setGlobalTerritoryValue(nextOption.id)}
            aria-label={`Территория: ${label}. Переключить на ${nextLabel}`}
            title={`Переключить на ${nextLabel}`}
            className={[
                'inline-flex h-7 min-w-[6.5rem] items-center justify-center gap-2.5 border border-black bg-transparent px-2.5 text-[0.95rem] leading-none text-black outline-none',
                'cursor-pointer transition-colors hover:bg-black hover:text-white active:bg-[#222] focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-1',
            ].join(' ')}
            style={{ fontFamily: '"Courier New", Courier, monospace' }}
        >
            {label}
            <svg
                aria-hidden="true"
                viewBox="0 0 16 12"
                className="h-3 w-4 shrink-0 fill-none stroke-current"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M1 3h12M10 0l3 3-3 3" />
                <path d="M15 9H3M6 6l-3 3 3 3" />
            </svg>
        </button>
    );
}
