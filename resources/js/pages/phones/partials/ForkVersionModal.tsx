import { useState } from 'react';
import { router } from '@inertiajs/react';
import { IconX, IconCopy, IconAlertTriangle } from '@tabler/icons-react';
import { TERRITORIES } from '@/types';
import { ActiveVersionInfo } from '@/pages/phones/types';

interface ForkVersionModalProps {
    isOpen: boolean;
    versions: ActiveVersionInfo[];
    onClose: () => void;
}

export function ForkVersionModal({
    isOpen,
    versions,
    onClose,
}: ForkVersionModalProps) {
    const [processingId, setProcessingId] = useState<number | null>(null);

    if (!isOpen || versions.length === 0) {
        return null;
    }

    const handleFork = (versionId: number) => {
        if (processingId !== null) return;

        router.post(
            route('versions.fork', versionId),
            {},
            {
                preserveScroll: true,
                onStart: () => setProcessingId(versionId),
                onFinish: () => setProcessingId(null),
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
                className="relative w-full max-w-lg"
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
                                Создание рабочей копии
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={processingId !== null}
                            aria-label="Закрыть"
                            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-[#667] bg-[#1a1a1a] text-white transition-colors hover:bg-[#333] disabled:opacity-50"
                        >
                            <IconX size={18} stroke={2} />
                        </button>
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
                                Выберите территорию, для которой нужно создать редактируемую копию из файловой версии:
                            </p>
                        </div>

                        {/* Locked versions list */}
                        <div className="mt-4 max-h-72 space-y-2.5 overflow-y-auto">
                            {versions.map((v) => {
                                const isProcessing = processingId === v.id;
                                const territoryLabel =
                                    TERRITORIES[v.territory] ?? v.territory.toUpperCase();

                                return (
                                    <div
                                        key={v.id}
                                        className="flex items-center justify-between gap-3 border-2 border-black bg-white p-3"
                                    >
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                                <span className="border border-black bg-[#222] px-1.5 py-0.5 text-[0.75rem] font-bold text-white">
                                                    {territoryLabel}
                                                </span>
                                                <span className="text-[0.95rem] font-bold text-[#111]">
                                                    Версия №{v.version_number}
                                                </span>
                                            </div>
                                            <div className="mt-1 truncate text-[0.8rem] text-[#555]">
                                                {v.file_name}
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => handleFork(v.id)}
                                            disabled={processingId !== null}
                                            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 border border-black bg-[#222] px-3 py-1.5 text-[0.85rem] font-bold text-white transition-colors hover:bg-white hover:text-black disabled:opacity-50"
                                        >
                                            <IconCopy size={15} stroke={2} aria-hidden="true" />
                                            {isProcessing ? 'Создание...' : 'Создать копию'}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Footer Actions */}
                        <div className="mt-6 flex items-center justify-end">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={processingId !== null}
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
