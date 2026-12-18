import { UploadIcon } from "lucide-react";
import { TerritoryKey, TERRITORIES } from "@/types";

export type TerritoryUploadVariant = "header" | "empty";

interface TerritoryUploadButtonProps {
    territory: TerritoryKey;
    onUpload: (territory: TerritoryKey) => void;
    variant?: TerritoryUploadVariant;
    label?: string;
    className?: string;
}

const VARIANT_CLASSES: Record<TerritoryUploadVariant, string> = {
    empty:
        "inline-flex items-center justify-center gap-2 h-9 px-4 text-[1.05rem] leading-none text-black bg-white border border-white cursor-pointer font-bold transition-colors hover:bg-[#1a1a1a] hover:text-white",
    header:
        "inline-flex items-center justify-center gap-1.5 h-8 px-2.5 text-[0.95rem] leading-none text-black bg-white border border-black cursor-pointer font-bold transition-colors hover:bg-[#222] hover:text-white",
};

export function TerritoryUploadButton({
    territory,
    onUpload,
    variant = "header",
    label,
    className = "",
}: TerritoryUploadButtonProps) {
    const resolvedLabel = label ?? TERRITORIES[territory] ?? territory.toUpperCase();

    return (
        <button
            type="button"
            onClick={() => onUpload(territory)}
            className={`${VARIANT_CLASSES[variant]} ${className}`.trim()}
            style={{ fontFamily: '"Courier New", Courier, monospace' }}
        >
            <span>{resolvedLabel}</span>
            <UploadIcon className="w-4 h-4 shrink-0" />
        </button>
    );
}
