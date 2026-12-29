import { useEffect, useState } from "react";
import { router, useForm, usePage } from "@inertiajs/react";
import { ArrowUp, ArrowDown, Trash2, Pencil, Plus, MapPin } from "lucide-react";
import { IconX, IconTrash, IconFlame } from "@tabler/icons-react";
import { ChangesModal } from "@/components/custom/ChangesModal";
import { VersionItem } from "@/pages/versions/types";
import { TerritoryItem } from "@/types";

interface TerritoriesSectionProps {
    territories: TerritoryItem[];
    versions: VersionItem[];
    maxTerritories?: number;
    maxFileVersionsPerTerritory?: number;
    maxManualCopiesPerFile?: number;
}

type TerritoryFormRow = {
    id: number;
    name: string;
    code_name: string;
    sort_order: number;
};

type TerritoriesForm = {
    territories: TerritoryFormRow[];
};

function getTerritoryPastelAccent(seed: number): string {
    const hue = Math.round((seed * 137.508) % 360);
    return `hsl(${hue}, 38%, 68%)`;
}

function CheckerDelimiter() {
    return (
        <div
            aria-hidden="true"
            className="h-2 w-full border border-[#555]"
            style={{
                background:
                    "conic-gradient(#111 90deg, #555 90deg 180deg, #111 180deg 270deg, #555 270deg)",
                backgroundSize: "0.5rem 0.5rem",
            }}
        />
    );
}

function TerritoryDeleteConfirmModal({
    target,
    versionsCount,
    onClose,
    onConfirm,
}: {
    target: TerritoryItem | null;
    versionsCount: number;
    onClose: () => void;
    onConfirm: (id: number) => void;
}) {
    const [processing, setProcessing] = useState(false);

    if (!target) {
        return null;
    }

    const handleConfirmDelete = () => {
        if (processing) return;
        setProcessing(true);
        onConfirm(target.id);
        setProcessing(false);
        onClose();
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 font-mono"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-territory-modal-title"
        >
            <div
                className="relative w-full max-w-lg"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="pointer-events-none absolute -top-2.5 -right-2.5 z-20 h-7.5 w-7.5 border-4 border-b-0 border-l-0 border-white" />
                <div className="pointer-events-none absolute -bottom-2.5 -left-2.5 z-20 h-7.5 w-7.5 border-4 border-t-0 border-r-0 border-red-500 shadow-[-6px_6px_0px_rgba(0,0,0,0.4)]" />

                <div
                    className="relative overflow-hidden border border-white bg-[#f5f5f5] text-[#111] shadow-[8px_8px_0px_rgba(0,0,0,0.6)]"
                    style={{ borderRadius: 0 }}
                >
                    <div
                        className="flex items-center justify-between gap-2 p-2.5"
                        style={{
                            background:
                                "conic-gradient(#000 90deg, #667 90deg 180deg, #000 180deg 270deg, #667 270deg)",
                            backgroundSize: "0.5rem 0.5rem",
                        }}
                    >
                        <div className="flex items-stretch">
                            <div
                                id="delete-territory-modal-title"
                                className="border border-[#ccc] bg-[#f5f5f5] px-3.5 py-1.5 text-[#111]"
                            >
                                <div className="text-[1.1rem] font-bold tracking-wide">
                                    Территория: {target.name}
                                    {target.code_name ? ` [${target.code_name}]` : ""}
                                </div>
                            </div>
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
                            <div className="flex items-center gap-2 border-b border-black pb-2 text-[0.85rem] font-black uppercase tracking-widest">
                                <IconFlame
                                    size={20}
                                    stroke={2.5}
                                    className="shrink-0 text-red-600"
                                    aria-hidden="true"
                                />
                                <span className="text-red-600">Критическое действие:</span>
                                <span>удаление территории</span>
                            </div>
                            <div className="mt-3 space-y-1.5">
                                <p className="text-[1.05rem] font-bold leading-snug text-[#111]">
                                    Вы уверены, что хотите удалить территорию «{target.name}»
                                    {versionsCount > 0 &&
                                        ` и все связанные с ней версии (${versionsCount} шт.)`}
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
                                onClick={handleConfirmDelete}
                                disabled={processing}
                                className="inline-flex cursor-pointer items-center gap-2 border border-red-900 bg-red-600 px-5 py-2 text-[0.95rem] font-bold text-white transition-colors hover:bg-red-700 active:bg-red-800 disabled:opacity-50"
                            >
                                <IconTrash size={16} stroke={2} aria-hidden="true" />
                                {processing ? "Удаление..." : "Удалить территорию"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

const buildRows = (items: TerritoryItem[]): TerritoryFormRow[] =>
    [...items]
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((t, index) => ({
            id: t.id,
            name: t.name,
            code_name: t.code_name ?? "",
            sort_order: t.sort_order ?? index + 1,
        }));

function readBackendNumber(
    propValue: number | undefined,
    pageProps: Record<string, unknown>,
    keys: string[]
): number | undefined {
    if (typeof propValue === "number") {
        return propValue;
    }
    for (const key of keys) {
        const direct = pageProps[key];
        if (typeof direct === "number") {
            return direct;
        }
    }
    const limits = pageProps.limits;
    if (limits && typeof limits === "object") {
        const limitsObj = limits as Record<string, unknown>;
        for (const key of keys) {
            if (typeof limitsObj[key] === "number") {
                return limitsObj[key] as number;
            }
        }
    }
    return undefined;
}

export function TerritoriesSection({
    territories,
    versions,
    maxTerritories: maxTerritoriesProp,
    maxFileVersionsPerTerritory: maxFileProp,
    maxManualCopiesPerFile: maxManualProp,
}: TerritoriesSectionProps) {
    const pageProps = usePage<Record<string, unknown>>().props;

    // Все лимиты приходят исключительно с бэкенда (через пропсы компонента или pageProps)
    const maxTerritories = readBackendNumber(maxTerritoriesProp, pageProps, [
        "maxTerritories",
        "max_territories",
        "territoriesLimit",
        "territories_limit",
    ]);

    const maxFileSlots =
        readBackendNumber(maxFileProp, pageProps, [
            "maxFileVersionsPerTerritory",
            "max_file_versions_per_territory",
            "maxFileVersions",
            "max_file_versions",
        ]) ?? 2;

    const maxManualPerFile =
        readBackendNumber(maxManualProp, pageProps, [
            "maxManualCopiesPerFile",
            "max_manual_copies_per_file",
            "maxManualVersionsPerFile",
            "max_manual_versions_per_file",
        ]) ?? 2;

    // 1 файловая версия + maxManualPerFile ручных копий = максимум версий в одном файловом слоте
    const maxVersionsPerFileSlot = 1 + maxManualPerFile;

    const [deleteTarget, setDeleteTarget] = useState<TerritoryItem | null>(null);
    const [rowErrors, setRowErrors] = useState<Record<number, string>>({});

    const editForm = useForm<TerritoriesForm>({
        territories: buildRows(territories),
    });

    const createForm = useForm<{ name: string; code_name: string }>({
        name: "",
        code_name: "",
    });

    useEffect(() => {
        editForm.setData("territories", buildRows(territories));
        setRowErrors({});
    }, [territories]);

    const initialRows = buildRows(territories);
    const hasChanges =
        editForm.data.territories.length !== initialRows.length ||
        editForm.data.territories.some(
            (row, idx) =>
                row.id !== initialRows[idx]?.id ||
                row.name.trim() !== initialRows[idx]?.name ||
                row.code_name.trim() !== initialRows[idx]?.code_name
        );

    const isAtTerritoryLimit =
        maxTerritories !== undefined && territories.length >= maxTerritories;

    const handleNameChange = (id: number, newName: string) => {
        setRowErrors((prev) => {
            if (!prev[id]) return prev;
            const next = { ...prev };
            delete next[id];
            return next;
        });
        editForm.setData(
            "territories",
            editForm.data.territories.map((row) =>
                row.id === id ? { ...row, name: newName } : row
            )
        );
    };

    const handleCodeNameChange = (id: number, newCodeName: string) => {
        setRowErrors((prev) => {
            if (!prev[id]) return prev;
            const next = { ...prev };
            delete next[id];
            return next;
        });
        editForm.setData(
            "territories",
            editForm.data.territories.map((row) =>
                row.id === id ? { ...row, code_name: newCodeName } : row
            )
        );
    };

    const handleMove = (index: number, direction: -1 | 1) => {
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= editForm.data.territories.length) {
            return;
        }
        const next = [...editForm.data.territories];
        const [moved] = next.splice(index, 1);
        next.splice(targetIndex, 0, moved);
        editForm.setData(
            "territories",
            next.map((row, idx) => ({ ...row, sort_order: idx + 1 }))
        );
    };

    const handleSaveChanges = () => {
        const errors: Record<number, string> = {};
        for (const row of editForm.data.territories) {
            if (!row.name.trim()) {
                errors[row.id] = "Название территории не может быть пустым";
            } else if (!row.code_name.trim()) {
                errors[row.id] = "Код территории не может быть пустым";
            }
        }
        if (Object.keys(errors).length > 0) {
            setRowErrors(errors);
            return;
        }

        editForm.patch(route("territories.update"), {
            preserveScroll: true,
        });
    };

    const handleCancelChanges = () => {
        editForm.setData("territories", buildRows(territories));
        setRowErrors({});
    };

    const handleConfirmDelete = (id: number) => {
        router.delete(route("territories.destroy", id), {
            preserveScroll: true,
        });
    };

    const handleCreateTerritory = (e: React.FormEvent) => {
        e.preventDefault();
        if (
            !createForm.data.name.trim() ||
            !createForm.data.code_name.trim() ||
            createForm.processing ||
            isAtTerritoryLimit
        ) {
            return;
        }

        createForm.post(route("territories.store"), {
            preserveScroll: true,
            onSuccess: () => createForm.reset("name", "code_name"),
        });
    };

    const isCreateDisabled =
        createForm.processing ||
        isAtTerritoryLimit ||
        !createForm.data.name.trim() ||
        !createForm.data.code_name.trim();

    return (
        <>
            <TerritoryDeleteConfirmModal
                target={deleteTarget}
                versionsCount={
                    deleteTarget
                        ? versions.filter((v) => v.territory_id === deleteTarget.id).length
                        : 0
                }
                onClose={() => setDeleteTarget(null)}
                onConfirm={handleConfirmDelete}
            />

            {/* Блок управления и создания территорий */}
            <div className="relative font-mono">
                <div className="pointer-events-none absolute -top-1.5 -right-1.5 z-10 h-4 w-4 border-2 border-b-0 border-l-0 border-white" />
                <div className="pointer-events-none absolute -bottom-1.5 -left-1.5 z-10 h-4 w-4 border-2 border-t-0 border-r-0 border-[#f3d458]" />

                <div className="border-2 border-[#777] bg-[#f5f5f5] p-4 text-[#111] shadow-[6px_6px_0px_rgba(255,255,255,0.15)]">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black pb-2.5">
                        <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 shrink-0 text-[#111]" />
                            <h2 className="text-[1rem] font-black uppercase tracking-wider text-[#111]">
                                УПРАВЛЕНИЕ ТЕРРИТОРИЯМИ
                            </h2>
                        </div>

                        <div className="border border-[#777] bg-white px-2.5 py-0.5 text-[0.82rem] font-bold text-[#111] tabular-nums">
                            Слотов: {territories.length}
                            {maxTerritories !== undefined ? ` / ${maxTerritories}` : ""}
                        </div>
                    </div>

                    <p className="mt-2.5 text-[0.85rem] text-[#444]">
                        {maxTerritories !== undefined
                            ? `Максимум ${maxTerritories} территорий в справочнике. `
                            : ""}
                        Создайте новую территорию, измените название, короткий код или порядок отображения вкладок.
                    </p>

                    <form
                        onSubmit={handleCreateTerritory}
                        className="mt-3 flex items-start gap-2"
                    >
                        <div className="min-w-0 flex-1">
                            <input
                                type="text"
                                maxLength={30}
                                disabled={createForm.processing || isAtTerritoryLimit}
                                value={createForm.data.name}
                                onChange={(e) =>
                                    createForm.setData("name", e.target.value)
                                }
                                placeholder="Название территории..."
                                aria-label="Название новой территории"
                                className="h-9.5 w-full border border-[#888] bg-white px-3 text-[0.95rem] font-bold text-[#111] placeholder:font-normal placeholder:text-[#777] focus:border-black focus:outline-none disabled:bg-[#e5e5e5] disabled:text-[#777]"
                            />
                            {createForm.errors.name && (
                                <p className="mt-1 text-[0.78rem] font-bold text-red-700">
                                    {createForm.errors.name}
                                </p>
                            )}
                        </div>

                        <div className="w-28 shrink-0">
                            <input
                                type="text"
                                maxLength={5}
                                disabled={createForm.processing || isAtTerritoryLimit}
                                value={createForm.data.code_name}
                                onChange={(e) =>
                                    createForm.setData(
                                        "code_name",
                                        e.target.value.toUpperCase()
                                    )
                                }
                                placeholder="КОД"
                                aria-label="Короткий код новой территории (до 5 символов)"
                                title="Короткий код территории (до 5 символов)"
                                className="h-9.5 w-full border border-[#888] bg-white px-2.5 text-center font-mono text-[0.95rem] font-bold uppercase tracking-wider text-[#111] placeholder:font-normal placeholder:text-[#777] focus:border-black focus:outline-none disabled:bg-[#e5e5e5] disabled:text-[#777]"
                            />
                            {createForm.errors.code_name && (
                                <p className="mt-1 text-[0.78rem] font-bold text-red-700">
                                    {createForm.errors.code_name}
                                </p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={isCreateDisabled}
                            className={`inline-flex h-9.5 shrink-0 items-center gap-1.5 border px-4 text-[0.85rem] font-bold uppercase transition-colors ${isCreateDisabled
                                ? "cursor-not-allowed border-[#999] bg-[#dcdcdc] text-[#666]"
                                : "cursor-pointer border-[#9e8624] bg-[#f3d458] text-[#111] hover:bg-[#e5c23b]"
                                }`}
                        >
                            <Plus className="h-4 w-4" />
                            <span>
                                {createForm.processing ? "Создание..." : "Добавить"}
                            </span>
                        </button>
                    </form>
                </div>
            </div>

            {editForm.data.territories.length > 0 && <CheckerDelimiter />}

            {/* Таблица активных территорий */}
            {editForm.data.territories.length === 0 ? (
                <div className="border-2 border-[#777] bg-[#e8e8e8] p-6 text-center font-mono font-bold text-[#333]">
                    Активных территорий пока нет. Добавьте первую территорию выше.
                </div>
            ) : (
                <div className="relative font-mono">
                    <div className="pointer-events-none absolute -top-1.5 -right-1.5 z-10 h-4 w-4 border-2 border-b-0 border-l-0 border-white" />
                    <div className="pointer-events-none absolute -bottom-1.5 -left-1.5 z-10 h-4 w-4 border-2 border-t-0 border-r-0 border-[#f3d458]" />

                    <div className="overflow-hidden border-2 border-[#777] bg-[#e8e8e8] text-black shadow-[6px_6px_0px_rgba(255,255,255,0.15)]">
                        <div className="flex items-center justify-between border-b-2 border-[#777] bg-[#dcdcdc] px-3 py-1.5 text-[0.78rem] font-bold text-[#444]">
                            <span className="uppercase tracking-wider text-[#111]">
                                Активные территории ({editForm.data.territories.length})
                            </span>
                            <span>
                                Порядок определяет расположение вкладок в справочнике
                            </span>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full table-fixed border-collapse text-left">
                                <colgroup>
                                    <col className="w-12" />
                                    <col className="w-18" />
                                    <col />
                                    <col className="w-28" />
                                    <col className="w-36" />
                                    <col className="w-32" />
                                </colgroup>
                                <tbody>
                                    {editForm.data.territories.map((draftItem, idx) => {
                                        const original = initialRows.find(
                                            (r) => r.id === draftItem.id
                                        );
                                        const isRowDirty =
                                            original !== undefined &&
                                            (draftItem.name !== original.name ||
                                                draftItem.code_name !== original.code_name);

                                        const territoryVersions = versions.filter(
                                            (v) => v.territory_id === draftItem.id
                                        );

                                        // Каждая файловая версия = отдельный слот (сортируем по дате/id создания)
                                        const fileVersions = territoryVersions
                                            .filter((v) => !v.is_manual)
                                            .sort((a, b) => a.id - b.id);

                                        const fileSlots = Array.from(
                                            { length: maxFileSlots },
                                            (_, slotIdx) => {
                                                const fileVer = fileVersions[slotIdx];
                                                if (!fileVer) {
                                                    return null;
                                                }
                                                const childManualCount =
                                                    territoryVersions.filter(
                                                        (v) =>
                                                            v.is_manual &&
                                                            v.parent_version_id ===
                                                            fileVer.id
                                                    ).length;
                                                // 1 (сама файловая версия) + её ручные копии
                                                return {
                                                    fileVer,
                                                    used: 1 + childManualCount,
                                                    max: maxVersionsPerFileSlot,
                                                };
                                            }
                                        );

                                        const pastelAccent = getTerritoryPastelAccent(
                                            draftItem.id
                                        );

                                        const fullTerritory = territories.find(
                                            (t) => t.id === draftItem.id
                                        );

                                        const backendRowError =
                                            (editForm.errors as Record<string, string | undefined>)[
                                            `territories.${idx}.name`
                                            ] ??
                                            (editForm.errors as Record<string, string | undefined>)[
                                            `territories.${idx}.code_name`
                                            ];

                                        const displayError =
                                            rowErrors[draftItem.id] ?? backendRowError;

                                        return (
                                            <tr
                                                key={draftItem.id}
                                                className={`border-b border-[#bbb] transition-colors last:border-b-0 ${isRowDirty
                                                    ? "bg-[#fcf8e3]"
                                                    : "bg-[#f2f2f2] hover:bg-white"
                                                    }`}
                                            >
                                                <td className="border-r h-px border-[#ccc] p-0 text-center align-middle">
                                                    <div className="flex h-full flex-col">
                                                        <button
                                                            type="button"
                                                            disabled={
                                                                idx === 0 ||
                                                                editForm.processing
                                                            }
                                                            onClick={() =>
                                                                handleMove(idx, -1)
                                                            }
                                                            aria-label="Переместить выше"
                                                            className="flex flex-1 w-full cursor-pointer items-center justify-center text-[#222] transition-colors hover:bg-[#e0e0e0] disabled:cursor-not-allowed disabled:opacity-30"
                                                        >
                                                            <ArrowUp className="h-5 w-5" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            disabled={
                                                                idx ===
                                                                editForm.data
                                                                    .territories
                                                                    .length -
                                                                1 ||
                                                                editForm.processing
                                                            }
                                                            onClick={() =>
                                                                handleMove(idx, 1)
                                                            }
                                                            aria-label="Переместить ниже"
                                                            className="flex flex-1 h-full w-full cursor-pointer items-center justify-center border-t border-[#ccc] text-[#222] transition-colors hover:bg-[#e0e0e0] disabled:cursor-not-allowed disabled:opacity-30"
                                                        >
                                                            <ArrowDown className="h-5 w-5" />
                                                        </button>
                                                    </div>
                                                </td>

                                                {/* Номер позиции без подписи + пастельный индикатор */}
                                                <td
                                                    className="border-r border-[#ccc] px-2 py-1.5 text-center"
                                                    style={{
                                                        borderLeft: `5px solid ${pastelAccent}`,
                                                    }}
                                                >
                                                    <span className="inline-block w-11 border border-black bg-white py-0.5 text-[1rem] font-bold leading-none text-black">
                                                        {idx + 1}
                                                    </span>
                                                </td>

                                                {/* Название территории */}
                                                <td className="border-r border-[#ccc] px-3 py-1.5">
                                                    <div className="relative flex items-center border-b border-[#777] transition-colors focus-within:border-black">
                                                        <input
                                                            type="text"
                                                            maxLength={30}
                                                            disabled={
                                                                editForm.processing
                                                            }
                                                            value={draftItem.name}
                                                            onChange={(e) =>
                                                                handleNameChange(
                                                                    draftItem.id,
                                                                    e.target.value
                                                                )
                                                            }
                                                            onKeyDown={(e) => {
                                                                if (
                                                                    e.key ===
                                                                    "Enter" &&
                                                                    hasChanges
                                                                ) {
                                                                    e.preventDefault();
                                                                    handleSaveChanges();
                                                                } else if (
                                                                    e.key ===
                                                                    "Escape" &&
                                                                    isRowDirty &&
                                                                    original
                                                                ) {
                                                                    handleNameChange(
                                                                        draftItem.id,
                                                                        original.name
                                                                    );
                                                                }
                                                            }}
                                                            aria-label={`Название территории ${draftItem.name}`}
                                                            className="w-full bg-transparent py-0.5 pl-1 pr-7 text-[1.02rem] font-bold text-[#111] focus:outline-none"
                                                        />
                                                        <Pencil
                                                            aria-hidden="true"
                                                            className="pointer-events-none absolute right-1.5 h-3.5 w-3.5 shrink-0 text-[#444]"
                                                        />
                                                    </div>
                                                    {displayError && (
                                                        <p className="mt-1 text-[0.78rem] font-bold text-red-700">
                                                            {displayError}
                                                        </p>
                                                    )}
                                                </td>

                                                {/* Редактируемый 5-символьный код территории */}
                                                <td className="border-r border-[#ccc] px-2.5 py-1.5">
                                                    <div className="relative flex items-center border-b border-[#777] transition-colors focus-within:border-black">
                                                        <input
                                                            type="text"
                                                            maxLength={5}
                                                            disabled={
                                                                editForm.processing
                                                            }
                                                            value={draftItem.code_name}
                                                            onChange={(e) =>
                                                                handleCodeNameChange(
                                                                    draftItem.id,
                                                                    e.target.value.toUpperCase()
                                                                )
                                                            }
                                                            onKeyDown={(e) => {
                                                                if (
                                                                    e.key ===
                                                                    "Enter" &&
                                                                    hasChanges
                                                                ) {
                                                                    e.preventDefault();
                                                                    handleSaveChanges();
                                                                } else if (
                                                                    e.key ===
                                                                    "Escape" &&
                                                                    isRowDirty &&
                                                                    original
                                                                ) {
                                                                    handleCodeNameChange(
                                                                        draftItem.id,
                                                                        original.code_name
                                                                    );
                                                                }
                                                            }}
                                                            placeholder="КОД"
                                                            aria-label={`Короткий код территории ${draftItem.name}`}
                                                            title="Короткий код территории (до 5 символов)"
                                                            className="w-full bg-transparent py-0.5 pl-1 pr-6 font-mono text-[0.95rem] font-bold uppercase tracking-wider text-[#111] focus:outline-none"
                                                        />
                                                        <Pencil
                                                            aria-hidden="true"
                                                            className="pointer-events-none absolute right-1 h-3.5 w-3.5 shrink-0 text-[#444]"
                                                        />
                                                    </div>
                                                </td>

                                                {/* Два слота файловых версий: [1/3..3/3] или [не загружен] */}
                                                <td className="border-r border-[#ccc] px-2 py-1.5 text-center">
                                                    <div className="inline-flex w-full flex-col items-center gap-1 tabular-nums">
                                                        {fileSlots.map(
                                                            (slot, slotIdx) =>
                                                                slot ? (
                                                                    <span
                                                                        key={
                                                                            slot
                                                                                .fileVer
                                                                                .id
                                                                        }
                                                                        title={`Файл №${slot.fileVer.version_number} (${slot.fileVer.file_name}): ${slot.used} из ${slot.max} версий`}
                                                                        className="inline-block w-full border border-black bg-white px-1.5 py-0.5 text-[0.76rem] font-bold leading-none text-black"
                                                                    >
                                                                        [{slot.used}/
                                                                        {slot.max}]
                                                                    </span>
                                                                ) : (
                                                                    <span
                                                                        key={`empty-${slotIdx}`}
                                                                        title={`Файловый слот #${slotIdx + 1} пуст`}
                                                                        className="inline-block w-full border border-[#aaa] bg-[#e2e2e2] px-1.5 py-0.5 text-[0.72rem] font-bold leading-none text-[#666]"
                                                                    >
                                                                        [не загружен]
                                                                    </span>
                                                                )
                                                        )}
                                                    </div>
                                                </td>

                                                {/* Удалить */}
                                                <td className="px-2.5 py-1.5 text-right">
                                                    <button
                                                        type="button"
                                                        disabled={
                                                            editForm.processing
                                                        }
                                                        onClick={() =>
                                                            fullTerritory &&
                                                            setDeleteTarget(
                                                                fullTerritory
                                                            )
                                                        }
                                                        className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 border border-black bg-white px-2.5 text-[0.82rem] font-bold text-black transition-colors hover:border-red-900 hover:bg-red-600 hover:text-white disabled:opacity-50"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5 shrink-0" />
                                                        <span>Удалить</span>
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {hasChanges && (
                <ChangesModal
                    handleCancel={handleCancelChanges}
                    handleSave={handleSaveChanges}
                    processing={editForm.processing}
                />
            )}
        </>
    );
}
