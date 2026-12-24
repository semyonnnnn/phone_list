import { DepartmentGroup, PhoneRecord } from '@/pages/phones/partials/DepCard/types';
import { LucideIcon } from 'lucide-react';

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
}

export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    url: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    [key: string]: unknown;
}

export const TERRITORIES = {
    ekb: 'ЕКБ',
    krg: 'КРГ',
} as const;

export const GLOBAL_TERRITORIES = {
    ekb: 'ЕКБ',
    krg: 'КРГ',
    all: 'ВСЕ'
} as const;

export type TerritoryKey = keyof typeof TERRITORIES;
export type GlobalTerritoryKey = keyof typeof GLOBAL_TERRITORIES;

export interface PhoneForm extends Form {
    departments: {
        group: DepartmentGroup;
        phones: PhoneRecord[];
    }[];
    // <--- Satisfies Inertia's FormDataType constraint
}

export interface Form {
    territory: TerritoryKey;
    [key: string]: any;
}

export const DEFAULT_TERRITORY = Object.keys(TERRITORIES)[0] as TerritoryKey;

export interface GlobalSwitchProps {
    globalTerritoryValue: GlobalTerritoryKey;
    onChangeGlobalTerritoryValue: (globalTerritoryValue: GlobalTerritoryKey) => void;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface PageProps {
    auth: {
        is_authenticated: boolean;
        user_id?: number | null;
    };

    flash?: {
        success?: {
            message: string;
            id: number;
        };
        error?: string;
    };
    pagination?: {
        current_page: number;
        last_page: number;
        links: PaginationLink[];
        total: number;
    };
    [key: string]: any;
}

export interface HeaderButtonProps {
    className?: string;
}