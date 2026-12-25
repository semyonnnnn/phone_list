import { FormEvent, useState } from "react";
import { router, useForm } from "@inertiajs/react";
import {
    AlertTriangle,
    ArrowDown,
    ArrowUp,
    Check,
    Edit3,
    Flame,
    MapPin,
    Plus,
    Trash2,
    X,
} from "lucide-react";
import { TerritoryItem } from "@/types";
import { VersionItem } from "@/pages/versions/types";

const MAX_TERRITORIES = 5;

interface TerritoriesSectionProps {
    territories: TerritoryItem[];
    versions: VersionItem[];
}

export function TerritoriesSection({
    territories,
    versions,
}: TerritoriesSectionProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: "",
    });

    const [editingId, setEditingId] = useState<number | null>(null);
    const [editName, setEditName] = useState("");
    const [editError, setEditError] = useState<string | null>(null);
    const [savingEdit, setSavingEdit] = useState(false);
    const [reordering, setReordering] = useState(false);

    const [deleteTarget, setDeleteTarget] = useState<TerritoryItem | null>(null);
    const [deleting, setDeleting] = useState(false);

    const canCreate = territories.length < MAX_TERRITORIES;

    const handleCreate = (e: FormEvent) => {
        e.preventDefault();
        if (!canCreate || processing || !data.name.trim()) return;

        post(route("territories.store"), {
            preserveScroll: true,
            onSuccess: () => reset("name"),
        });
    };

    const startEditing = (territory: TerritoryItem) => {
        setEditingId(territory.id);
        setEditName(territory.name);
        setEditError(null);
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditName("");
        setEditError(null);
    };

    const handleSaveEdit = (territory: TerritoryItem) => {
        const trimmed = editName.trim();
        if (!trimmed) {
            setEditError("Введите название территории.");
            return;
        }
        if (trimmed === territory.name) {
            cancelEditing();
            return;
        }

        setSavingEdit(true);
        setEditError(null);

        router.patch(
            route("territories.update", territory.id),
            { name: trimmed },
            {
                preserveScroll: true,
                onSuccess: () => cancelEditing(),
                onError: (errs) => {
                    setEditError(errs.name ?? "Не удалось обновить территорию.");
                },
                onFinish: () => setSavingEdit(false),
            }
        );
    };

    const handleMove = (index: number, direction: -1 | 1) => {
        const targetIndex = index + direction;
        if (reordering || targetIndex < 0 || targetIndex >= territories.length) {
            return;
        }

        const nextOrder = [...territories];
        const [moved] = nextOrder.splice(index, 1);
        nextOrder.splice(targetIndex, 0, moved);

        setReordering(true);
        router.post(
            route("territories.reorder"),
            { ids: nextOrder.map((t) => t.id) },
            {
                preserveScroll: true,
                onFinish: () => setReordering(false),
            }
        );
    };

    const handleConfirmDelete = () => {
        if (!deleteTarget || deleting) return;

        setDeleting(true);
        router.delete(route("territories.destroy", deleteTarget.id), {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
            onFinish: () => setDeleting(false),
        });
    };

    const targetVersionsCount = deleteTarget
        ? versions.filter((v) => v.territory_id === deleteTarget.id).length
        : 0;

    return (
        <div
            className="flex flex-col gap-5"
            style={{ fontFamily: '"Courier New", Courier, monospace' }}
        >
            {/* Блок создания новой территории (белая карточка в едином стиле с UploadsSection) */}
            <div className="relative border border-white bg-[#f5f5f5] p-5 text-[#111] shadow-[4px_4px_0px_rgba(255,255,255,0.2)]">
                {/* Фирменные уголки */}
                <div className="pointer-events-none absolute -top-2 -right-2 h-4 w-4 border-t-2 border-r-2 border-white" />
                <div className="pointer-events-none absolute -bottom-2 -left-2 h-4 w-4 border-b-2 border-l-2 border-white" />

                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b-2 border-black pb-2.5">
                    <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 shrink-0 text-[#111]" />
                        <h2 className="text-[1.05rem] font-bold tracking-wider text-[#111] uppercase">
                            Управление территориями
                        </h2>
                    </div>

                    <span
                        className={`border px-2.5 py-0.5 text-[0.82rem] font-bold ${canCreate
                                ? "border-[#888] bg-white text-[#222]"
                                : "border-red-700 bg-red-100 text-red-800"
                            }`}
                    >
                        Слотов: {territories.length} / {MAX_TERRITORIES}
                    </span>
                </div>

                <p className="mb-4 text-[0.9rem] text-[#333]">
                    Максимум {MAX_TERRITORIES} территорий в справочнике. Создайте новую территорию, измените название или задайте порядок отображения вкладок.
                </p>

                <form onSubmit={handleCreate} className="flex flex-col gap-3 sm:flex-row sm:items-start">
                    <div className="flex-1">
                        <label htmlFor="new-territory-name" className="sr-only">
                            Название территории
                        </label>
                        <input
                            id="new-territory-name"
                            type="text"
                            maxLength={50}
                            disabled={!canCreate || processing}
                            value={data.name}
                            onChange={(e) => setData("name", e.target.value)}
                            placeholder={
                                canCreate
                                    ? "Название территории (например: ЕКБ, КРГ, ЧЛБ)..."
                                    : "Достигнут лимит территорий (5)"
                            }
                            className="w-full border border-[#888] bg-white px-3 py-2 text-[0.95rem] font-bold text-[#111] placeholder-[#777] transition-colors outline-none focus:border-black disabled:cursor-not-allowed disabled:bg-[#e5e5e5] disabled:opacity-60"
                        />
                        {errors.name && (
                            <p className="mt-1.5 flex items-center gap-1.5 text-[0.82rem] font-bold text-red-700">
                                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                                <span>{errors.name}</span>
                            </p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={!canCreate || processing || !data.name.trim()}
                        className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 border border-black bg-[#1c1c1c] px-5 py-2 text-[0.95rem] font-bold tracking-wider text-white uppercase transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-45"
                    >
                        <Plus className="h-4 w-4 stroke-[2.5]" />
                        <span>{processing ? "Создание..." : "Добавить"}</span>
                    </button>
                </form>

                {!canCreate && (
                    <p className="mt-2.5 text-[0.84rem] font-bold text-[#444]">
                        Достигнут максимум ({MAX_TERRITORIES}). Чтобы добавить новую территорию, удалите одну из существующих.
                    </p>
                )}
            </div>

            {/* Список существующих территорий (белые карточки строк в едином стиле с VersionsSection) */}
            <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#555] pb-2">
                    <span className="text-[0.88rem] font-bold tracking-wider text-[#ddd] uppercase">
                        Активные территории ({territories.length}):
                    </span>
                    <span className="text-[0.8rem] text-[#999]">
                        Порядок определяет расположение вкладок в справочнике
                    </span>
                </div>

                {territories.length === 0 ? (
                    <div className="border border-white bg-[#f5f5f5] p-8 text-center text-[#111]">
                        <p className="text-[1.05rem] font-bold">
                            Территории ещё не созданы
                        </p>
                        <p className="mt-1 text-[0.88rem] text-[#444]">
                            Добавьте первую территорию выше, чтобы загружать файлы справочника и создавать отделы.
                        </p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-2.5">
                        {territories.map((territory, idx) => {
                            const isEditing = editingId === territory.id;
                            const territoryVersionsCount = versions.filter(
                                (v) => v.territory_id === territory.id
                            ).length;

                            return (
                                <div
                                    key={territory.id}
                                    className="flex flex-col justify-between gap-3 border border-white bg-[#f5f5f5] p-3 text-[#111] shadow-[3px_3px_0px_rgba(255,255,255,0.15)] transition-colors hover:bg-white sm:flex-row sm:items-center"
                                >
                                    <div className="flex min-w-0 flex-1 items-center gap-3">
                                        {/* Кнопки сортировки */}
                                        <div className="flex shrink-0 flex-col border border-black bg-white">
                                            <button
                                                type="button"
                                                disabled={reordering || idx === 0}
                                                onClick={() => handleMove(idx, -1)}
                                                title="Переместить выше"
                                                aria-label="Переместить выше"
                                                className="cursor-pointer px-1.5 py-0.5 text-[#111] transition-colors hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                                            >
                                                <ArrowUp className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                disabled={reordering || idx === territories.length - 1}
                                                onClick={() => handleMove(idx, 1)}
                                                title="Переместить ниже"
                                                aria-label="Переместить ниже"
                                                className="cursor-pointer border-t border-black px-1.5 py-0.5 text-[#111] transition-colors hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                                            >
                                                <ArrowDown className="h-3.5 w-3.5" />
                                            </button>
                                        </div>

                                        {/* Бейдж позиции в стиле номера версии */}
                                        <div className="flex shrink-0 flex-col items-center border border-black bg-white px-2.5 py-1">
                                            <span className="text-[0.95rem] font-bold leading-tight text-[#111]">
                                                {idx + 1}
                                            </span>
                                            <span className="mt-0.5 bg-[#1c1c1c] px-1.5 py-0.2 text-[0.65rem] font-bold tracking-wider text-white uppercase">
                                                ПОЗ
                                            </span>
                                        </div>

                                        {isEditing ? (
                                            <div className="min-w-0 flex-1">
                                                <input
                                                    type="text"
                                                    maxLength={50}
                                                    autoFocus
                                                    value={editName}
                                                    disabled={savingEdit}
                                                    onChange={(e) => setEditName(e.target.value)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === "Enter") {
                                                            e.preventDefault();
                                                            handleSaveEdit(territory);
                                                        } else if (e.key === "Escape") {
                                                            cancelEditing();
                                                        }
                                                    }}
                                                    className="w-full max-w-xs border-2 border-black bg-white px-2.5 py-1 text-[1rem] font-bold text-[#111] outline-none"
                                                />
                                                {editError && (
                                                    <p className="mt-1 text-[0.8rem] font-bold text-red-700">
                                                        {editError}
                                                    </p>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="flex min-w-0 flex-wrap items-center gap-3">
                                                <span className="bg-[#555] px-3 py-1 text-[0.95rem] font-bold tracking-wider text-white uppercase">
                                                    {territory.name}
                                                </span>

                                                <span className="border border-[#999] bg-white px-2.5 py-0.5 text-[0.82rem] font-bold text-[#222]">
                                                    Версий: {territoryVersionsCount}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Действия со строкой */}
                                    <div className="flex shrink-0 items-center justify-end gap-2">
                                        {isEditing ? (
                                            <>
                                                <button
                                                    type="button"
                                                    disabled={savingEdit}
                                                    onClick={() => handleSaveEdit(territory)}
                                                    className="inline-flex cursor-pointer items-center gap-1.5 border border-black bg-[#f3d458] px-3 py-1.5 text-[0.82rem] font-bold text-[#111] uppercase transition-colors hover:bg-[#ffe066] disabled:opacity-50"
                                                >
                                                    <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                                                    <span>Сохранить</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={savingEdit}
                                                    onClick={cancelEditing}
                                                    className="inline-flex cursor-pointer items-center gap-1 border border-[#888] bg-white px-2.5 py-1.5 text-[0.82rem] font-bold text-[#222] uppercase transition-colors hover:bg-[#e5e5e5] disabled:opacity-50"
                                                >
                                                    <X className="h-3.5 w-3.5" />
                                                    <span>Отмена</span>
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => startEditing(territory)}
                                                    className="inline-flex cursor-pointer items-center gap-1.5 border border-black bg-[#1c1c1c] px-3 py-1.5 text-[0.82rem] font-bold text-white uppercase transition-colors hover:bg-black"
                                                >
                                                    <Edit3 className="h-3.5 w-3.5" />
                                                    <span>Изменить</span>
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteTarget(territory)}
                                                    title="Удалить территорию"
                                                    aria-label={`Удалить территорию ${territory.name}`}
                                                    className="inline-flex cursor-pointer items-center gap-1.5 border border-[#888] bg-white px-2.5 py-1.5 text-[0.82rem] font-bold text-[#222] uppercase transition-colors hover:border-red-700 hover:bg-red-600 hover:text-white"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                    <span>Удалить</span>
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Модальное окно подтверждения каскадного удаления территории */}
            {deleteTarget && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
                    onClick={() => !deleting && setDeleteTarget(null)}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="delete-territory-modal-title"
                >
                    <div
                        className="relative w-full max-w-lg"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Уголки в стиле проекта */}
                        <div className="pointer-events-none absolute -top-2.5 -right-2.5 z-20 h-[30px] w-[30px] border-4 border-b-0 border-l-0 border-white" />
                        <div className="pointer-events-none absolute -bottom-2.5 -left-2.5 z-20 h-[30px] w-[30px] border-4 border-t-0 border-r-0 border-red-500 shadow-[-6px_6px_0px_rgba(0,0,0,0.4)]" />

                        <div className="relative overflow-hidden border border-white bg-[#f5f5f5] text-[#111] shadow-[8px_8px_0px_rgba(0,0,0,0.6)]">
                            {/* Шахматная шапка */}
                            <div
                                className="flex items-center justify-between gap-2 p-2.5"
                                style={{
                                    background:
                                        "conic-gradient(#000 90deg, #667 90deg 180deg, #000 180deg 270deg, #667 270deg)",
                                    backgroundSize: "0.5rem 0.5rem",
                                }}
                            >
                                <div
                                    id="delete-territory-modal-title"
                                    className="border border-[#ccc] bg-[#f5f5f5] px-3.5 py-1.5 text-[1.05rem] font-bold text-[#111]"
                                >
                                    Удаление территории: {deleteTarget.name}
                                </div>

                                <button
                                    type="button"
                                    disabled={deleting}
                                    onClick={() => setDeleteTarget(null)}
                                    aria-label="Закрыть"
                                    className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-[#667] bg-[#1a1a1a] text-white transition-colors hover:bg-[#333] disabled:opacity-50"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>

                            {/* Тело модального окна */}
                            <div className="p-6">
                                <div className="border-2 border-black bg-white p-4 shadow-[4px_4px_0px_rgba(50,50,50,0.5)]">
                                    <div className="flex items-center gap-2 border-b border-black pb-2 text-[0.8rem] font-black tracking-widest uppercase">
                                        <Flame className="h-5 w-5 shrink-0 text-red-600" />
                                        <span className="text-red-600">Необратимое удаление</span>
                                    </div>

                                    <p className="mt-3 text-[1rem] leading-snug font-bold text-[#111]">
                                        Вы уверены, что хотите удалить территорию «{deleteTarget.name}»?
                                    </p>

                                    <p className="mt-2 text-[0.88rem] leading-relaxed text-[#333]">
                                        Вместе с территорией будут безвозвратно удалены{" "}
                                        <span className="font-bold text-red-700">
                                            все её версии ({targetVersionsCount}), все отделы и все записи сотрудников
                                        </span>
                                        .
                                    </p>
                                </div>

                                <div className="mt-6 flex items-center justify-end gap-3">
                                    <button
                                        type="button"
                                        disabled={deleting}
                                        onClick={() => setDeleteTarget(null)}
                                        className="cursor-pointer border border-[#999] bg-white px-5 py-2 text-[0.95rem] font-bold text-[#111] transition-colors hover:bg-[#e5e5e5] disabled:opacity-50"
                                    >
                                        Отмена
                                    </button>

                                    <button
                                        type="button"
                                        disabled={deleting}
                                        onClick={handleConfirmDelete}
                                        className="inline-flex cursor-pointer items-center gap-2 border border-red-900 bg-red-600 px-5 py-2 text-[0.95rem] font-bold text-white transition-colors hover:bg-red-700 active:bg-red-800 disabled:opacity-50"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                        <span>{deleting ? "Удаление..." : "Удалить территорию"}</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
