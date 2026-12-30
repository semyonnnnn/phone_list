import { TerritoryItem, Pagination } from '@/types';

export interface TrashPhoneItem {
    id: number;
    person: string;
    phone: string;
    extension: string;
    cabinet: string;
    position: string;
    comment: string;
    ip: string;
    isBoss: boolean;
    isMiniBoss: boolean;
    is_deleted: boolean;
}

export interface TrashDepartmentGroup {
    id: number;
    name: string;
    territory_id: number;
    territory_name: string;
    territory_code: string;
    is_deleted: boolean;
    version_id: number;
    version_number: number | null;
    version_file_name: string;
    version_comment: string;
    version_is_active: boolean;
}

export interface TrashDepartmentEntry {
    group: TrashDepartmentGroup;
    phones: TrashPhoneItem[];
}

export interface TrashPageProps {
    auth: {
        user_id: number | null;
        is_authenticated: boolean;
    };
    departments: TrashDepartmentEntry[];
    pagination: Pagination;
    counts: {
        departments: number;
        phones: number;
    };
    filters: {
        territory: string | number;
        search: string;
    };
    territories?: TerritoryItem[];
    flash?: {
        success?: { id: string; message: string };
        error?: { id: string; message: string };
    };
}
