import { usePage } from "@inertiajs/react";
import { TerritoryItem } from "@/types";

interface TerritoryBadgeProps {
    value: number | string;
}

export function TerritorySwitch({ value }: TerritoryBadgeProps) {
    const { territories = [] } = usePage<{
        territories?: TerritoryItem[];
    }>().props;

    if (territories.length === 0) {
        return null;
    }

    const numericValue = Number(value);
    const current = territories.find((t) => Number(t.id) === numericValue);
    const label = current?.code_name ?? `#${value}`;

    return (
        <div
            aria-label={`Территория: ${label}`}
            className="inline-flex min-w-26 self-stretch items-center justify-center border border-[#667] bg-[#222]/50 backdrop-blur-[1.8px] px-3 text-base text-[#ddd] select-none"
            style={{ fontFamily: '"Courier New", Courier, monospace' }}
        >
            {label}
        </div>
    );
}
