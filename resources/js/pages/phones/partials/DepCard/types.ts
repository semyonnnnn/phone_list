import { DeleteTarget } from '@/pages/phones/types';
import { TerritoryItem } from '@/pages/versions/types';

export interface PhoneRecord {
    id?: number;
    person: string;
    phone: string;
    extension: string;
    cabinet: string | null;
    ip: string | null;
    file_id: string;
    isBoss?: boolean | string | number;
    isMiniBoss?: boolean | string | number;
    is_boss?: boolean | string | number;
    is_isMiniBoss?: boolean | string | number;
    is_miniboss?: boolean | string | number;
    [key: string]: any;
}

export interface Department {
    group: DepartmentGroup;
    phones: PhoneRecord[];
}

export interface DepCardProps {
    territories?: TerritoryItem[];
    dep: Department;
    depIndex: number;
    isAuthenticated: boolean;
    onFieldChange: (depIndex: number, rowIndex: number, field: keyof PhoneRecord, value: string | boolean) => void;
    onBossChange: (depIndex: number, targetRowIndex: number) => void;
    onEditBoss?: (depIndex: number) => void;
    onEditIsMiniBoss?: (depIndex: number) => void;
    bossChanged: boolean;
    isMiniBossChanged: boolean;
    onGroupNameChange?: (depIndex: number, newGroupName: string) => void;
    errors: Partial<Record<string, string>>;
    departmentNameWidth: number;
    columnWidths: {
        personWidth: number;
        phoneWidth: number;
        cabinetWidth: number;
        ipWidth: number;
    };
    onAddPersonClick: (department: Department) => void;
    onRequestDelete: React.Dispatch<React.SetStateAction<DeleteTarget>>;
}

export interface GroupNameInputProps {
    value: string | null;
    onCommit: (val: string) => void;
    onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
    onBlur?: React.FocusEventHandler<HTMLInputElement>;
    departmentNameWidth?: number;
}

export interface DebouncedInputProps {
    value: string | null;
    onChange: (val: string) => void;
    readOnly?: boolean;
    className?: string;
    placeholder?: string;
}

export type DepartmentGroup = {
    id: number;
    name: string;
    territory_id: number;
    territory_name?: string;
    version?: number;
};

export interface TerritorySwitchProps {
    value: number;
    onChange: (value: number) => void;
    isAuthenticated: boolean;
}
