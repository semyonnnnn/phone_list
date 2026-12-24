import { useEffect, useState } from "react";
import { router, useForm, usePage } from "@inertiajs/react";
import {
    RotateCcw,
    Trash2,
    CheckCircle2,
    FileSpreadsheet,
    CopyPlus,
} from "lucide-react";
import {
    IconX,
    IconTrash,
    IconFlame,
    IconPencil,
} from "@tabler/icons-react";
import { ChangesModal } from "@/components/custom/ChangesModal";
import { ForkVersionModal } from "@/pages/phones/partials/ForkVersionModal";
import { ActiveVersionInfo } from "@/pages/phones/types";
import { TerritoryItem, VersionItem } from "@/pages/versions/types";

type VersionCommentsForm = {
    comments: Record<number, string>;
};

function formatUploadedAt(isoOrDateString: string | null): { date: string; time: string } {
    if (!isoOrDateString) {
        return { date: "—", time: "" };
    }

    const parsed = new Date(isoOrDateString);
    if (!Number.isNaN(parsed.getTime())) {
        const pad = (n: number) => String(n).padStart(2, "0");
        const date = `${pad(parsed.getDate())}.${pad(parsed.getMonth() + 1)}.${parsed.getFullYear()}`;
        const time = `${pad(parsed.getHours())}:${pad(parsed.getMinutes())}`;
        return { date, time };
    }

    const [date = "—", time = ""] = isoOrDateString.split(" ");
    return { date, time };
}

function VersionDeleteConfirmModal({
    target,
    territories,
    childManualCopies = [],
    onClose,
    onConfirm,
}: {
    target: VersionItem | null;
    territories: TerritoryItem[];
    childManualCopies?: VersionItem[];
    onClose: () => void;
    onConfirm: (id: number) => void;
}) {
    const [processing, setProcessing] = useState(false);

    if (!target) {
        return null;
    }

    const territoryLabel =
        territories.find((t) => t.id === target.territory_id)?.name ?? `#${target.territory_id}`;
    const { date, time } = formatUploadedAt(target.created_at);
    const hasActiveChild = childManualCopies.some((c) => c.is_active);
    const affectsActive = target.is_active || hasActiveChild;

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
            aria-labelledby="delete-version-modal-title"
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
                                id="delete-version-modal-title"
                                className="border border-[#ccc] bg-[#f5f5f5] px-3.5 py-1.5 text-[#111]"
                            >
                                <div className="text-[1.1rem] font-bold tracking-wide">
                                    Версия № {target.version_number}
                                </div>
                            </div>

                            <div className="inline-flex select-none items-center justify-center self-stretch border border-l-0 border-[#667] bg-[#222]/50 px-3 text-base font-bold text-[#ddd] backdrop-blur-[1.8px]">
                                {territoryLabel}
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
                                <span>
                                    {affectsActive
                                        ? "удаление активной версии"
                                        : "удаление снимка версии"}
                                </span>
                            </div>
                            <div className="mt-3 space-y-1.5">
                                <p className="text-[1.05rem] font-bold leading-snug text-[#111]">
                                    Вы уверены, что хотите безвозвратно удалить{" "}
                                    {target.is_active ? "активную" : "архивную"} версию №{" "}
                                    {target.version_number} ({territoryLabel})
                                    {childManualCopies.length > 0 &&
                                        ` и все её ручные копии (${childManualCopies.length} шт.)`}
                                    ?
                                </p>
                            </div>
                        </div>

                        <div className="mt-4 border-2 border-black bg-white p-3.5 text-[0.95rem] text-[#111]">
                            <div className="mb-2 border-b border-[#ddd] pb-1 text-[0.8rem] font-bold uppercase tracking-wider text-[#667]">
                                Удаляемый снимок базы
                            </div>

                            <div className="space-y-1.5">
                                {target.comment && (
                                    <div className="text-[1rem] font-bold text-[#111]">
                                        {target.comment}
                                    </div>
                                )}
                                <div className="flex items-center gap-2 text-[0.85rem] text-[#555]">
                                    <FileSpreadsheet className="h-4 w-4 shrink-0 text-[#666]" />
                                    <span className="break-all">{target.file_name}</span>
                                </div>
                                <div className="text-[0.85rem] text-[#444]">
                                    Загружен:{" "}
                                    <strong className="text-black">
                                        {date} {time}
                                    </strong>
                                </div>
                                <div className="flex items-center gap-2 pt-1">
                                    <span className="border border-black bg-white px-2.5 py-0.5 text-[0.85rem] font-bold text-black">
                                        {target.records_count} чел.
                                    </span>
                                    <span className="border border-[#777] bg-[#e2e2e2] px-2.5 py-0.5 text-[0.85rem] font-bold text-[#333]">
                                        {target.departments_count} отд.
                                    </span>
                                </div>
                            </div>

                            {childManualCopies.length > 0 && (
                                <div className="mt-3 border-t border-black pt-2.5">
                                    <div className="mb-1.5 text-[0.8rem] font-bold uppercase tracking-wider text-red-700">
                                        Связанные ручные копии ({childManualCopies.length}):
                                    </div>
                                    <ul className="space-y-1 text-[0.85rem]">
                                        {childManualCopies.map((copy) => (
                                            <li
                                                key={copy.id}
                                                className="flex items-center justify-between gap-2 border border-[#ccc] bg-[#f9f9f9] px-2 py-1"
                                            >
                                                <span className="truncate font-bold text-[#111]">
                                                    № {copy.version_number} — {copy.comment || copy.file_name}
                                                </span>
                                                <div className="flex shrink-0 items-center gap-1.5">
                                                    <span className="text-[0.78rem] text-[#555]">
                                                        ({copy.records_count} чел.)
                                                    </span>
                                                    {copy.is_active && (
                                                        <span className="border border-[#9e8624] bg-[#f3d458] px-1.5 py-0.5 text-[0.72rem] font-bold text-[#1a1a1a]">
                                                            АКТИВНА
                                                        </span>
                                                    )}
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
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
                                {processing
                                    ? "Удаление..."
                                    : childManualCopies.length > 0
                                        ? `Удалить (${1 + childManualCopies.length} верс.)`
                                        : "Удалить версию"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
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

function SharedColGroup() {
    return (
        <colgroup>
            <col className="w-20" />
            <col className="w-18.5" />
            <col />
            <col className="w-35" />
            <col className="w-32.5" />
            <col className="w-31.25" />
            <col className="w-56" />
        </colgroup>
    );
}

function VersionRow({
    item,
    territories,
    comment,
    isGroupBoundary,
    onCommentChange,
    onRestore,
    onFork,
    onDelete,
}: {
    item: VersionItem;
    territories: TerritoryItem[];
    comment: string;
    isGroupBoundary?: boolean;
    onCommentChange: (id: number, comment: string) => void;
    onRestore: (item: VersionItem) => void;
    onFork: (item: VersionItem) => void;
    onDelete: (item: VersionItem) => void;
}) {
    const territoryIdx = territories.findIndex((t) => t.id === item.territory_id);
    const territoryLabel =
        territoryIdx >= 0 ? territories[territoryIdx].name : `#${item.territory_id}`;
    const isAltBadge = territoryIdx % 2 === 1;
    const { date: created_date, time: created_time } = formatUploadedAt(item.created_at);
    const { date: updated_date, time: updated_time } = formatUploadedAt(item.last_update);

    return (
        <tr
            className={`transition-colors last:border-b-0 ${isGroupBoundary
                ? "border-b-2 border-[#777]"
                : "border-b border-[#bbb]"
                } ${item.is_active
                    ? "bg-[#fcf8e3]"
                    : "bg-[#f2f2f2] hover:bg-white"
                }`}
        >
            {/* Номер версии */}
            <td className="border-r border-[#ccc] px-2 py-2 text-center">
                <div className="inline-flex w-16 flex-col items-center gap-1">
                    <span className="inline-block w-full border border-black bg-white py-0.5 text-[1.1rem] font-bold text-black">
                        {item.version_number}
                    </span>
                    <span
                        className={`inline-block w-full border py-0.5 text-[0.72rem] font-bold uppercase ${item.is_manual
                            ? "border-[#3c3859] bg-[#5a5482] text-white"
                            : "border-[#888] bg-[#e0e0e0] text-[#333]"
                            }`}
                    >
                        {item.is_manual ? "Ручная" : "Файл"}
                    </span>
                </div>
            </td>

            {/* Территория */}
            <td className="border-r border-[#ccc] px-2 py-2 text-center">
                <span
                    className={`inline-block w-full border py-0.5 text-[0.9rem] font-bold tracking-wider ${isAltBadge
                        ? "border-[#3c3859] bg-[#5a5482] text-white"
                        : "border-[#2e2e2e] bg-[#4a4a4a] text-white"
                        }`}
                >
                    {territoryLabel}
                </span>
            </td>

            {/* Редактируемое примечание + имя файла */}
            <td className="border-r border-[#ccc] px-2.5 py-2">
                <div className="relative flex items-center border-b border-[#777] transition-colors focus-within:border-black">
                    <input
                        type="text"
                        value={comment}
                        onChange={(e) => onCommentChange(item.id, e.target.value)}
                        placeholder="Добавить примечание..."
                        aria-label={`Примечание для версии ${item.version_number}`}
                        className="w-full bg-transparent py-0.5 pl-1 pr-7 text-[0.98rem] font-bold text-[#111] focus:bg-white/80 focus:outline-none"
                    />
                    <IconPencil
                        size={15}
                        stroke={2}
                        aria-hidden="true"
                        className="pointer-events-none absolute right-1.5 shrink-0 text-[#444]"
                    />
                </div>
                <div className="mt-1 flex flex-col items-start justify-start px-1 text-[0.8rem] text-[#555]">
                    <div className="flex gap-3">
                        <FileSpreadsheet className="h-3.5 w-3.5 shrink-0 text-[#666]" />
                        <span className="truncate">{item.file_name}</span>
                    </div>
                    <div>
                        <span className="text-[0.82rem] text-[#555]">
                            {`создана: ${created_date} ${created_time}`}
                        </span>
                    </div>
                </div>
            </td>

            {/* Дата */}
            <td className="border-r border-[#ccc] px-2.5 py-2 text-[0.92rem] font-bold text-[#222]">
                <div className="text-[0.82rem] text-[#555]">обновлена:</div>
                <div>
                    <div>{updated_date}</div>
                    <div className="text-[0.82rem] text-[#555]">{updated_time}</div>
                </div>
            </td>

            {/* Счетчики сотрудников и отделов */}
            <td className="border-r border-[#ccc] px-2 py-2 text-center">
                <div className="inline-flex w-full max-w-27.5 flex-col items-center gap-1">
                    <span className="inline-block w-full border border-black bg-white px-2 py-0.5 text-[0.9rem] font-bold text-black">
                        {item.records_count} чел.
                    </span>
                    <span className="inline-block w-full border border-[#999] bg-[#e0e0e0] px-2 py-0.5 text-[0.85rem] font-bold text-[#444]">
                        {item.departments_count} отд.
                    </span>
                </div>
            </td>

            {/* Статус */}
            <td className="border-r border-[#ccc] px-2 py-2 text-center">
                {item.is_active ? (
                    <span className="inline-flex w-full items-center justify-center gap-1 border border-[#9e8624] bg-[#f3d458] px-1.5 py-1 text-[0.88rem] font-bold text-[#1a1a1a]">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        АКТИВНА
                    </span>
                ) : (
                    <span className="inline-block w-full border border-[#aaa] bg-[#dcdcdc] px-1.5 py-1 text-[0.88rem] font-bold text-[#555]">
                        АРХИВ
                    </span>
                )}
            </td>

            {/* Действия */}
            <td className="whitespace-nowrap px-2.5 py-2 text-right">
                <div className="inline-flex items-start justify-end gap-1.5">
                    <div className="flex flex-col items-stretch gap-1">
                        {item.is_active ? (
                            <span className="flex h-8 items-center justify-end pr-1 select-none text-[0.82rem] font-bold text-[#666]">
                                [версия в работе]
                            </span>
                        ) : (
                            <button
                                type="button"
                                onClick={() => onRestore(item)}
                                className="inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1 border border-black bg-[#222] px-2.5 text-[0.85rem] font-bold text-white transition-colors hover:bg-white hover:text-black"
                            >
                                <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                                <span>Восстановить</span>
                            </button>
                        )}

                        {!item.is_manual && (
                            <button
                                type="button"
                                onClick={() => onFork(item)}
                                className="inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1 border border-[#9e8624] bg-[#f3d458] px-2.5 text-[0.85rem] font-bold text-[#1a1a1a] transition-colors hover:bg-[#e5c23b]"
                            >
                                <CopyPlus className="h-3.5 w-3.5 shrink-0" />
                                <span>Создать копию</span>
                            </button>
                        )}
                    </div>

                    <button
                        type="button"
                        title="Удалить версию"
                        onClick={() => onDelete(item)}
                        className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border border-black bg-white text-[0.9rem] font-bold text-black transition-colors hover:border-red-900 hover:bg-red-600 hover:text-white"
                    >
                        <Trash2 className="h-4 w-4" />
                    </button>
                </div>
            </td>
        </tr>
    );
}

const buildCommentsMap = (items: VersionItem[]): Record<number, string> =>
    Object.fromEntries(items.map((v) => [v.id, v.comment ?? ""]));

interface VersionsSectionProps {
    versions: VersionItem[];
    isAuthenticated: boolean;
}

export function VersionsSection({
    versions,
    isAuthenticated,
}: VersionsSectionProps) {
    const [deleteTarget, setDeleteTarget] = useState<VersionItem | null>(null);
    const [forkTarget, setForkTarget] = useState<VersionItem | null>(null);
    const [territoryFilter, setTerritoryFilter] = useState<number | "all">("all");

    const { territories = [] } = usePage<{
        territories?: TerritoryItem[];
    }>().props;

    const { data, setData, patch, processing } = useForm<VersionCommentsForm>({
        comments: buildCommentsMap(versions),
    });

    useEffect(() => {
        setData("comments", buildCommentsMap(versions));
    }, [versions]);

    const hasChanges = versions.some(
        (v) => (data.comments[v.id] ?? "") !== (v.comment ?? "")
    );

    const handleCommentChange = (id: number, comment: string) => {
        setData("comments", {
            ...data.comments,
            [id]: comment,
        });
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        patch(route("versions.update"), {
            preserveScroll: true,
        });
    };

    const handleCancel = () => {
        setData("comments", buildCommentsMap(versions));
    };

    const handleConfirmDelete = (id: number) => {
        router.delete(route("versions.destroy", id), {
            preserveScroll: true,
        });
    };

    const handleRestore = (item: VersionItem) => {
        router.post(
            route("versions.restore", item.id),
            {},
            {
                preserveScroll: true,
            }
        );
    };

    const deleteTargetChildren =
        deleteTarget && !deleteTarget.is_manual
            ? versions.filter(
                (v) => v.is_manual && v.parent_version_id === deleteTarget.id
            )
            : [];

    const modalForkVersions: ActiveVersionInfo[] = forkTarget
        ? [
            {
                ...(forkTarget as unknown as ActiveVersionInfo),
                manual_copies: versions.filter(
                    (v) => v.is_manual && v.parent_version_id === forkTarget.id
                ) as unknown as ActiveVersionInfo["manual_copies"],
            },
        ]
        : [];

    const filteredVersions = versions.filter(
        (v) => territoryFilter === "all" || v.territory_id === territoryFilter
    );

    const activeVersions = filteredVersions.filter((v) => v.is_active);
    const archiveManualVersions = filteredVersions.filter(
        (v) => !v.is_active && v.is_manual
    );
    const archiveFileVersions = filteredVersions.filter(
        (v) => !v.is_active && !v.is_manual
    );

    const filterOptions: Array<{ id: number | "all"; label: string }> = [
        { id: "all", label: "Все" },
        ...territories.map((t) => ({ id: t.id, label: t.name })),
    ];

    return (
        <>
            <VersionDeleteConfirmModal
                target={deleteTarget}
                territories={territories}
                childManualCopies={deleteTargetChildren}
                onClose={() => setDeleteTarget(null)}
                onConfirm={handleConfirmDelete}
            />

            <ForkVersionModal
                isOpen={forkTarget !== null}
                versions={modalForkVersions}
                initialTerritory={forkTarget?.territory_id ?? "all"}
                onClose={() => setForkTarget(null)}
            />

            {/* Панель фильтрации по территории */}
            <div className="flex flex-wrap items-center justify-between gap-2 border border-[#555] bg-[#1a1a1a] px-3 py-2">
                <span className="text-[0.85rem] font-bold uppercase tracking-wider text-[#ccc]">
                    Фильтр по территории:
                </span>

                <div className="inline-flex border border-[#667]">
                    {filterOptions.map((opt, idx) => {
                        const isSelected = territoryFilter === opt.id;
                        return (
                            <button
                                key={opt.id}
                                type="button"
                                onClick={() => setTerritoryFilter(opt.id)}
                                className={`cursor-pointer px-3 py-1 text-[0.85rem] font-bold uppercase transition-colors ${idx > 0 ? "border-l border-[#667]" : ""
                                    } ${isSelected
                                        ? "bg-[#f3d458] text-[#111]"
                                        : "bg-[#222] text-[#ddd] hover:bg-[#444] hover:text-white"
                                    }`}
                            >
                                {opt.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {filteredVersions.length === 0 ? (
                <div className="border-2 border-[#777] bg-[#e8e8e8] p-6 text-center font-bold text-[#333]">
                    Для выбранной территории пока нет загруженных версий.
                </div>
            ) : (
                <>
                    {/* Блок 1: Активные версии */}
                    {activeVersions.length > 0 && (
                        <div className="relative">
                            <div className="pointer-events-none absolute -top-1.5 -right-1.5 z-10 h-4 w-4 border-2 border-b-0 border-l-0 border-white" />
                            <div className="pointer-events-none absolute -bottom-1.5 -left-1.5 z-10 h-4 w-4 border-2 border-t-0 border-r-0 border-[#f3d458]" />

                            <div className="overflow-hidden border-2 border-[#777] bg-[#e8e8e8] text-black shadow-[6px_6px_0px_rgba(255,255,255,0.15)]">
                                <div className="overflow-x-auto">
                                    <table className="w-full table-fixed border-collapse text-left">
                                        <SharedColGroup />
                                        <tbody>
                                            {activeVersions.map((item) => (
                                                <VersionRow
                                                    key={item.id}
                                                    item={item}
                                                    territories={territories}
                                                    comment={data.comments[item.id] ?? item.comment ?? ""}
                                                    onCommentChange={handleCommentChange}
                                                    onRestore={handleRestore}
                                                    onFork={setForkTarget}
                                                    onDelete={setDeleteTarget}
                                                />
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Разделитель после активных версий */}
                    {activeVersions.length > 0 && archiveManualVersions.length > 0 && (
                        <CheckerDelimiter />
                    )}

                    {/* Блок 2: Архивные ручные версии */}
                    {archiveManualVersions.length > 0 && (
                        <div className="overflow-hidden border-2 border-[#777] bg-[#e8e8e8] text-black shadow-[6px_6px_0px_rgba(255,255,255,0.15)]">
                            <div className="overflow-x-auto">
                                <table className="w-full table-fixed border-collapse text-left">
                                    <SharedColGroup />
                                    <tbody>
                                        {archiveManualVersions.map((item, idx) => {
                                            const nextItem = archiveManualVersions[idx + 1];
                                            const isGroupBoundary =
                                                nextItem !== undefined &&
                                                nextItem.territory_id !== item.territory_id;

                                            return (
                                                <VersionRow
                                                    key={item.id}
                                                    item={item}
                                                    territories={territories}
                                                    comment={data.comments[item.id] ?? item.comment ?? ""}
                                                    isGroupBoundary={isGroupBoundary}
                                                    onCommentChange={handleCommentChange}
                                                    onRestore={handleRestore}
                                                    onFork={setForkTarget}
                                                    onDelete={setDeleteTarget}
                                                />
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Разделитель перед неактивными файловыми версиями внизу */}
                    {archiveFileVersions.length > 0 &&
                        (activeVersions.length > 0 || archiveManualVersions.length > 0) && (
                            <CheckerDelimiter />
                        )}

                    {/* Блок 3: Неактивные файловые версии (отдельно внизу) */}
                    {archiveFileVersions.length > 0 && (
                        <div className="overflow-hidden border-2 border-[#777] bg-[#e8e8e8] text-black shadow-[6px_6px_0px_rgba(255,255,255,0.15)]">
                            <div className="overflow-x-auto">
                                <table className="w-full table-fixed border-collapse text-left">
                                    <SharedColGroup />
                                    <tbody>
                                        {archiveFileVersions.map((item, idx) => {
                                            const nextItem = archiveFileVersions[idx + 1];
                                            const isGroupBoundary =
                                                nextItem !== undefined &&
                                                nextItem.territory_id !== item.territory_id;

                                            return (
                                                <VersionRow
                                                    key={item.id}
                                                    item={item}
                                                    territories={territories}
                                                    comment={data.comments[item.id] ?? item.comment ?? ""}
                                                    isGroupBoundary={isGroupBoundary}
                                                    onCommentChange={handleCommentChange}
                                                    onRestore={handleRestore}
                                                    onFork={setForkTarget}
                                                    onDelete={setDeleteTarget}
                                                />
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </>
            )}

            {hasChanges && isAuthenticated && (
                <ChangesModal
                    handleCancel={handleCancel}
                    handleSave={handleSave}
                    processing={processing}
                />
            )}
        </>
    );
}
