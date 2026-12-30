import { useState, useRef, useEffect, useMemo } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { PhoneProvider } from '@/pages/phones/context/PhonesContext';
import { GlobalSwitch } from '@/pages/phones/partials/GlobalSwitch';
import { SearchBox } from '@/components/custom/SearchBox';
import { Pagination } from '@/components/Pagination';
import { PopUp } from '@/components/custom/PopUp';
import { DeleteConfirmModal } from '@/components/custom/DeleteConfirmModal';
import { EmptyDbPlaceholder } from '@/components/custom/EmptyDbPlaceholder';
import { DeleteTarget, TerritoryItem } from '@/types';
import { TrashPageProps } from './types';
import { TrashDepCard } from './partials/TrashDepCard';

export default function Index(props: TrashPageProps) {
    const rawTerritory = props.filters?.territory;
    const normalizedTerritory: number | 'all' =
        rawTerritory === undefined || rawTerritory === null || rawTerritory === 'all'
            ? 'all'
            : Number(rawTerritory);

    return (
        <PhoneProvider initialTerritory={normalizedTerritory}>
            <TrashContent {...props} />
        </PhoneProvider>
    );
}

function TrashContent({
    auth,
    departments,
    pagination,
    counts,
    filters,
    flash,
    territories: propTerritories,
}: TrashPageProps) {
    const { territories: sharedTerritories = [] } = usePage<{
        territories?: TerritoryItem[];
    }>().props;
    const popupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const popupStartedAtRef = useRef<number>(0);
    const popupRemainingRef = useRef(4000);
    const [showSuccess, setShowSuccess] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);

    const territories: TerritoryItem[] = Array.isArray(propTerritories)
        ? propTerritories
        : sharedTerritories;

    const [popupMessage, setPopupMessage] = useState<string>(
        flash?.success?.message ?? flash?.error?.message ?? ''
    );

    const departmentNameWidth = useMemo(() => {
        if (!departments || departments.length === 0) return 12;
        const maxLen = Math.max(
            ...departments.map((d) => (d.group?.name ?? '').length)
        );
        return Math.min(60, Math.max(12, maxLen + 2));
    }, [departments]);

    const getTerritoryName = (id: number, fallbackName: string): string =>
        territories.find((t) => t.id === id)?.name ?? fallbackName ?? '';

    const executeSearch = (searchValue: string) => {
        router.get(
            route('trash.index'),
            {
                territory: filters?.territory ?? 'all',
                search: searchValue,
            },
            { preserveState: true, replace: true }
        );
    };

    const handleClearSearch = () => {
        executeSearch('');
    };

    const handleEmptyTrash = () => {
        setDeleteTarget({
            departmentName: 'Корзина (все версии)',
            route: route('trash.empty'),
            territory: 'Все территории',
            message: 'Очистить всю корзину безвозвратно по всем версиям?',
        });
    };

    const hasTotalItems = counts.departments > 0 || counts.phones > 0;

    const leftControls = <GlobalSwitch />;

    const rightControls = (
        <div className="flex items-center gap-2">
            {auth.is_authenticated && hasTotalItems && (
                <button
                    type="button"
                    onClick={handleEmptyTrash}
                    className="inline-flex items-center h-8 px-3 text-[0.82rem] font-bold uppercase bg-[#451a1b] text-red-200 border border-red-800 hover:bg-red-700 hover:text-white transition-colors cursor-pointer"
                >
                    Очистить корзину
                </button>
            )}

            <SearchBox
                initialValue={filters?.search ?? ''}
                onSearch={executeSearch}
                onClear={handleClearSearch}
            />
        </div>
    );

    useEffect(() => {
        const msg = flash?.success?.message ?? flash?.error?.message ?? '';
        if (!msg) return;

        setPopupMessage(msg);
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
    }, [flash?.success, flash?.error]);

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

    const leftExtra = (
        <div className="text-[0.85rem] font-mono text-zinc-400">
            КОРЗИНА | ОТД: {counts.departments} | ЗАП: {counts.phones}
        </div>
    );

    return (
        <AppLayout leftControls={leftControls} rightControls={rightControls}>
            <Head title="Корзина" />

            <DeleteConfirmModal
                isSoft={false}
                target={deleteTarget}
                onClose={() => setDeleteTarget(null)}
            />

            {departments.length === 0 ? (
                <EmptyDbPlaceholder title="[!] Корзина пуста!" />
            ) : (
                <>
                    <div className="space-y-6">
                        {departments.map((entry) => (
                            <TrashDepCard
                                key={entry.group.id}
                                entry={entry}
                                territoryLabel={getTerritoryName(
                                    entry.group.territory_id,
                                    entry.group.territory_name
                                )}
                                isAuthenticated={auth.is_authenticated}
                                departmentNameWidth={departmentNameWidth}
                                onRequestDelete={setDeleteTarget}
                            />
                        ))}
                    </div>

                    <div className="mt-8">
                        <Pagination pagination={pagination} leftExtra={leftExtra} />
                    </div>
                </>
            )}

            {showSuccess && popupMessage !== '' && (
                <PopUp
                    message={popupMessage}
                    handleClick={() => setShowSuccess(false)}
                    onMouseEnter={pausePopupTimer}
                    onMouseLeave={resumePopupTimer}
                />
            )}
        </AppLayout>
    );
}
