import { usePage } from "@inertiajs/react";
import { TerritoryItem } from "@/pages/versions/types";
import { TerritorySwitchProps } from "./types";

export function TerritorySwitch({ value, onChange, isAuthenticated }: TerritorySwitchProps) {
    const { territories = [] } = usePage<{
        territories?: TerritoryItem[];
    }>().props;

    if (territories.length === 0) {
        return null;
    }

    const currentIdx = territories.findIndex((t) => t.id === value);
    const safeIdx = currentIdx >= 0 ? currentIdx : 0;
    const nextTerritory = territories[(safeIdx + 1) % territories.length];

    const label = territories[safeIdx]?.name ?? `#${value}`;
    const nextLabel = nextTerritory?.name ?? label;

    return (
        <button
            type="button"
            disabled={!isAuthenticated || territories.length <= 1}
            onClick={() => {
                if (isAuthenticated && nextTerritory) {
                    onChange(nextTerritory.id);
                }
            }}
            aria-label={
                isAuthenticated && territories.length > 1
                    ? `Территория: ${label}. Переключить на ${nextLabel}`
                    : `Территория: ${label}`
            }
            title={isAuthenticated && territories.length > 1 ? `Переключить на ${nextLabel}` : undefined}
            className={[
                'inline-flex min-w-[6.5rem] self-stretch items-center justify-center gap-3 border border-[#667] bg-[#222]/50 backdrop-blur-[1.8px] px-3 text-base text-[#ddd] outline-none',
                isAuthenticated && territories.length > 1
                    ? 'cursor-pointer transition-colors hover:bg-[#667] hover:text-white active:bg-[#333] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black'
                    : 'cursor-default',
            ].join(' ')}
            style={{ fontFamily: '"Courier New", Courier, monospace' }}
        >
            {label}

            {isAuthenticated && territories.length > 1 && (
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
            )}
        </button>
    );
}
