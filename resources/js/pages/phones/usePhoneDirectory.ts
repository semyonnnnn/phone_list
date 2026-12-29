import { router, useForm, usePage } from '@inertiajs/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
////////////////////////////////////////////////////////////
import { usePhoneContext } from '@/pages/phones/context/PhonesContext';
import { PaginationLink } from '@/types';
import { DeleteTarget, Department, PhonePageProps, PhoneForm, PhoneRecord } from '@/pages/phones/types';
import { TerritoryItem, DepartmentOption } from '@/types';

export function usePhoneDirectory(
    filters: PhonePageProps['filters'],
    flash: PhonePageProps['flash'],
    departments: Department[],
    allGroups?: PhonePageProps['allGroups'],
    totalDatabaseCount?: number,
    pagination?: {
        current_page: number;
        last_page: number;
        links: PaginationLink[];
        total: number;
    },
) {
    const page = usePage<{
        errors?: Record<string, string>;
        territories?: TerritoryItem[];
    }>();
    const pageErrors = page.props.errors;
    const sharedTerritories = page.props.territories ?? [];
    const defaultTerritoryId = sharedTerritories[0]?.id ?? 1;

    const [originalDeps, setOriginalDeps] = useState(departments);
    const [selectedOption, setSelectedOption] = useState(filters?.department ?? 'Все отделы');
    const [personModal, setPersonModal] = useState<{ isOpen: boolean; department: Department | null }>({
        isOpen: false,
        department: null,
    });
    const [isAddDepModalOpen, setIsAddDepModalOpen] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const { globalTerritoryValue, closePicker } = usePhoneContext();

    const [showSuccess, setShowSuccess] = useState(false);
    const popupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const popupStartedAtRef = useRef<number>(0);
    const popupRemainingRef = useRef(4000);

    const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);

    useEffect(() => {
        if (!flash?.success) return;

        setShowSuccess(true);

        popupRemainingRef.current = 4000;
        popupStartedAtRef.current = Date.now();

        popupTimerRef.current = setTimeout(() => {
            setShowSuccess(false);
            popupTimerRef.current = null;
        }, popupRemainingRef.current);

        return () => {
            if (popupTimerRef.current) {
                clearTimeout(popupTimerRef.current);
                popupTimerRef.current = null;
            }
        };
    }, [flash?.success]);

    const pausePopupTimer = () => {
        if (!popupTimerRef.current) return;

        clearTimeout(popupTimerRef.current);
        popupTimerRef.current = null;

        const elapsed = Date.now() - popupStartedAtRef.current;

        popupRemainingRef.current = Math.max(0, popupRemainingRef.current - elapsed);
    };

    const resumePopupTimer = () => {
        if (popupRemainingRef.current <= 0) {
            setShowSuccess(false);
            return;
        }

        popupStartedAtRef.current = Date.now();

        popupTimerRef.current = setTimeout(() => {
            setShowSuccess(false);
            popupTimerRef.current = null;
        }, popupRemainingRef.current);
    };

    const { data, setData, put, processing, errors, clearErrors } = useForm<PhoneForm>({
        departments: departments,
        territory_id: defaultTerritoryId,
    });
    const errorBag = errors as unknown as Record<string, string>;

    useEffect(() => {
        if (!departments) return;
        if (pageErrors && Object.keys(pageErrors).length > 0) return;

        setData('departments', departments);
        setOriginalDeps(JSON.parse(JSON.stringify(departments)));
    }, [departments]);

    const handleBossChange = (depIndex: number, targetRowIndex: number) => {
        const updatedDeps = data.departments.map((dep, currentDepIndex) => {
            if (currentDepIndex !== depIndex) {
                return dep;
            }

            return {
                ...dep,
                phones: dep.phones.map((phone, currentRowIndex) => ({
                    ...phone,
                    isBoss: currentRowIndex === targetRowIndex,
                })),
            };
        });

        setData('departments', updatedDeps);
    };

    const visitDirectory = useCallback(
        (overrideSearch?: string) => {
            const nextSearch = (overrideSearch !== undefined ? overrideSearch : (filters?.search ?? '')).trim();
            router.get(
                route('phones.index'),
                {
                    search: nextSearch,
                    department: selectedOption === 'Все отделы' ? '' : selectedOption,
                    territory: globalTerritoryValue,
                },
                {
                    only: ['departments', 'pagination', 'filters'],
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                },
            );
        },
        [filters?.search, selectedOption, globalTerritoryValue],
    );

    const executeSearch = useCallback(
        (query: string) => {
            visitDirectory(query);
        },
        [visitDirectory],
    );

    const handleClearSearch = useCallback(() => {
        if ((filters?.search ?? '') !== '') {
            visitDirectory('');
        }
    }, [filters?.search, visitDirectory]);

    useEffect(() => {
        const currentDep = filters?.department ?? 'Все отделы';
        const rawTerritory = filters?.territory;
        const currentTerritory: number | 'all' =
            rawTerritory === undefined || rawTerritory === null || rawTerritory === 'all'
                ? 'all'
                : Number(rawTerritory);

        if (selectedOption !== currentDep || globalTerritoryValue !== currentTerritory) {
            visitDirectory(filters?.search ?? '');
        }
    }, [selectedOption, globalTerritoryValue]);

    useEffect(() => {
        closePicker();
    }, [pagination?.current_page, departments]);

    useEffect(() => {
        clearErrors();
    }, [pagination?.current_page]);

    const hasChanges = useMemo(() => {
        return JSON.stringify(data.departments) !== JSON.stringify(originalDeps);
    }, [data.departments, originalDeps]);

    const { bossChanged, isMiniBossChanged } = useMemo(() => {
        let boss = false;
        let miniBoss = false;

        data.departments.forEach((dep, depIndex) => {
            const origDep = originalDeps[depIndex];
            if (!origDep) return;

            dep.phones.forEach((phone, phoneIndex) => {
                const origPhone = origDep.phones?.[phoneIndex];
                if (!origPhone) return;

                const currentBoss = Boolean(phone.is_boss ?? phone.nach);
                const origBoss = Boolean(origPhone.is_boss ?? origPhone.nach);
                if (currentBoss !== origBoss) {
                    boss = true;
                }

                const currentZam = Boolean(phone.is_miniboss ?? phone.zam ?? phone.is_zam);
                const origZam = Boolean(origPhone.is_miniboss ?? origPhone.zam ?? origPhone.is_zam);
                if (currentZam !== origZam) {
                    miniBoss = true;
                }
            });
        });

        return { bossChanged: boss, isMiniBossChanged: miniBoss };
    }, [data.departments, originalDeps]);

    const handleDownload = () => {
        const form = document.createElement('form');
        form.method = 'GET';
        form.action = route('files.download');
        form.style.display = 'none';

        const csrfToken = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content;
        if (csrfToken) {
            const csrfInput = document.createElement('input');
            csrfInput.type = 'hidden';
            csrfInput.name = '_token';
            csrfInput.value = csrfToken;
            form.appendChild(csrfInput);
        }

        document.body.appendChild(form);
        form.submit();
        form.remove();
    };

    const handleFieldChangeByIndices = (depIndex: number, rowIndex: number, field: keyof PhoneRecord, value: string | boolean) => {
        const updatedDeps = [...data.departments];
        const updatedPhones = [...updatedDeps[depIndex].phones];

        const normalizedValue = typeof value === 'string' && value.trim() === '' ? null : value;

        updatedPhones[rowIndex] = {
            ...updatedPhones[rowIndex],
            [field]: normalizedValue,
        };
        updatedDeps[depIndex] = {
            ...updatedDeps[depIndex],
            phones: updatedPhones,
        };
        setData('departments', updatedDeps);

        const errorKey = `departments.${depIndex}.phones.${rowIndex}.${String(field)}`;
        if (errorBag[errorKey]) {
            clearErrors(errorKey as any);
        }
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('phones.update'), {
            preserveScroll: true,
            onSuccess: () => {
                setOriginalDeps(JSON.parse(JSON.stringify(data.departments)));
            },
        });
    };

    const handleCancel = () => {
        setData('departments', JSON.parse(JSON.stringify(originalDeps)));
        closePicker();
        clearErrors();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);
        formData.append('territory', String(data.territory_id));

        router.post(route('files.upload'), formData, {
            forceFormData: true,
            onSuccess: () => {
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            },
        });
    };

    const dropdownOptions: DepartmentOption[] = useMemo(
        () => [
            {
                label: 'Все отделы',
                value: { id: 0, name: '', territory_id: defaultTerritoryId },
            },
            ...(allGroups || []).map((group) => ({
                label: group.name,
                value: group,
            })),
        ],
        [allGroups, defaultTerritoryId],
    );

    const handleGroupNameChange = (depIndex: number, newGroupName: string) => {
        const updatedDeps = [...data.departments];

        const normalizedValue = newGroupName.trim() === '' ? null : newGroupName;

        updatedDeps[depIndex] = {
            ...updatedDeps[depIndex],
            group: { ...updatedDeps[depIndex].group, name: normalizedValue as any },
        };

        setData('departments', updatedDeps);

        clearErrors(`departments.${depIndex}.group.name` as any);
    };

    const handleTerritoryChange = (depIndex: number, territoryId: number) => {
        const territoryName = sharedTerritories.find((t) => t.id === territoryId)?.name;
        const updatedDeps = [...data.departments];

        updatedDeps[depIndex] = {
            ...updatedDeps[depIndex],
            group: {
                ...updatedDeps[depIndex].group,
                territory_id: territoryId,
                ...(territoryName ? { territory_name: territoryName } : {}),
            },
        };

        setData('departments', updatedDeps);
    };

    const departmentNameWidth = useMemo(() => {
        const longestName = Math.max(0, ...data.departments.map((dep) => (dep.group.name ?? '').length));

        return Math.max(longestName + 10, 12);
    }, [data.departments]);

    const columnWidths = useMemo(() => {
        const allPhones = data.departments.flatMap((dep) => dep.phones ?? []);

        const longestPerson = Math.max(0, ...allPhones.map((p) => (p.person ?? '').length));
        const longestPhone = Math.max(0, ...allPhones.map((p) => (p.phone ?? '').length));
        const longestCabinet = Math.max(0, ...allPhones.map((p) => String(p.cabinet ?? '').length));
        const longestIp = Math.max(0, ...allPhones.map((p) => (p.ip ?? '').length));

        return {
            personWidth: Math.max(longestPerson + 7, 12),
            phoneWidth: Math.max(longestPhone + 3, 10),
            cabinetWidth: Math.max(longestCabinet + 3, 8),
            ipWidth: Math.max(longestIp + 3, 10),
        };
    }, [data.departments]);

    const isDatabaseEmpty = (totalDatabaseCount ?? 0) === 0;
    const isSearchActive = Boolean(filters?.search && filters.search.trim() !== '');
    const onAddDepartmentClick = () => {
        setIsAddDepModalOpen(true);
    };

    return {
        data,
        selectedOption,
        setSelectedOption,
        executeSearch,
        handleClearSearch,
        fileInputRef,
        showSuccess,
        setShowSuccess,
        processing,
        errors,
        hasChanges,
        bossChanged,
        isMiniBossChanged,
        dropdownOptions,
        handleBossChange,
        handleDownload,
        handleFieldChangeByIndices,
        handleSave,
        handleCancel,
        handleFileChange,
        pausePopupTimer,
        resumePopupTimer,
        handleGroupNameChange,
        handleTerritoryChange,
        globalTerritoryValue,
        departmentNameWidth,
        columnWidths,
        isDatabaseEmpty,
        isSearchActive,
        onAddDepartmentClick,
        isAddDepModalOpen,
        personModal,
        setIsAddDepModalOpen,
        setPersonModal,
        deleteTarget,
        setDeleteTarget,
    };
}
