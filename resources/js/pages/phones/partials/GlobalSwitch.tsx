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
                'inline-flex min-w-[6.5rem] self-stretch items-center justify-center gap-3 border border-[#667] bg-[#222] backdrop-blur-[1.8px] px-3 text-base text-[#ddd] outline-none',
                'cursor-pointer transition-colors hover:bg-[#667] hover:text-white active:bg-[#333] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black',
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
