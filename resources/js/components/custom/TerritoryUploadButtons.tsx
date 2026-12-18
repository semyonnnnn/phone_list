import { TerritoryKey } from "@/types";
import { TerritoryUploadButton, TerritoryUploadVariant } from "./TerritoryUploadButton";

interface TerritoryUploadButtonsProps {
    onUpload: (territory: TerritoryKey) => void;
    variant?: TerritoryUploadVariant;
    territories?: TerritoryKey[];
    className?: string;
}

export function TerritoryUploadButtons({
    onUpload,
    variant = "header",
    territories = ["ekb", "krg"],
    className = "",
}: TerritoryUploadButtonsProps) {
    const containerClass =
        variant === "empty"
            ? "flex justify-center items-center gap-10"
            : "flex items-center gap-1.5";

    return (
        <div className={`${containerClass} ${className}`.trim()}>
            {territories.map((territory) => (
                <TerritoryUploadButton
                    key={territory}
                    territory={territory}
                    variant={variant}
                    onUpload={onUpload}
                />
            ))}
        </div>
    );
}
