import { DepartmentOption } from '../../types';

export type DepartmentValue = {
    id: number;
    name: string;
    territory_id: number;
    territory?: {
        id: number;
        name: string;
        sort_order: number;
    };
};


export interface Option {
    label: string;
    value: DepartmentValue;
}

export interface DepartmentDropdownProps {
    isAuthenticated: boolean;
    options: DepartmentOption[];
    selectedOption: string;
    onSelect: (option: DepartmentOption) => void;
    onSearch?: (query: string) => Promise<Option[]> | void;
    onAddDepartmentClick: () => void;
}
