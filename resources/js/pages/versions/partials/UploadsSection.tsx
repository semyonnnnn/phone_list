import { useRef, useState } from "react";
import { router, usePage } from "@inertiajs/react";
import { UploadIcon, FileSpreadsheet, AlertTriangle } from "lucide-react";
////////////////////////////////////////////////////////////////
import { VersionItem } from "@/pages/versions/types";

const MAX_FILE_VERSIONS_PER_TERRITORY = 2;

export interface TerritoryItem {
    id: number;
    name: string;
    sort_order: number;
}

interface UploadsSectionProps {
    versions: VersionItem[];
    territories?: TerritoryItem[];
    onUploaded?: () => void;
}

export function UploadsSection({ versions, territories: propTerritories, onUploaded }: UploadsSectionProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [selectedTerritory, setSelectedTerritory] = useState<number | null>(null);
    const [commentsByTerritory, setCommentsByTerritory] = useState<Record<number, string>>({});
    const [uploadingTerritory, setUploadingTerritory] = useState<number | null>(null);
    const [errorByTerritory, setErrorByTerritory] = useState<Record<number, string | undefined>>({});

    const { errors: pageErrors, territories: sharedTerritories = [] } = usePage<{
        errors?: Record<string, string>;
        territories?: TerritoryItem[];
    }>().props;

    const territories = propTerritories ?? sharedTerritories;

    const triggerUploadFor = (territoryId: number) => {
        if (uploadingTerritory !== null) return;

        const fileVersionsCount = versions.filter(
            (v) => v.territory_id === territoryId && !v.is_manual
        ).length;

        if (fileVersionsCount >= MAX_FILE_VERSIONS_PER_TERRITORY) {
            setErrorByTerritory((prev) => ({
                ...prev,
                [territoryId]: `Достигнут лимит загруженных файлов (${MAX_FILE_VERSIONS_PER_TERRITORY}/${MAX_FILE_VERSIONS_PER_TERRITORY}). Удалите старую файловую версию во вкладке «Версии», чтобы загрузить новую.`,
            }));
            return;
        }

        setErrorByTerritory((prev) => ({ ...prev, [territoryId]: undefined }));
        setSelectedTerritory(territoryId);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
            fileInputRef.current.click();
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || selectedTerritory === null) return;

        const targetTerritory = selectedTerritory;
        const customComment = (commentsByTerritory[targetTerritory] ?? "").trim();

        const formData = new FormData();
        formData.append("file", file);
        formData.append("territory", String(targetTerritory));
        if (customComment !== "") {
            formData.append("comment", customComment);
        }

        router.post(route("files.upload"), formData, {
            forceFormData: true,
            onStart: () => {
                setUploadingTerritory(targetTerritory);
                setErrorByTerritory((prev) => ({ ...prev, [targetTerritory]: undefined }));
            },
            onFinish: () => setUploadingTerritory(null),
            onError: (errors) => {
                const msg =
                    errors.file ||
                    errors.territory ||
                    errors.comment ||
                    Object.values(errors)[0] ||
                    "Ошибка при загрузке файла.";
                setErrorByTerritory((prev) => ({
                    ...prev,
                    [targetTerritory]: msg,
                }));
            },
            onSuccess: () => {
                if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                }
                setCommentsByTerritory((prev) => ({
                    ...prev,
                    [targetTerritory]: "",
                }));
                setErrorByTerritory((prev) => ({
                    ...prev,
                    [targetTerritory]: undefined,
                }));
                onUploaded?.();
            },
        });
    };

    return (
        <div className="flex flex-col gap-4">
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".xlsx, .xls"
                className="hidden"
            />

            {/* Заголовок секции загрузки */}
            <div className="border-2 border-[#777] bg-[#e8e8e8] p-4 text-[#111] shadow-[6px_6px_0px_rgba(255,255,255,0.15)]">
                <div className="text-[1.05rem] font-bold uppercase tracking-wide text-black">
                    Загрузка нового файла справочника (.xlsx / .xls)
                </div>
                <p className="mt-1 text-[0.88rem] text-[#444]">
                    Максимум {MAX_FILE_VERSIONS_PER_TERRITORY} файловые версии на территорию. Выберите территорию, при необходимости укажите примечание и загрузите файл.
                </p>
            </div>

            {/* Карточки загрузки по территориям */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {territories.map((territory) => {
                    const label = territory.name;
                    const fileVersions = versions.filter(
                        (v) => v.territory_id === territory.id && !v.is_manual
                    );
                    const activeVersion = versions.find(
                        (v) => v.territory_id === territory.id && v.is_active
                    );
                    const isUploading = uploadingTerritory === territory.id;
                    const isLimitReached = fileVersions.length >= MAX_FILE_VERSIONS_PER_TERRITORY;
                    const cardError =
                        errorByTerritory[territory.id] ||
                        (selectedTerritory === territory.id ? pageErrors?.file : undefined);

                    return (
                        <div
                            key={territory.id}
                            className="flex flex-col justify-between border-2 border-[#777] bg-[#f2f2f2] p-4 text-[#111] shadow-[6px_6px_0px_rgba(255,255,255,0.15)]"
                        >
                            <div>
                                {/* Шапка карточки */}
                                <div className="flex items-center justify-between gap-2 border-b-2 border-black pb-2.5">
                                    <div className="flex items-center gap-2">
                                        <span className="border border-black bg-[#222] px-2.5 py-0.5 text-[0.95rem] font-bold text-white">
                                            {label}
                                        </span>
                                        <span
                                            className={`border px-2 py-0.5 text-[0.85rem] font-bold ${isLimitReached
                                                ? "border-red-800 bg-red-100 text-red-900"
                                                : "border-[#999] bg-white text-[#333]"
                                                }`}
                                        >
                                            Файлов: {fileVersions.length} / {MAX_FILE_VERSIONS_PER_TERRITORY}
                                        </span>
                                    </div>
                                </div>

                                {/* Текущая активная версия */}
                                <div className="mt-3 border border-[#bbb] bg-white p-2.5 text-[0.85rem]">
                                    <div className="text-[0.75rem] font-bold uppercase tracking-wider text-[#666]">
                                        Текущая активная версия:
                                    </div>
                                    {activeVersion ? (
                                        <div className="mt-1 space-y-0.5">
                                            <div className="font-bold text-[#111]">
                                                №{activeVersion.version_number} —{" "}
                                                {activeVersion.comment || "Без примечания"}
                                            </div>
                                            <div className="flex items-center gap-1.5 text-[0.8rem] text-[#555]">
                                                <FileSpreadsheet className="h-3.5 w-3.5 shrink-0" />
                                                <span className="truncate">{activeVersion.file_name}</span>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="mt-1 font-bold text-[#777]">
                                            Нет загруженных версий
                                        </div>
                                    )}
                                </div>

                                {/* Поле примечания / названия перед загрузкой */}
                                <div className="mt-3">
                                    <label
                                        htmlFor={`upload-comment-${territory.id}`}
                                        className="block text-[0.8rem] font-bold uppercase tracking-wider text-[#333]"
                                    >
                                        Примечание / название (необязательно):
                                    </label>
                                    <input
                                        id={`upload-comment-${territory.id}`}
                                        type="text"
                                        value={commentsByTerritory[territory.id] ?? ""}
                                        onChange={(e) =>
                                            setCommentsByTerritory((prev) => ({
                                                ...prev,
                                                [territory.id]: e.target.value,
                                            }))
                                        }
                                        disabled={uploadingTerritory !== null || isLimitReached}
                                        placeholder="Например: Июнь 2026 / Основной штат"
                                        className="mt-1 w-full border border-[#777] bg-white px-2.5 py-1.5 text-[0.9rem] font-bold text-[#111] outline-none focus:border-black disabled:cursor-not-allowed disabled:bg-[#e5e5e5] disabled:opacity-60"
                                    />
                                </div>

                                {/* Встроенное сообщение об ошибке внутри карточки */}
                                {cardError && (
                                    <div
                                        role="alert"
                                        className="mt-3 flex items-start gap-2 border-2 border-red-800 bg-red-100 p-2.5 text-[0.85rem] font-bold text-red-950"
                                    >
                                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                                        <span>{cardError}</span>
                                    </div>
                                )}
                            </div>

                            {/* Кнопка загрузки */}
                            <div className="mt-4 pt-2">
                                <button
                                    type="button"
                                    onClick={() => triggerUploadFor(territory.id)}
                                    disabled={uploadingTerritory !== null}
                                    aria-disabled={isLimitReached}
                                    className={`inline-flex w-full items-center justify-center gap-2 border px-4 py-2 text-[0.92rem] font-bold transition-colors ${isLimitReached
                                        ? "cursor-not-allowed border-[#888] bg-[#dcdcdc] text-[#555] hover:bg-[#d2d2d2]"
                                        : "cursor-pointer border-black bg-[#222] text-white hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
                                        }`}
                                >
                                    <UploadIcon className="h-4 w-4 shrink-0" />
                                    <span>
                                        {isUploading
                                            ? `Загрузка (${label})...`
                                            : isLimitReached
                                                ? `Лимит файлов достигнут (${MAX_FILE_VERSIONS_PER_TERRITORY}/${MAX_FILE_VERSIONS_PER_TERRITORY})`
                                                : `Выбрать файл и загрузить (${label})`}
                                    </span>
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
