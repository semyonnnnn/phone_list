import { useEffect, useMemo, useRef, useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import {
    IconRotateClockwise,
    IconTrash,
    IconX,
    IconFlame,
} from '@tabler/icons-react';
import { createPortal } from 'react-dom';
//////////////////////////////////////////
import AppLayout from '@/layouts/app-layout';
import { GlobalSwitch } from '@/pages/phones/partials/GlobalSwitch';
import { PhoneProvider, usePhoneContext } from '@/pages/phones/context/PhonesContext';
import { DeleteConfirmModal } from '@/components/custom/DeleteConfirmModal';
import { SearchBox } from '@/components/custom/SearchBox';
import { Pagination } from '@/components/Pagination';
import { PopUp } from '@/components/custom/PopUp';
import { DeleteConfirmModalProps } from '@/pages/phones/types';
import { TerritoryItem } from '@/types';
import { TrashedDepartmentGroup, TrashPageProps } from "@/pages/trash/types";

function RestoreDepartmentConfirmModal({
    target,
    onClose,
}: {
    target: TrashedDepartmentGroup | null;
    onClose: () => void;
}) {
    const [processing, setProcessing] = useState(false);

    if (!target || typeof document === 'undefined') {
        return null;
    }

    const handleConfirmRestore = () => {
        if (processing) return;

        router.post(
            route('trash.departments.restore', target.group.id),
            {},
            {
                preserveScroll: true,
                onStart: () => setProcessing(true),
                onFinish: () => setProcessing(false),
                onSuccess: () => onClose(),
            }
        );
    };

    return createPortal(
        <div
            className="fixed inset-0 z-100 flex items-center justify-center bg-black/80 p-4 font-mono"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
        >
            <div
                className="relative w-full max-w-lg"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="pointer-events-none absolute -top-2.5 -right-2.5 z-20 h-7.5 w-7.5 border-4 border-b-0 border-l-0 border-white" />
                <div className="pointer-events-none absolute -bottom-2.5 -left-2.5 z-20 h-7.5 w-7.5 border-4 border-t-0 border-r-0 border-[#f3d458] shadow-[-6px_6px_0px_rgba(0,0,0,0.4)]" />

                <div
                    className="relative overflow-hidden border border-white bg-[#f5f5f5] text-[#111] shadow-[8px_8px_0px_rgba(0,0,0,0.6)]"
                    style={{ borderRadius: 0 }}
                >
                    <div
                        className="flex items-center justify-between gap-2 p-2.5"
                        style={{
                            background:
                                'conic-gradient(#000 90deg, #667 90deg 180deg, #000 180deg 270deg, #667 270deg)',
                            backgroundSize: '0.5rem 0.5rem',
                        }}
                    >
                        <div className="flex items-stretch">
                            <div className="border border-[#ccc] bg-[#f5f5f5] px-3.5 py-1.5 text-[#111]">
                                <div className="text-[1.05rem] font-bold tracking-wide">
                                    {target.group.name}
                                </div>
                            </div>
                            {target.group.territory_name && (
                                <div className="inline-flex self-stretch items-center justify-center border border-l-0 border-[#667] bg-[#222]/50 backdrop-blur-[1.8px] px-3 text-base font-bold text-[#ddd] uppercase select-none">
                                    {target.group.territory_name}
                                </div>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={processing}
                            aria-label="Закрыть"
                            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-[#667] bg-[#1a1a1a] text-white transition-colors hover:bg-[#333] disabled:opacity-50"
                        >
                            <IconX size={18} stroke={2} />
                        </button>
                    </div>

                    <div className="p-6">
                        <div className="border-2 border-black bg-white p-4 shadow-[4px_4px_0px_rgba(50,50,50,0.5)]">
                            <div className="flex items-center gap-2 border-b border-black pb-2 text-[0.8rem] font-black tracking-widest uppercase">
                                <IconFlame
                                    size={20}
                                    stroke={2.5}
                                    className="shrink-0 text-[#9e8624]"
                                    aria-hidden="true"
                                />
                                <span className="text-[#9e8624]">
                                    Восстановление отдела:
                                </span>
                                <span>массовое действие</span>
                            </div>
                            <div className="mt-3 space-y-1.5">
                                <p className="text-[1.05rem] leading-snug font-bold text-[#111]">
                                    Восстановить отдел «{target.group.name}»
                                    {target.phones.length > 0
                                        ? ` вместе со всеми удалёнными записями (${target.phones.length} чел.)`
                                        : ''}
                                    ?
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 flex items-center justify-end gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={processing}
                                className="cursor-pointer border border-[#999] bg-white px-5 py-2 text-[0.95rem] font-bold text-[#111] transition-colors hover:bg-[#e5e5e5] disabled:opacity-50"
                            >
                                Отмена
                            </button>

                            <button
                                type="button"
                                onClick={handleConfirmRestore}
                                disabled={processing}
                                className="inline-flex cursor-pointer items-center gap-2 border border-[#9e8624] bg-[#f3d458] px-5 py-2 text-[0.95rem] font-bold text-[#111] transition-colors hover:bg-[#e5c23b] disabled:opacity-50"
                            >
                                <IconRotateClockwise size={16} stroke={2.2} aria-hidden="true" />
                                {processing ? 'Восстановление...' : 'Восстановить отдел'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
}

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

    const territories = Array.isArray(propTerritories) ? propTerritories : sharedTerritories;
    const { selectedTerritory } = usePhoneContext();

    const [deleteTarget, setDeleteTarget] = useState<DeleteConfirmModalProps['target']>(null);
    const [restoreDepTarget, setRestoreDepTarget] = useState<TrashedDepartmentGroup | null>(null);
    const [restoringPhoneId, setRestoringPhoneId] = useState<number | null>(null);

    const [showSuccess, setShowSuccess] = useState(false);
    const popupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const popupStartedAtRef = useRef<number>(0);
    const popupRemainingRef = useRef(4000);
    const isFirstTerritoryRender = useRef(true);

    // Universal widest header & column widths across all visible trashed departments
    const { departmentHeaderWidth, gridTemplateColumns } = useMemo(() => {
        let maxDepNameLen = 12;
        let maxPersonLen = 8;
        let maxPhoneLen = 10;
        let maxExtensionLen = 10;
        let maxCabinetLen = 8;
        let maxPositionLen = 24;
        let maxIpLen = 12;

        for (const dep of departments) {
            const nameLen = (dep.group.name ?? '').length;
            if (nameLen > maxDepNameLen) {
                maxDepNameLen = nameLen;
            }

            for (const row of dep.phones) {
                const badgeExtra = row.isBoss || row.isMiniBoss ? 5 : 0;
                const personLen = (row.person ?? '').length + badgeExtra;
                const phoneLen = (row.phone ?? '').length;
                const extLen = (row.extension ?? '').length;
                const cabLen = (row.cabinet ?? '').length;
                const posLen = Math.max(
                    (row.position ?? '').length,
                    (row.comment ?? '').length
                );
                const ipLen = (row.ip ?? '').length;

                if (personLen > maxPersonLen) maxPersonLen = personLen;
                if (phoneLen > maxPhoneLen) maxPhoneLen = phoneLen;
                if (extLen > maxExtensionLen) maxExtensionLen = extLen;
                if (cabLen > maxCabinetLen) maxCabinetLen = cabLen;
                if (posLen > maxPositionLen) maxPositionLen = posLen;
                if (ipLen > maxIpLen) maxIpLen = ipLen;
            }
        }

        const clampedDepWidth = Math.min(Math.max(maxDepNameLen, 12), 60);
        const personW = `${Math.min(Math.max(maxPersonLen + 3, 16), 36)}ch`;
        const phoneW = `${Math.min(Math.max(maxPhoneLen + 3, 12), 20)}ch`;
        const extW = `${Math.min(Math.max(maxExtensionLen + 3, 11), 16)}ch`;
        const cabW = `${Math.min(Math.max(maxCabinetLen + 3, 10), 16)}ch`;
        const posW = `minmax(${Math.min(Math.max(maxPositionLen + 3, 24), 48)}ch, 1fr)`;
        const ipW = `${Math.min(Math.max(maxIpLen + 3, 14), 19)}ch`;
        const actionsW = auth.is_authenticated ? ' 11.5rem' : '';

        return {
            departmentHeaderWidth: clampedDepWidth,
            gridTemplateColumns: `${personW} ${phoneW} ${extW} ${cabW} ${posW} ${ipW}${actionsW}`,
        };
    }, [departments, auth.is_authenticated]);

    useEffect(() => {
        if (isFirstTerritoryRender.current) {
            isFirstTerritoryRender.current = false;
            return;
        }

        const rawFilterTerritory = filters?.territory;
        const normalizedFilterTerritory: number | 'all' =
            rawFilterTerritory === undefined ||
                rawFilterTerritory === null ||
                rawFilterTerritory === 'all'
                ? 'all'
                : Number(rawFilterTerritory);

        if (selectedTerritory === normalizedFilterTerritory) {
            return;
        }

        router.get(
            route('trash.index'),
            {
                ...(selectedTerritory !== 'all' ? { territory: selectedTerritory } : {}),
                ...(filters?.search ? { search: filters.search } : {}),
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        );
    }, [selectedTerritory]);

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
        popupRemainingRef.current = Math.max(
            0,
            popupRemainingRef.current - (Date.now() - popupStartedAtRef.current)
        );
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

    const executeSearch = (value: string) => {
        const trimmed = value.trim();
        router.get(
            route('trash.index'),
            {
                ...(selectedTerritory !== 'all' ? { territory: selectedTerritory } : {}),
                ...(trimmed ? { search: trimmed } : {}),
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        );
    };

    const handleClearSearch = () => {
        router.get(
            route('trash.index'),
            {
                ...(selectedTerritory !== 'all' ? { territory: selectedTerritory } : {}),
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        );
    };

    const handleRestorePhone = (phoneId: number) => {
        if (restoringPhoneId !== null) return;

        router.post(
            route('trash.phones.restore', phoneId),
            {},
            {
                preserveScroll: true,
                onStart: () => setRestoringPhoneId(phoneId),
                onFinish: () => setRestoringPhoneId(null),
            }
        );
    };

    const hasItems = departments.length > 0;
    const totalTrashed = counts.departments + counts.phones;

    const leftControls = territories.length > 0 ? <GlobalSwitch /> : null;

    const rightControls = (
        <div className="flex items-center gap-2 font-mono">
            {auth.is_authenticated && totalTrashed > 0 && (
                <button
                    type="button"
                    onClick={() =>
                        setDeleteTarget({
                            departmentName: 'Очистка корзины',
                            route: route('trash.empty'),
                            territory: '',
                            message: `Безвозвратно удалить все элементы из корзины (отделов: ${counts.departments}, записей: ${counts.phones})?`,
                        })
                    }
                    className="inline-flex h-7 cursor-pointer items-center gap-1.5 border border-red-900 bg-red-600 px-3 text-[0.82rem] font-bold uppercase text-white transition-colors hover:bg-red-700"
                >
                    <IconTrash size={14} stroke={2} />
                    <span>Очистить корзину</span>
                </button>
            )}

            <SearchBox
                initialValue={filters?.search ?? ''}
                onSearch={executeSearch}
                onClear={handleClearSearch}
            />
        </div>
    );

    const paginationLeftExtra = (
        <div className="inline-flex items-center border border-[#555] bg-[#1a1a1a]/90 font-mono text-[0.82rem] font-bold tracking-wider uppercase select-none">
            <span className="border-r border-[#555] bg-black px-2.5 py-1 text-[#aaa]">
                КОРЗИНА
            </span>
            <span className="border-r border-[#555] px-2.5 py-1 text-[#f3d458]">
                ОТД: {counts.departments}
            </span>
            <span className="px-2.5 py-1 text-[#f3d458]">
                ЗАП: {counts.phones}
            </span>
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

            <RestoreDepartmentConfirmModal
                target={restoreDepTarget}
                onClose={() => setRestoreDepTarget(null)}
            />

            {flash?.error && (
                <div className="mb-4 border-2 border-red-800 bg-red-50 px-4 py-2.5 font-mono text-[0.9rem] font-bold text-red-700">
                    [!] {flash.error}
                </div>
            )}

            {!hasItems ? (
                <div className="relative font-mono">
                    <div className="pointer-events-none absolute -top-2 -right-2 z-20 h-6 w-6 border-2 border-b-0 border-l-0 border-white" />
                    <div className="pointer-events-none absolute -bottom-2 -left-2 z-20 h-6 w-6 border-2 border-t-0 border-r-0 border-white" />

                    <div className="border-2 border-[#666] bg-black/85 p-10 text-center text-[#f0f0f0] shadow-[6px_6px_0px_rgba(255,255,255,0.12)]">
                        <div className="text-[1.15rem] font-bold uppercase tracking-wider text-[#f3d458]">
                            {filters?.search ? '[!] Ничего не найдено' : '[!] Корзина пуста'}
                        </div>
                        <p className="mt-2 text-[0.92rem] text-[#aaa]">
                            {filters?.search
                                ? 'Попробуйте изменить или очистить поисковый запрос.'
                                : 'Удалённые отделы и сотрудники из активных версий будут отображаться здесь.'}
                        </p>
                    </div>
                </div>
            ) : (
                <>
                    <div className="space-y-6">
                        {departments.map((dep) => {
                            const territoryLabel =
                                dep.group.territory_name ?? `#${dep.group.territory_id}`;
                            const isDepDeleted = dep.group.is_deleted;

                            return (
                                <div key={dep.group.id} className="relative">
                                    <div className="pointer-events-none absolute -top-2 -right-2 z-20 h-6 w-6 border-2 border-b-0 border-l-0 border-white" />
                                    <div
                                        className={`pointer-events-none absolute -bottom-2 -left-2 z-20 h-6 w-6 border-2 border-t-0 border-r-0 shadow-[-4px_4px_0px_rgba(0,0,0,0.4)] ${isDepDeleted ? 'border-red-500' : 'border-white'
                                            }`}
                                    />

                                    <div
                                        className="relative overflow-hidden bg-[#f5f5f5] text-[#111] shadow-[0px_0px_20px_rgba(0,0,0,.9)]"
                                        style={{ borderRadius: 0 }}
                                    >
                                        {/* Checkerboard Header matching DepCard */}
                                        <div
                                            className="relative z-20 flex flex-wrap items-stretch justify-between py-0 pl-0 pr-2 text-left"
                                            style={{
                                                background:
                                                    'conic-gradient(#000 90deg, #667 90deg 180deg, #000 180deg 270deg, #667 270deg)',
                                                backgroundSize: '0.5rem 0.5rem',
                                            }}
                                        >
                                            <div className="flex items-stretch">
                                                <div
                                                    className="box-border flex shrink-0 items-center justify-between gap-2.5 border-r border-[#ccc] bg-[#f5f5f5] px-3 py-1.5 text-[1.1rem] font-bold leading-tight"
                                                    style={{
                                                        width: `calc(${departmentHeaderWidth}ch + 10.5rem)`,
                                                        maxWidth: 'calc(60ch + 10.5rem)',
                                                    }}
                                                >
                                                    <span className="truncate">{dep.group.name}</span>

                                                    {isDepDeleted ? (
                                                        <span className="inline-flex shrink-0 select-none items-center border border-red-900 bg-red-600 px-1.5 py-0.5 font-mono text-[0.72rem] font-black uppercase tracking-wider text-white">
                                                            [DELETED]
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex shrink-0 select-none items-center border border-[#9e8624] bg-[#fcf8e3] px-1.5 py-0.5 font-mono text-[0.72rem] font-bold uppercase tracking-wider text-[#1a1a1a]">
                                                            [АКТИВНЫЙ ОТДЕЛ]
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="inline-flex select-none items-center justify-center self-stretch border-r border-[#667] bg-[#222]/50 px-3 text-base font-bold uppercase text-[#ddd] backdrop-blur-[1.8px]">
                                                    {territoryLabel}
                                                </div>

                                                {auth.is_authenticated && isDepDeleted && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setDeleteTarget({
                                                                departmentName: dep.group.name,
                                                                route: route(
                                                                    'trash.departments.destroy',
                                                                    dep.group.id
                                                                ),
                                                                territory: territoryLabel,
                                                                message: `Безвозвратно удалить отдел «${dep.group.name}» и все записи в нём (${dep.phones.length} чел.)?`,
                                                            })
                                                        }
                                                        title="Удалить отдел навсегда"
                                                        aria-label="Удалить отдел навсегда"
                                                        className="inline-flex cursor-pointer items-center justify-center self-stretch border-r border-[#667] bg-[#222]/50 px-2.5 text-base text-[#ddd] backdrop-blur-[1.8px] transition-colors hover:border-red-400 hover:bg-red-600/80 hover:text-white"
                                                    >
                                                        <IconX size={16} stroke={1.75} />
                                                    </button>
                                                )}
                                            </div>

                                            {auth.is_authenticated && isDepDeleted && (
                                                <div className="flex items-center gap-1.5 py-1 font-mono">
                                                    <button
                                                        type="button"
                                                        onClick={() => setRestoreDepTarget(dep)}
                                                        className="inline-flex cursor-pointer items-center gap-1.5 border border-[#9e8624] bg-[#f3d458] px-2.5 py-1 text-[0.8rem] font-bold uppercase leading-none text-[#111] transition-colors hover:bg-[#e5c23b]"
                                                    >
                                                        <IconRotateClockwise size={13} stroke={2.2} />
                                                        <span>Восстановить отдел</span>
                                                    </button>
                                                </div>
                                            )}
                                        </div>

                                        {/* Body */}
                                        <div className="relative overflow-hidden">
                                            <div className="pointer-events-none absolute inset-0 z-0 flex rotate-[-30deg] flex-wrap content-center items-center justify-center gap-32 opacity-15 select-none">
                                                {Array.from({ length: 6 }).map((_, i) => (
                                                    <div key={i}>
                                                        <span className="whitespace-nowrap font-mono text-[5.5rem] font-black uppercase tracking-wider text-[#d6d6d6]">
                                                            {dep.group.name || 'ОТДЕЛ'}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>

                                            {dep.phones.length === 0 ? (
                                                <div className="relative z-10 flex flex-col items-center justify-center gap-2 px-6 py-5 text-center font-mono">
                                                    <div className="text-[0.95rem] font-bold uppercase tracking-wider text-[#555]">
                                                        Пустой удалённый отдел (без записей)
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="relative z-10 overflow-x-auto font-mono text-[0.98rem]">
                                                    <div
                                                        className="grid w-full bg-transparent"
                                                        style={{ gridTemplateColumns }}
                                                    >
                                                        {/* Header */}
                                                        <div className="contents text-[0.9rem] font-bold text-[#333]">
                                                            <div className="flex items-center border-b border-r border-l-4 border-l-transparent border-[#ccc] bg-[#e5e5e5]/90 px-3 py-1.5 whitespace-nowrap">
                                                                ФИО
                                                            </div>
                                                            <div className="flex items-center border-b border-r border-[#ccc] bg-[#e5e5e5]/90 px-3 py-1.5 whitespace-nowrap">
                                                                Телефон
                                                            </div>
                                                            <div className="flex items-center justify-center border-b border-r border-[#ccc] bg-[#e5e5e5]/90 px-3 py-1.5 whitespace-nowrap">
                                                                Добавочный
                                                            </div>
                                                            <div className="flex items-center border-b border-r border-[#ccc] bg-[#e5e5e5]/90 px-3 py-1.5 whitespace-nowrap">
                                                                Кабинет
                                                            </div>
                                                            <div className="flex items-center border-b border-r border-[#ccc] bg-[#e5e5e5]/90 px-3 py-1.5 whitespace-nowrap">
                                                                Должность / Комментарий
                                                            </div>
                                                            <div className="flex items-center border-b border-r border-[#ccc] bg-[#e5e5e5]/90 px-3 py-1.5 whitespace-nowrap">
                                                                IP
                                                            </div>
                                                            {auth.is_authenticated && (
                                                                <div className="flex items-center justify-end border-b border-[#ccc] bg-[#e5e5e5]/90 px-3 py-1.5 whitespace-nowrap">
                                                                    Действия
                                                                </div>
                                                            )}
                                                        </div>

                                                        {/* Rows */}
                                                        {dep.phones.map((row, idx) => {
                                                            const rowBg =
                                                                idx % 2 === 0
                                                                    ? 'bg-transparent'
                                                                    : 'bg-black/[0.03]';
                                                            const rowDivider =
                                                                idx < dep.phones.length - 1
                                                                    ? 'border-b border-b-gray-400'
                                                                    : '';
                                                            const cellClass = `${rowBg} ${rowDivider} group-hover:bg-black/10 transition-colors`;

                                                            return (
                                                                <div
                                                                    key={row.id}
                                                                    className="contents group"
                                                                >
                                                                    <div
                                                                        className={`flex items-center border-r border-l-4 border-l-transparent border-[#ccc] px-3 py-1.5 min-w-0 ${cellClass}`}
                                                                    >
                                                                        <div className="flex items-center gap-1.5 min-w-0">
                                                                            {row.isBoss && (
                                                                                <span className="shrink-0 select-none bg-black px-1 py-px font-mono text-[0.65rem] font-bold tracking-wider text-white">
                                                                                    НАЧ
                                                                                </span>
                                                                            )}
                                                                            {row.isMiniBoss && (
                                                                                <span className="shrink-0 select-none bg-[#555] px-1 py-px font-mono text-[0.65rem] font-bold tracking-wider text-white">
                                                                                    ЗАМ
                                                                                </span>
                                                                            )}
                                                                            <span
                                                                                className={`truncate ${row.isBoss
                                                                                    ? 'font-bold'
                                                                                    : ''
                                                                                    }`}
                                                                            >
                                                                                {row.person}
                                                                            </span>
                                                                        </div>
                                                                    </div>

                                                                    <div
                                                                        className={`flex items-center border-r border-[#ccc] px-3 py-1.5 min-w-0 ${cellClass}`}
                                                                    >
                                                                        {row.phone}
                                                                    </div>

                                                                    <div
                                                                        className={`flex items-center justify-center border-r border-[#ccc] px-3 py-1.5 min-w-0 ${cellClass}`}
                                                                    >
                                                                        {row.extension || '—'}
                                                                    </div>

                                                                    <div
                                                                        className={`flex items-center border-r border-[#ccc] px-3 py-1.5 min-w-0 ${cellClass}`}
                                                                    >
                                                                        {row.cabinet || '—'}
                                                                    </div>

                                                                    <div
                                                                        className={`flex flex-col justify-center border-r border-[#ccc] px-2.5 py-0.5 min-w-0 ${cellClass}`}
                                                                    >
                                                                        <div className="w-full min-w-0 border-b border-[#ccc] px-1 py-0 text-[0.82rem] leading-tight text-[#111] font-mono wrap-break-word">
                                                                            {row.position || '\u00A0'}
                                                                        </div>
                                                                        <div className="mt-0.5 w-full min-w-0 px-1 py-0 text-[0.74rem] italic leading-tight text-[#555] font-mono wrap-break-word">
                                                                            {row.comment || '\u00A0'}
                                                                        </div>
                                                                    </div>

                                                                    <div
                                                                        className={`flex items-center border-r border-[#ccc] px-3 py-1.5 min-w-0 ${cellClass}`}
                                                                    >
                                                                        {row.ip || '—'}
                                                                    </div>

                                                                    {auth.is_authenticated && (
                                                                        <div
                                                                            className={`flex items-center justify-end whitespace-nowrap px-3 py-1.5 ${cellClass}`}
                                                                        >
                                                                            <div className="inline-flex items-center justify-end gap-1.5">
                                                                                <button
                                                                                    type="button"
                                                                                    disabled={
                                                                                        restoringPhoneId ===
                                                                                        row.id
                                                                                    }
                                                                                    onClick={() =>
                                                                                        handleRestorePhone(
                                                                                            row.id
                                                                                        )
                                                                                    }
                                                                                    className="inline-flex h-7 cursor-pointer items-center gap-1 border border-black bg-[#222] px-2 text-[0.78rem] font-bold text-white transition-colors hover:bg-white hover:text-black disabled:opacity-50"
                                                                                >
                                                                                    <IconRotateClockwise
                                                                                        size={13}
                                                                                        stroke={2.2}
                                                                                    />
                                                                                    <span>
                                                                                        Восстановить
                                                                                    </span>
                                                                                </button>

                                                                                <button
                                                                                    type="button"
                                                                                    title="Удалить навсегда"
                                                                                    aria-label="Удалить навсегда"
                                                                                    onClick={() =>
                                                                                        setDeleteTarget({
                                                                                            departmentName:
                                                                                                dep.group
                                                                                                    .name,
                                                                                            route: route(
                                                                                                'trash.phones.destroy',
                                                                                                row.id
                                                                                            ),
                                                                                            territory:
                                                                                                territoryLabel,
                                                                                            message:
                                                                                                'Безвозвратно удалить запись из корзины?',
                                                                                            phoneDetails:
                                                                                            {
                                                                                                person: row.person,
                                                                                                phone: row.phone,
                                                                                                extension:
                                                                                                    row.extension ?? '',
                                                                                            },
                                                                                        })
                                                                                    }
                                                                                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center border border-black bg-white text-black transition-colors hover:border-red-900 hover:bg-red-600 hover:text-white"
                                                                                >
                                                                                    <IconTrash
                                                                                        size={14}
                                                                                        stroke={2}
                                                                                    />
                                                                                </button>
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {pagination && (
                        <div className="mt-8">
                            <Pagination
                                pagination={pagination}
                                showTerritorySwitch={false}
                                leftExtra={paginationLeftExtra}
                            />
                        </div>
                    )}
                </>
            )}

            {showSuccess && flash?.success && (
                <PopUp
                    key={flash.success.id}
                    message={flash.success.message}
                    handleClick={() => setShowSuccess(false)}
                    onMouseEnter={pausePopupTimer}
                    onMouseLeave={resumePopupTimer}
                />
            )}
        </AppLayout>
    );
}
