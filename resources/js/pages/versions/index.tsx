import { Link, useForm, router } from "@inertiajs/react";
import { useRef, useState } from "react";
////////////////////////////////////////////
import AppLayout from "@/layouts/app-layout";
import { VersionPageProps } from "@/pages/versions/types";
import { UploadIcon, RotateCcw, Download, Trash2, CheckCircle2, FileSpreadsheet } from "lucide-react";
import {
    IconX,
    IconTrash,
    IconFlame,
    IconPencil,
} from "@tabler/icons-react";
import { Form, TerritoryKey, DEFAULT_TERRITORY, TERRITORIES } from "@/types";
import { HeaderRightActions } from "@/components/custom/HeaderRightActions";
import { ChangesModal } from "@/components/custom/ChangesModal";

interface VersionsPageProps extends VersionPageProps {
    isDatabaseEmpty: boolean;
}

export interface VersionMockItem {
    id: number;
    versionNumber: number;
    territory: TerritoryKey;
    territoryLabel: string;
    fileName: string;
    uploadedAt: string;
    recordsCount: number;
    departmentsCount: number;
    isCurrent: boolean;
    note: string;
}

const MOCK_VERSIONS: VersionMockItem[] = [
    // ЕКБ — 5 версий
    {
        id: 105,
        versionNumber: 5,
        territory: "ekb",
        territoryLabel: "ЕКБ",
        fileName: "spravochnik_ekb_15_12_2026.xlsx",
        uploadedAt: "15.12.2026 14:20",
        recordsCount: 214,
        departmentsCount: 14,
        isCurrent: true,
        note: "Актуальная выгрузка (добавлен административный отдел)",
    },
    {
        id: 104,
        versionNumber: 4,
        territory: "ekb",
        territoryLabel: "ЕКБ",
        fileName: "spravochnik_ekb_08_12_2026.xlsx",
        uploadedAt: "08.12.2026 10:15",
        recordsCount: 210,
        departmentsCount: 14,
        isCurrent: false,
        note: "Обновление внутренних номеров бухгалтерии",
    },
    {
        id: 103,
        versionNumber: 3,
        territory: "ekb",
        territoryLabel: "ЕКБ",
        fileName: "spravochnik_ekb_01_12_2026.xlsx",
        uploadedAt: "01.12.2026 16:48",
        recordsCount: 208,
        departmentsCount: 14,
        isCurrent: false,
        note: "Корректировка кабинетов руководства",
    },
    {
        id: 102,
        versionNumber: 2,
        territory: "ekb",
        territoryLabel: "ЕКБ",
        fileName: "spravochnik_ekb_15_11_2026.xlsx",
        uploadedAt: "15.11.2026 12:30",
        recordsCount: 202,
        departmentsCount: 13,
        isCurrent: false,
        note: "Добавлены новые сотрудники отдела снабжения",
    },
    {
        id: 101,
        versionNumber: 1,
        territory: "ekb",
        territoryLabel: "ЕКБ",
        fileName: "spravochnik_ekb_01_11_2026.xlsx",
        uploadedAt: "01.11.2026 10:00",
        recordsCount: 198,
        departmentsCount: 13,
        isCurrent: false,
        note: "Первичная загрузка справочника ЕКБ",
    },

    // КРГ — 5 версий
    {
        id: 205,
        versionNumber: 5,
        territory: "krg",
        territoryLabel: "КРГ",
        fileName: "spravochnik_krg_14_12_2026.xlsx",
        uploadedAt: "14.12.2026 17:10",
        recordsCount: 192,
        departmentsCount: 12,
        isCurrent: true,
        note: "Актуальная выгрузка (обновлен график дежурных)",
    },
    {
        id: 204,
        versionNumber: 4,
        territory: "krg",
        territoryLabel: "КРГ",
        fileName: "spravochnik_krg_10_12_2026.xlsx",
        uploadedAt: "10.12.2026 11:05",
        recordsCount: 189,
        departmentsCount: 12,
        isCurrent: false,
        note: "Обновление внутренних добавочных номеров",
    },
    {
        id: 203,
        versionNumber: 3,
        territory: "krg",
        territoryLabel: "КРГ",
        fileName: "spravochnik_krg_02_12_2026.xlsx",
        uploadedAt: "02.12.2026 15:40",
        recordsCount: 187,
        departmentsCount: 12,
        isCurrent: false,
        note: "Изменение номеров диспетчерской службы",
    },
    {
        id: 202,
        versionNumber: 2,
        territory: "krg",
        territoryLabel: "КРГ",
        fileName: "spravochnik_krg_18_11_2026.xls",
        uploadedAt: "18.11.2026 09:30",
        recordsCount: 185,
        departmentsCount: 12,
        isCurrent: false,
        note: "Плановая сверка контактов",
    },
    {
        id: 201,
        versionNumber: 1,
        territory: "krg",
        territoryLabel: "КРГ",
        fileName: "spravochnik_krg_01_11_2026.xlsx",
        uploadedAt: "01.11.2026 10:15",
        recordsCount: 180,
        departmentsCount: 11,
        isCurrent: false,
        note: "Первичная загрузка справочника КРГ",
    },
];

function VersionDeleteConfirmModal({
    target,
    onClose,
    onConfirm,
}: {
    target: VersionMockItem | null;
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
        setTimeout(() => {
            onConfirm(target.id);
            setProcessing(false);
            onClose();
        }, 150);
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
                {/* Декоративные уголки */}
                <div className="pointer-events-none absolute -top-2.5 -right-2.5 z-20 h-[30px] w-[30px] border-4 border-b-0 border-l-0 border-white" />
                <div className="pointer-events-none absolute -bottom-2.5 -left-2.5 z-20 h-[30px] w-[30px] border-4 border-t-0 border-r-0 border-red-500 shadow-[-6px_6px_0px_rgba(0,0,0,0.4)]" />

                {/* Основное окно */}
                <div
                    className="relative overflow-hidden border border-white bg-[#f5f5f5] text-[#111] shadow-[8px_8px_0px_rgba(0,0,0,0.6)]"
                    style={{ borderRadius: 0 }}
                >
                    {/* Шапка с шахматным паттерном */}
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
                                    Версия № {target.versionNumber}
                                </div>
                            </div>

                            <div className="inline-flex self-stretch items-center justify-center border border-l-0 border-[#667] bg-[#222]/50 backdrop-blur-[1.8px] px-3 text-base font-bold text-[#ddd] select-none">
                                {TERRITORIES[target.territory] ?? target.territoryLabel}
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

                    {/* Тело модального окна */}
                    <div className="p-6">
                        <div className="border-2 border-black bg-white p-4 shadow-[4px_4px_0px_rgba(50,50,50,0.5)]">
                            <div className="flex items-center gap-2 border-b border-black pb-2 text-[0.85rem] font-black tracking-widest uppercase">
                                <IconFlame
                                    size={20}
                                    stroke={2.5}
                                    className="shrink-0 text-red-600"
                                    aria-hidden="true"
                                />
                                <span className="text-red-600">
                                    Критическое действие:
                                </span>
                                <span>
                                    {target.isCurrent
                                        ? "удаление активной версии"
                                        : "удаление снимка версии"}
                                </span>
                            </div>
                            <div className="mt-3 space-y-1.5">
                                <p className="text-[1.05rem] leading-snug font-bold text-[#111]">
                                    Вы уверены, что хотите безвозвратно удалить{" "}
                                    {target.isCurrent ? "активную" : "архивную"} версию №{" "}
                                    {target.versionNumber} ({target.territoryLabel})?
                                </p>
                            </div>
                        </div>

                        {/* Детали удаляемой версии */}
                        <div className="mt-4 border-2 border-black bg-white p-3.5 text-[0.95rem] text-[#111]">
                            <div className="mb-2 border-b border-[#ddd] pb-1 text-[0.8rem] font-bold tracking-wider text-[#667] uppercase">
                                Удаляемый снимок базы
                            </div>

                            <div className="space-y-1.5">
                                {target.note && (
                                    <div className="text-[1rem] font-bold text-[#111]">
                                        {target.note}
                                    </div>
                                )}
                                <div className="flex items-center gap-2 text-[0.85rem] text-[#555]">
                                    <FileSpreadsheet className="h-4 w-4 shrink-0 text-[#666]" />
                                    <span className="break-all">{target.fileName}</span>
                                </div>
                                <div className="text-[0.85rem] text-[#444]">
                                    Загружен: <strong className="text-black">{target.uploadedAt}</strong>
                                </div>
                                <div className="flex items-center gap-2 pt-1">
                                    <span className="border border-black bg-white px-2.5 py-0.5 text-[0.85rem] font-bold text-black">
                                        {target.recordsCount} чел.
                                    </span>
                                    <span className="border border-[#777] bg-[#e2e2e2] px-2.5 py-0.5 text-[0.85rem] font-bold text-[#333]">
                                        {target.departmentsCount} отд.
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Кнопки */}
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
                                <IconTrash
                                    size={16}
                                    stroke={2}
                                    aria-hidden="true"
                                />
                                {processing ? "Удаление..." : "Удалить версию"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function SharedColGroup() {
    return (
        <colgroup>
            <col className="w-[62px]" />
            <col className="w-[74px]" />
            <col />
            <col className="w-[140px]" />
            <col className="w-[130px]" />
            <col className="w-[125px]" />
            <col className="w-[235px]" />
        </colgroup>
    );
}

function VersionRow({
    item,
    isGroupBoundary,
    onNoteChange,
    onRestore,
    onDelete,
}: {
    item: VersionMockItem;
    isGroupBoundary?: boolean;
    onNoteChange: (id: number, note: string) => void;
    onRestore: (item: VersionMockItem) => void;
    onDelete: (item: VersionMockItem) => void;
}) {
    const isKrg = item.territory === "krg";

    return (
        <tr
            className={`last:border-b-0 transition-colors ${isGroupBoundary
                ? "border-b-2 border-[#777]"
                : "border-b border-[#bbb]"
                } ${item.isCurrent
                    ? "bg-[#fcf8e3]"
                    : "bg-[#f2f2f2] hover:bg-white"
                }`}
        >
            {/* Номер версии */}
            <td className="py-2 px-2 border-r border-[#ccc] text-center">
                <span className="inline-block border border-black bg-white px-2 py-0.5 text-[1.1rem] font-bold text-black">
                    {item.versionNumber}
                </span>
            </td>

            {/* Территория */}
            <td className="py-2 px-2 border-r border-[#ccc] text-center">
                <span
                    className={`inline-block w-full py-0.5 text-[0.9rem] font-bold tracking-wider border ${isKrg
                        ? "bg-[#5a5482] text-white border-[#3c3859]"
                        : "bg-[#4a4a4a] text-white border-[#2e2e2e]"
                        }`}
                >
                    {item.territoryLabel}
                </span>
            </td>

            {/* Редактируемое примечание + имя файла */}
            <td className="py-2 px-2.5 border-r border-[#ccc]">
                <div className="relative flex items-center border-b border-[#777] focus-within:border-black transition-colors">
                    <input
                        type="text"
                        value={item.note}
                        onChange={(e) => onNoteChange(item.id, e.target.value)}
                        placeholder="Добавить примечание..."
                        aria-label={`Примечание для версии ${item.versionNumber}`}
                        className="w-full pr-7 pl-1 py-0.5 text-[0.98rem] font-bold text-[#111] bg-transparent focus:bg-white/80 focus:outline-none"
                    />
                    <IconPencil
                        size={15}
                        stroke={2}
                        aria-hidden="true"
                        className="pointer-events-none absolute right-1.5 shrink-0 text-[#444]"
                    />
                </div>
                <div className="flex items-center gap-1.5 text-[0.8rem] text-[#555] mt-1 px-1">
                    <FileSpreadsheet className="w-3.5 h-3.5 shrink-0 text-[#666]" />
                    <span className="truncate">{item.fileName}</span>
                </div>
            </td>

            {/* Дата */}
            <td className="py-2 px-2.5 border-r border-[#ccc] text-[0.92rem] font-bold text-[#222]">
                <div>{item.uploadedAt.split(" ")[0]}</div>
                <div className="text-[#555] text-[0.82rem]">{item.uploadedAt.split(" ")[1]}</div>
            </td>

            {/* Счетчики сотрудников и отделов */}
            <td className="py-2 px-2 border-r border-[#ccc] text-center">
                <div className="inline-flex flex-col gap-1 items-center w-full max-w-[110px]">
                    <span className="inline-block w-full border border-black bg-white px-2 py-0.5 text-[0.9rem] font-bold text-black">
                        {item.recordsCount} чел.
                    </span>
                    <span className="inline-block w-full border border-[#999] bg-[#e0e0e0] px-2 py-0.5 text-[0.85rem] font-bold text-[#444]">
                        {item.departmentsCount} отд.
                    </span>
                </div>
            </td>

            {/* Статус */}
            <td className="py-2 px-2 border-r border-[#ccc] text-center">
                {item.isCurrent ? (
                    <span className="inline-flex items-center justify-center gap-1 w-full px-1.5 py-1 text-[0.88rem] font-bold bg-[#f3d458] text-[#1a1a1a] border border-[#9e8624]">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        АКТИВНА
                    </span>
                ) : (
                    <span className="inline-block w-full px-1.5 py-1 text-[0.88rem] font-bold bg-[#dcdcdc] text-[#555] border border-[#aaa]">
                        АРХИВ
                    </span>
                )}
            </td>

            {/* Действия */}
            <td className="py-2 px-2.5 text-right whitespace-nowrap">
                <div className="inline-flex items-center justify-end gap-1.5">
                    {item.isCurrent && (
                        <span className="mr-1 text-[0.82rem] font-bold text-[#666] select-none">
                            [в работе]
                        </span>
                    )}

                    <button
                        type="button"
                        title="Скачать файл"
                        onClick={() => alert(`Скачивание ${item.fileName}`)}
                        className="inline-flex items-center justify-center h-8 w-8 shrink-0 text-[0.9rem] font-bold bg-white text-black border border-black cursor-pointer hover:bg-[#222] hover:text-white transition-colors"
                    >
                        <Download className="w-4 h-4" />
                    </button>

                    {!item.isCurrent && (
                        <button
                            type="button"
                            onClick={() => onRestore(item)}
                            className="inline-flex items-center gap-1 h-8 px-2.5 shrink-0 text-[0.9rem] font-bold bg-[#222] text-white border border-black cursor-pointer hover:bg-white hover:text-black transition-colors"
                        >
                            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                            <span>Восстановить</span>
                        </button>
                    )}

                    <button
                        type="button"
                        title="Удалить версию"
                        onClick={() => onDelete(item)}
                        className="inline-flex items-center justify-center h-8 w-8 shrink-0 text-[0.9rem] font-bold bg-white text-black border border-black cursor-pointer hover:bg-red-600 hover:text-white hover:border-red-900 transition-colors"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
            </td>
        </tr>
    );
}

export default function Index({ auth, isDatabaseEmpty }: VersionsPageProps) {
    const { data, setData, put, processing } = useForm<Form>({
        territory: DEFAULT_TERRITORY,
    });

    const [versions, setVersions] = useState<VersionMockItem[]>(MOCK_VERSIONS);
    const [deleteTarget, setDeleteTarget] = useState<VersionMockItem | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const handleTerritoryUpload = (territory: TerritoryKey) => {
        fileInputRef.current?.click();
        setData("territory", territory);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append("file", file);
        formData.append("territory", data.territory);

        router.post(route("files.upload"), formData, {
            forceFormData: true,
            onSuccess: () => {
                if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                }
            },
        });
    };

    const handleNoteChange = (id: number, newNote: string) => {
        setVersions((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, note: newNote } : item
            )
        );
    };

    const handleRestoreMock = (target: VersionMockItem) => {
        setVersions((prev) =>
            prev.map((item) =>
                item.territory === target.territory
                    ? { ...item, isCurrent: item.id === target.id }
                    : item
            )
        );
    };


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

    const handleConfirmDelete = (id: number) => {
        setVersions((prev) => prev.filter((item) => item.id !== id));
    };

    const activeVersions = versions.filter((v) => v.isCurrent);
    const archiveVersions = versions.filter((v) => !v.isCurrent);

    const ekbCount = versions.filter((v) => v.territory === "ekb").length;
    const krgCount = versions.filter((v) => v.territory === "krg").length;

    const leftControls = (
        <div
            className="flex flex-wrap items-center gap-3 text-[#111]"
            style={{ fontFamily: '"Courier New", Courier, monospace' }}
        >
            <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-[#222] text-white font-bold text-[0.85rem] uppercase tracking-wider border border-black">
                    АРХИВ
                </span>
                <span className="text-[1.05rem] font-bold uppercase tracking-wide text-[#111]">
                    История версий справочника
                </span>
            </div>

            <div className="flex items-center gap-1.5 text-[0.88rem] font-bold">
                <span className="border border-[#888] bg-white px-2 py-0.5 text-[#222]">
                    [ЕКБ: {ekbCount} / 5]
                </span>
                <span className="border border-[#888] bg-white px-2 py-0.5 text-[#222]">
                    [КРГ: {krgCount} / 5]
                </span>
            </div>
        </div>
    );

    const rightActions = (
        <HeaderRightActions
            isAuthenticated={auth.is_authenticated}
            variant="versions"
            onTerritoryUpload={handleTerritoryUpload}
            onDownload={handleDownload}
            showDownload={!isDatabaseEmpty}
        />
    );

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


    return (
        <AppLayout leftControls={leftControls} rightActions={rightActions}>
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".xlsx, .xls"
                className="hidden"
            />

            <VersionDeleteConfirmModal
                target={deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={handleConfirmDelete}
            />

            {isDatabaseEmpty ? (
                <div className="border-2 h-[85vh] border-[#888] p-8 text-center bg-black/90 shadow-[6px_6px_0px_rgba(255,255,255,0.15)] text-[#f0f0f0] flex gap-10 flex-col items-center justify-center">
                    <div>
                        <div className="text-[1.25rem] font-bold tracking-wider uppercase mb-2 text-[#ffcc00]">
                            [!] Справочник пуст!
                        </div>
                        <div className="text-[1.1rem] text-[#aaa]">
                            Загрузите файл через панель администратора!
                        </div>
                        <div className="flex justify-center pt-8 items-center gap-10">
                            <button
                                type="button"
                                onClick={() => handleTerritoryUpload("ekb")}
                                className="inline-flex items-center justify-center gap-2 h-9 px-4 text-[1.05rem] leading-none text-black bg-white border border-white cursor-pointer font-bold transition-colors hover:bg-[#1a1a1a] hover:text-white"
                                style={{ fontFamily: '"Courier New", Courier, monospace' }}
                            >
                                <span>ЕКБ</span>
                                <UploadIcon className="w-4 h-4 shrink-0" />
                            </button>
                            <button
                                type="button"
                                onClick={() => handleTerritoryUpload("krg")}
                                className="inline-flex items-center justify-center gap-2 h-9 px-4 text-[1.05rem] leading-none text-black bg-white border border-white cursor-pointer font-bold transition-colors hover:bg-[#1a1a1a] hover:text-white"
                                style={{ fontFamily: '"Courier New", Courier, monospace' }}
                            >
                                <span>КРГ</span>
                                <UploadIcon className="w-4 h-4 shrink-0" />
                            </button>
                        </div>
                    </div>
                    {!auth.is_authenticated && (
                        <Link
                            href={route("login")}
                            className="inline-flex items-center justify-center h-9 px-6 text-[1.05rem] leading-none bg-white text-black cursor-pointer font-bold hover:bg-[#bbb] transition-colors text-center no-underline"
                            style={{
                                fontFamily: '"Courier New", Courier, monospace',
                                clipPath:
                                    "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))",
                            }}
                        >
                            Войти
                        </Link>
                    )}
                </div>
            ) : (
                /* Внешний контейнер на всю оставшуюся ширину: [\][main content here][//] */
                <div
                    className="w-full min-h-[calc(100vh-5rem)] border-2 border-[#666] bg-black/80 shadow-[6px_6px_0px_rgba(255,255,255,0.12)] grid grid-cols-1 xl:grid-cols-[44px_minmax(0,1fr)_44px] items-stretch text-[#f0f0f0]"
                    style={{ fontFamily: '"Courier New", Courier, monospace' }}
                >
                    {/* Левая декоративная полоса [\] */}
                    <div
                        aria-hidden="true"
                        className="hidden xl:flex flex-col items-center justify-between border-r-2 border-[#555] bg-[#141414] py-3 select-none overflow-hidden"
                        style={{
                            backgroundImage:
                                "repeating-linear-gradient(45deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 2px, transparent 2px, transparent 10px)",
                        }}
                    >
                        <span className="text-xs font-bold text-[#777] tracking-widest">\\</span>
                        <span className="text-xs font-bold text-[#666] [writing-mode:vertical-rl] rotate-180 tracking-[0.35em]">
                            АРХИВ // СНИМКИ БАЗЫ
                        </span>
                        <span className="text-xs font-bold text-[#777] tracking-widest">\\</span>
                    </div>

                    {/* Центральный рабочий контейнер [main content here] */}
                    <div className="w-full p-3 sm:p-4 flex flex-col gap-4">
                        {/* Блок 1: Активные версии (ЕКБ и КРГ) с декоративными уголками */}
                        {activeVersions.length > 0 && (
                            <div className="relative">
                                <div className="pointer-events-none absolute -top-1.5 -right-1.5 z-10 h-4 w-4 border-2 border-b-0 border-l-0 border-white" />
                                <div className="pointer-events-none absolute -bottom-1.5 -left-1.5 z-10 h-4 w-4 border-2 border-t-0 border-r-0 border-[#f3d458]" />

                                <div className="border-2 border-[#777] bg-[#e8e8e8] text-black shadow-[6px_6px_0px_rgba(255,255,255,0.15)] overflow-hidden">
                                    <div className="overflow-x-auto">
                                        <table className="w-full table-fixed border-collapse text-left">
                                            <SharedColGroup />
                                            <tbody>
                                                {activeVersions.map((item) => (
                                                    <VersionRow
                                                        key={item.id}
                                                        item={item}
                                                        onNoteChange={handleNoteChange}
                                                        onRestore={handleRestoreMock}
                                                        onDelete={setDeleteTarget}
                                                    />
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Тонкий шахматный разделитель между активными и архивными версиями */}
                        {activeVersions.length > 0 && archiveVersions.length > 0 && (
                            <div
                                aria-hidden="true"
                                className="h-2 w-full border border-[#555]"
                                style={{
                                    background:
                                        "conic-gradient(#111 90deg, #555 90deg 180deg, #111 180deg 270deg, #555 270deg)",
                                    backgroundSize: "0.5rem 0.5rem",
                                }}
                            />
                        )}

                        {/* Блок 2: Все остальные (архивные) версии */}
                        {archiveVersions.length > 0 && (
                            <div className="border-2 border-[#777] bg-[#e8e8e8] text-black shadow-[6px_6px_0px_rgba(255,255,255,0.15)] overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full table-fixed border-collapse text-left">
                                        <SharedColGroup />
                                        <tbody>
                                            {archiveVersions.map((item, idx) => {
                                                const nextItem = archiveVersions[idx + 1];
                                                const isGroupBoundary =
                                                    nextItem !== undefined &&
                                                    nextItem.territory !== item.territory;

                                                return (
                                                    <VersionRow
                                                        key={item.id}
                                                        item={item}
                                                        isGroupBoundary={isGroupBoundary}
                                                        onNoteChange={handleNoteChange}
                                                        onRestore={handleRestoreMock}
                                                        onDelete={setDeleteTarget}
                                                    />
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Правая декоративная полоса [//] */}
                    <div
                        aria-hidden="true"
                        className="hidden xl:flex flex-col items-center justify-between border-l-2 border-[#555] bg-[#141414] py-3 select-none overflow-hidden"
                        style={{
                            backgroundImage:
                                "repeating-linear-gradient(-45deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 2px, transparent 2px, transparent 10px)",
                        }}
                    >
                        <span className="text-xs font-bold text-[#777] tracking-widest">//</span>
                        <span className="text-xs font-bold text-[#666] [writing-mode:vertical-rl] tracking-[0.35em]">
                            РЕЗЕРВНЫЕ КОПИИ // [ЕКБ • КРГ]
                        </span>
                        <span className="text-xs font-bold text-[#777] tracking-widest">//</span>
                    </div>
                </div>
            )}
            {/* {hasChanges && auth.is_authenticated && <ChangesModal handleCancel={handleCancel} handleSave={handleSave} processing={processing} />} */}
        </AppLayout>
    );
}
