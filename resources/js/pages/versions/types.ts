import { PageProps, TerritoryKey } from "@/types";

export interface VersionPageProps extends PageProps {
}
export interface VersionItem {
    id: number;
    versionNumber: number;
    territory: TerritoryKey;
    territoryLabel: string;
    fileName: string;
    uploadedAt: string;
    recordsCount: number;
    departmentsCount: number;
    isCurrent: boolean;
    note: string;
}