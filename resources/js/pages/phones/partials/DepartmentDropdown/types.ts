import { TerritoryItem, DepartmentOption } from '@/types';



export interface DepartmentDropdownProps {
    isAuthenticated: boolean;
    options: DepartmentOption[];
    selectedOption: string;
    onSelect: (option: DepartmentOption) => void;
    onSearch?: (query: string) => Promise<DepartmentOption[]> | void;
    onAddDepartmentClick: () => void;
}
