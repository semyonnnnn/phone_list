import { useEffect, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    IconX,
    IconCopy,
    IconAlertTriangle,
    IconPlayerPlay,
    IconLock,
} from '@tabler/icons-react';
import { ActiveVersionInfo } from '@/pages/phones/types';
import { TerritoryItem } from '@/pages/versions/types';

interface ForkVersionModalProps {
    isOpen: boolean;
    versions: ActiveVersionInfo[];
    initialTerritory?: number | 'all';
    onClose: () => void;
}

const MAX_MANUAL_COPIES = 2;

export function ForkVersionModal({
    isOpen,
    versions,
    initialTerritory = 'all',
    onClose,
}: ForkVersionModalProps) {
    const [processingKey, setProcessingKey] = useState<string | null>(null);
    const [selectedTerritory, setSelectedTerritory] = useState<number | 'all'>(initialTerritory);

    const { territories = [] } = usePage<{
        territories?: TerritoryItem[];
    }>().props;

    useEffect(() => {
        if (isOpen) {
            setSelectedTerritory(initialTerritory);
        }
    }, [isOpen, initialTerritory]);

    if (!isOpen || versions.length === 0) {
        return null;
    }

    const isBusy = processingKey !== null;

    const filterOptions: Array<{ id: number | 'all'; label: string }> = [
        { id: 'all', label: 'Все' },
        ...territories.map((t) => ({ id: t.id, label: t.name })),
    ];

    const currentIdx = filterOptions.findIndex((o) => o.id === selectedTerritory);
    const safeIdx = currentIdx >= 0 ? currentIdx : 0;
    const nextOption = filterOptions[(safeIdx + 1) % filterOptions.length];
    const currentLabel = filterOptions[safeIdx]?.label ?? 'Все';
    const nextLabel = nextOption?.label ?? 'Все';

    const filteredVersions = versions.filter(
        (v) => selectedTerritory === 'all' || v.territory_id === selectedTerritory
    );

    const handleFork = (versionId: number) => {
        if (isBusy) return;

        router.post(
            route('versions.fork', versionId),
            {},
            {
                preserveScroll: true,
                onStart: () => setProcessingKey(`fork-${versionId}`),
                onFinish: () => setProcessingKey(null),
                onSuccess: () => onClose(),
            }
        );
    };

    const handleActivateManual = (manualVersionId: number) => {
        if (isBusy) return;

        router.post(
            route('versions.restore', manualVersionId),
            {},
            {
                preserveScroll: true,
                onStart: () => setProcessingKey(`restore-${manualVersionId}`),
                onFinish: () => setProcessingKey(null),
                onSuccess: () => onClose(),
            }
        );
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 font-mono"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="fork-modal-title"
        >
            <div
                className="relative w-full max-w-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Decorative corner brackets */}
                <div className="pointer-events-none absolute -top-2.5 -right-2.5 z-20 h-[30px] w-[30px] border-4 border-b-0 border-l-0 border-white" />
                <div className="pointer-events-none absolute -bottom-2.5 -left-2.5 z-20 h-[30px] w-[30px] border-4 border-t-0 border-r-0 border-[#f3d458] shadow-[-6px_6px_0px_rgba(0,0,0,0.4)]" />

                {/* Main modal box */}
                <div
                    className="relative overflow-hidden border border-white bg-[#f5f5f5] text-[#111] shadow-[8px_8px_0px_rgba(0,0,0,0.6)]"
                    style={{ borderRadius: 0 }}
                >
                    {/* Checkerboard Header */}
                    <div
                        className="flex items-center justify-between gap-2 p-2.5"
                        style={{
                            background:
                                'conic-gradient(#000 90deg, #667 90deg 180deg, #000 180deg 270deg, #667 270deg)',
                            backgroundSize: '0.5rem 0.5rem',
                        }}
                    >
                        <div
                            id="fork-modal-title"
                            className="border border-[#ccc] bg-[#f5f5f5] px-3.5 py-1.5 text-[#111]"
                        >
                            <div className="text-[1.05rem] font-bold tracking-wide">
                                Редактируемая версия справочника
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            {filterOptions.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => setSelectedTerritory(nextOption.id)}
                                    disabled={isBusy}
                                    aria-label={`Территория: ${currentLabel}. Переключить на ${nextLabel}`}
                                    title={`Переключить на ${nextLabel}`}
                                    className="inline-flex h-9 min-w-[6.5rem] cursor-pointer items-center justify-center gap-3 border border-[#667] bg-[#222] px-3 text-base text-[#ddd] outline-none transition-colors hover:bg-[#667] hover:text-white active:bg-[#333] disabled:opacity-50"
                                >
                                    {currentLabel}
                                    <svg
                                        aria-hidden="true"
                                        viewBox="0 0 16 12"
                                        className="h-3 w-4 shrink-0 fill-none stroke-current"
                                        strokeWidth="1.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M1 3h12M10 0l3 3-3 3" />
                                        <path d="M15 9H3M6 6l-3 3 3 3" />
                                    </svg>
                                </button>
                            )}

                            <button
                                type="button"
                                onClick={onClose}
                                disabled={isBusy}
                                aria-label="Закрыть"
                                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-[#667] bg-[#1a1a1a] text-white transition-colors hover:bg-[#333] disabled:opacity-50"
                            >
                                <IconX size={18} stroke={2} />
                            </button>
                        </div>
                    </div>

                    {/* Body */}
                    <div className="p-6">
                        <div className="border-2 border-black bg-white p-4 shadow-[4px_4px_0px_rgba(50,50,50,0.5)]">
                            <div className="flex items-center gap-2 border-b border-black pb-2 text-[0.8rem] font-black tracking-widest uppercase">
                                <IconAlertTriangle
                                    size={20}
                                    stroke={2.5}
                                    className="shrink-0 text-[#9e8624]"
                                    aria-hidden="true"
                                />
                                <span>Режим только чтения:</span>
                            </div>
                            <p className="mt-2.5 text-[0.95rem] leading-snug font-bold text-[#111]">
                                Создайте новую ручную копию из файловой версии или переключитесь на уже существующую (максимум {MAX_MANUAL_COPIES} копии на файл):
                            </p>
                        </div>

                        {/* Locked versions list */}
                        <div className="mt-4 max-h-80 space-y-3 overflow-y-auto">
                            {filteredVersions.length === 0 ? (
                                <div className="border-2 border-dashed border-[#999] bg-white p-4 text-center text-[0.88rem] font-bold text-[#555]">
                                    Для территории «{currentLabel}» нет заблокированных файловых версий.
                                </div>
                            ) : (
                                filteredVersions.map((v) => {
                                    const manualCopies = v.manual_copies ?? [];
                                    const copiesCount = manualCopies.length;
                                    const isLimitReached = copiesCount >= MAX_MANUAL_COPIES;
                                    const isForking = processingKey === `fork-${v.id}`;
                                    const territoryLabel =
                                        territories.find((t) => t.id === v.territory_id)?.name ??
                                        `#${v.territory_id}`;

                                    return (
                                        <div
                                            key={v.id}
                                            className="border-2 border-black bg-white p-3.5"
                                        >
                                            <div className="flex items-center justify-between gap-3">
                                                <div className="min-w-0">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="border border-black bg-[#222] px-1.5 py-0.5 text-[0.75rem] font-bold text-white">
                                                            {territoryLabel}
                                                        </span>
                                                        <span className="text-[0.95rem] font-bold text-[#111]">
                                                            Версия №{v.version_number}
                                                        </span>
                                                        <span
                                                            className={`border px-1.5 py-0.5 text-[0.72rem] font-bold ${isLimitReached
                                                                ? 'border-[#9e8624] bg-[#fcf8e3] text-[#6b590f]'
                                                                : 'border-[#bbb] bg-[#f5f5f5] text-[#444]'
                                                                }`}
                                                        >
                                                            Копий: {copiesCount}/{MAX_MANUAL_COPIES}
                                                        </span>
                                                    </div>
                                                    <div className="mt-1 truncate text-[0.8rem] text-[#555]">
                                                        {v.file_name}
                                                    </div>
                                                </div>

                                                {!isLimitReached ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleFork(v.id)}
                                                        disabled={isBusy}
                                                        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 border border-black bg-[#222] px-3 py-1.5 text-[0.85rem] font-bold text-white transition-colors hover:bg-white hover:text-black disabled:opacity-50"
                                                    >
                                                        <IconCopy size={15} stroke={2} aria-hidden="true" />
                                                        {isForking
                                                            ? 'Создание...'
                                                            : copiesCount === 1
                                                                ? 'Создать 2-ю копию'
                                                                : 'Создать копию'}
                                                    </button>
                                                ) : (
                                                    <span className="inline-flex shrink-0 items-center gap-1 border border-[#9e8624] bg-[#fcf8e3] px-2.5 py-1.5 text-[0.8rem] font-bold text-[#6b590f]">
                                                        <IconLock size={14} stroke={2} aria-hidden="true" />
                                                        Лимит (2/2)
                                                    </span>
                                                )}
                                            </div>

                                            {/* Existing manual copies quick switcher */}
                                            {copiesCount > 0 && (
                                                <div className="mt-3 border-t border-dashed border-[#bbb] pt-2.5">
                                                    <div className="mb-1.5 text-[0.75rem] font-bold tracking-wide text-[#555] uppercase">
                                                        Существующие ручные копии:
                                                    </div>
                                                    <div className="space-y-1.5">
                                                        {manualCopies.map((copy, idx) => {
                                                            const isRestoring =
                                                                processingKey === `restore-${copy.id}`;

                                                            return (
                                                                <div
                                                                    key={copy.id}
                                                                    className="flex items-center justify-between gap-2 border border-[#ccc] bg-[#fafafa] px-2.5 py-1.5"
                                                                >
                                                                    <div className="min-w-0 text-[0.82rem]">
                                                                        <span className="font-bold text-[#111]">
                                                                            {idx + 1}-я копия (Версия №{copy.version_number})
                                                                        </span>
                                                                        {copy.comment && (
                                                                            <span className="ml-2 truncate text-[#666]">
                                                                                — {copy.comment}
                                                                            </span>
                                                                        )}
                                                                    </div>

                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleActivateManual(copy.id)}
                                                                        disabled={isBusy}
                                                                        className="inline-flex shrink-0 cursor-pointer items-center gap-1 border border-black bg-white px-2.5 py-1 text-[0.78rem] font-bold text-[#111] transition-colors hover:bg-[#222] hover:text-white disabled:opacity-50"
                                                                    >
                                                                        <IconPlayerPlay
                                                                            size={13}
                                                                            stroke={2}
                                                                            aria-hidden="true"
                                                                        />
                                                                        {isRestoring ? 'Активация...' : 'Активировать'}
                                                                    </button>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>

                                                    {isLimitReached && (
                                                        <div className="mt-2 text-[0.78rem] text-[#555]">
                                                            Чтобы создать новую копию, удалите одну из существующих на странице{' '}
                                                            <Link
                                                                href={route('versions.index')}
                                                                onClick={onClose}
                                                                className="font-bold text-black underline hover:text-[#9e8624]"
                                                            >
                                                                управления версиями
                                                            </Link>
                                                            .
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {/* Footer Actions */}
                        <div className="mt-6 flex items-center justify-between gap-3">
                            <Link
                                href={route('versions.index')}
                                onClick={onClose}
                                className="border border-[#999] bg-white px-4 py-2 text-[0.85rem] font-bold text-[#111] no-underline transition-colors hover:bg-[#e5e5e5]"
                            >
                                Все версии →
                            </Link>

                            <button
                                type="button"
                                onClick={onClose}
                                disabled={isBusy}
                                className="cursor-pointer border border-[#999] bg-white px-5 py-2 text-[0.95rem] font-bold text-[#111] transition-colors hover:bg-[#e5e5e5] disabled:opacity-50"
                            >
                                Закрыть
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
