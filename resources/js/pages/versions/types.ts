import { PageProps, TerritoryKey } from "@/types";
import { ActiveVersionInfo } from '@/pages/phones/types';

export interface VersionPageProps extends PageProps {
}
export interface VersionItem {
    id: number;
    territory: TerritoryKey;
    version_number: number;
    is_manual: boolean;
    parent_version_id: number | null;
    file_name: string;
    comment: string | null;
    records_count: number;
    departments_count: number;
    is_active: boolean;
    last_update: string | null;
    created_at: string | null;
    updated_at?: string | null;
    manual_copies?: ActiveVersionInfo['manual_copies'];
}