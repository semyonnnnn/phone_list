import { Pagination, TerritoryItem } from "@/types";

export interface TrashedPhoneRow {
    id: number;
    person: string;
    phone: string;
    extension: string | null;
    cabinet: string | null;
    position: string | null;
    comment: string | null;
    ip: string | null;
    isBoss: boolean;
    isMiniBoss: boolean;
    is_deleted: boolean;
}

export interface TrashedDepartmentGroup {
    group: {
        id: number;
        name: string;
        territory_id: number;
        territory_name: string | null;
        territory_code: string | null;
        is_deleted: boolean;
    };
    phones: TrashedPhoneRow[];
}

export interface TrashPageProps {
    auth: {
        user_id: number | null;
        is_authenticated: boolean;
    };
    departments: TrashedDepartmentGroup[];
    pagination: Pagination;
    counts: {
        departments: number;
        phones: number;
    };
    filters?: {
        territory?: string | number | null;
    };
    territories?: TerritoryItem[];
    flash?: {
        success?: { id: string; message: string } | null;
        error?: string | null;
    };
}