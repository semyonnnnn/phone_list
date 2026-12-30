import { DepartmentGroup, PhoneRecord } from '@/pages/phones/partials/DepCard/types';
import { LucideIcon } from 'lucide-react';
import { ReactNode } from "react";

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

export interface TerritoryItem {
    id: number;
    name: string;
    code_name: string;
    sort_order: number;
}


export type TerritoryFilterValue = number | 'all';

export interface PhoneForm extends Form {
    departments: {
        group: DepartmentGroup;
        phones: PhoneRecord[];
    }[];
}

export interface Form {
    territory_id: number;
    [key: string]: any;
}

export interface GlobalSwitchProps {
    globalTerritoryValue: TerritoryFilterValue;
    onChangeGlobalTerritoryValue: (globalTerritoryValue: TerritoryFilterValue) => void;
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
    territories?: TerritoryItem[];
    maxTerritories?: number;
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

export interface DepartmentOption {
    label: string;
    value: DepartmentValue;
}

export type DepartmentValue = {
    id: number;
    name: string;
    territory_id: number;
    territory?: TerritoryItem;
};

export interface Pagination {
    current_page: number;
    last_page: number;
    links: PaginationLink[];
    total: number;
}

export interface PaginationProps {
    pagination: Pagination | undefined;
    leftExtra?: ReactNode;
}

export interface PhoneRecordDetails {
    person: string;
    phone: string;
    extension: string;
}

export type DeleteTarget = {
    route: string;
    departmentName: string;
    territory: string;
    message: string;
    phoneDetails?: PhoneRecordDetails;
} | null;

export interface DeleteConfirmModalProps {
    target: DeleteTarget;
    onClose: () => void;
}