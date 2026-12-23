import { useRef, useState } from "react";
import { router } from "@inertiajs/react";
import { UploadIcon, FileSpreadsheet } from "lucide-react";
import { TERRITORIES, TerritoryKey } from "@/types";
import { VersionItem } from "@/pages/versions/index";

interface UploadsSectionProps {
    versions: VersionItem[];
    onUploaded?: () => void;
}

export function UploadsSection({ versions, onUploaded }: UploadsSectionProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [selectedTerritory, setSelectedTerritory] = useState<TerritoryKey | null>(null);
    const [commentsByTerritory, setCommentsByTerritory] = useState<Partial<Record<TerritoryKey, string>>>({});
    const [uploadingTerritory, setUploadingTerritory] = useState<TerritoryKey | null>(null);

    const territoryKeys = Object.keys(TERRITORIES) as TerritoryKey[];

    const triggerUploadFor = (territory: TerritoryKey) => {
        if (uploadingTerritory !== null) return;
        setSelectedTerritory(territory);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
            fileInputRef.current.click();
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !selectedTerritory) return;

        const targetTerritory = selectedTerritory;
        const customComment = (commentsByTerritory[targetTerritory] ?? "").trim();

        const formData = new FormData();
        formData.append("file", file);
        formData.append("territory", targetTerritory);
        if (customComment !== "") {
            formData.append("comment", customComment);
        }

        router.post(route("files.upload"), formData, {
            forceFormData: true,
            onStart: () => setUploadingTerritory(targetTerritory),
            onFinish: () => setUploadingTerritory(null),
            onSuccess: () => {
                if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                }
                setCommentsByTerritory((prev) => ({
                    ...prev,
                    [targetTerritory]: "",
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
                    Выберите территорию, при необходимости укажите название или примечание для будущей версии и загрузите файл. Новая версия автоматически станет активной.
                </p>
            </div>

            {/* Карточки загрузки по территориям */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {territoryKeys.map((territory) => {
                    const label = TERRITORIES[territory] ?? territory.toUpperCase();
                    const territoryVersions = versions.filter((v) => v.territory === territory);
                    const activeVersion = territoryVersions.find((v) => v.is_active);
                    const isUploading = uploadingTerritory === territory;

                    return (
                        <div
                            key={territory}
                            className="flex flex-col justify-between border-2 border-[#777] bg-[#f2f2f2] p-4 text-[#111] shadow-[6px_6px_0px_rgba(255,255,255,0.15)]"
                        >
                            <div>
                                {/* Шапка карточки */}
                                <div className="flex items-center justify-between gap-2 border-b-2 border-black pb-2.5">
                                    <div className="flex items-center gap-2">
                                        <span className="border border-black bg-[#222] px-2.5 py-0.5 text-[0.95rem] font-bold text-white">
                                            {label}
                                        </span>
                                        <span className="text-[0.85rem] font-bold text-[#444]">
                                            Версий: {territoryVersions.length} / 5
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
                                        htmlFor={`upload-comment-${territory}`}
                                        className="block text-[0.8rem] font-bold uppercase tracking-wider text-[#333]"
                                    >
                                        Примечание / название (необязательно):
                                    </label>
                                    <input
                                        id={`upload-comment-${territory}`}
                                        type="text"
                                        value={commentsByTerritory[territory] ?? ""}
                                        onChange={(e) =>
                                            setCommentsByTerritory((prev) => ({
                                                ...prev,
                                                [territory]: e.target.value,
                                            }))
                                        }
                                        disabled={uploadingTerritory !== null}
                                        placeholder="Например: Июнь 2026 / Основной штат"
                                        className="mt-1 w-full border border-[#777] bg-white px-2.5 py-1.5 text-[0.9rem] font-bold text-[#111] outline-none focus:border-black disabled:opacity-50"
                                    />
                                </div>
                            </div>

                            {/* Кнопка загрузки */}
                            <div className="mt-4 pt-2">
                                <button
                                    type="button"
                                    onClick={() => triggerUploadFor(territory)}
                                    disabled={uploadingTerritory !== null}
                                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 border border-black bg-[#222] px-4 py-2 text-[0.92rem] font-bold text-white transition-colors hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <UploadIcon className="h-4 w-4 shrink-0" />
                                    <span>
                                        {isUploading
                                            ? `Загрузка (${label})...`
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
