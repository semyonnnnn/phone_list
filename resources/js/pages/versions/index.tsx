import { Head } from "@inertiajs/react";
import { useEffect, useRef, useState } from "react";
import { Upload, Layers } from "lucide-react";
////////////////////////////////////////////
import AppLayout from "@/layouts/app-layout";
import { VersionPageProps } from "@/pages/versions/types";
import { TerritoryKey } from "@/types";
import { HeaderRightActions } from "@/components/custom/HeaderRightActions";
import { PopUp } from "@/components/custom/PopUp";
import { VersionsSection } from "@/pages/versions/partials/VersionsSection";
import { UploadsSection } from "@/pages/versions/partials/UploadsSection";

const MAX_FILE_VERSIONS_PER_TERRITORY = 2;
const MAX_TOTAL_VERSIONS_PER_TERRITORY = 6; // 2 файла + до 2 ручных копий на каждый (2 + 4)

export interface VersionItem {
    id: number;
    territory: TerritoryKey;
    version_number: number;
    file_name: string;
    comment: string | null;
    records_count: number;
    departments_count: number;
    is_active: boolean;
    created_at: string | null;
    last_update: string | null;
    is_manual: boolean;
}

interface VersionsPageProps extends VersionPageProps {
    isDatabaseEmpty: boolean;
    versions: VersionItem[];
}

export default function Index({
    auth,
    isDatabaseEmpty,
    versions,
    flash,
}: VersionsPageProps) {
    const hasAnyVersions = !isDatabaseEmpty && versions.length > 0;

    const [activeSection, setActiveSection] = useState<"versions" | "upload">(
        hasAnyVersions ? "versions" : "upload"
    );

    useEffect(() => {
        if (!hasAnyVersions && activeSection !== "upload") {
            setActiveSection("upload");
        }
    }, [hasAnyVersions, activeSection]);

    const [showSuccess, setShowSuccess] = useState(false);
    const popupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const popupStartedAtRef = useRef<number>(0);
    const popupRemainingRef = useRef(4000);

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

    const handleDownload = () => {
        const form = document.createElement("form");
        form.method = "GET";
        form.action = route("files.download");
        form.style.display = "none";

        const csrfToken = (
            document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement
        )?.content;
        if (csrfToken) {
            const csrfInput = document.createElement("input");
            csrfInput.type = "hidden";
            csrfInput.name = "_token";
            csrfInput.value = csrfToken;
            form.appendChild(csrfInput);
        }

        document.body.appendChild(form);
        form.submit();
        form.remove();
    };

    const ekbTotalCount = versions.filter((v) => v.territory === "ekb").length;
    const krgTotalCount = versions.filter((v) => v.territory === "krg").length;

    const ekbFileCount = versions.filter((v) => v.territory === "ekb" && !v.is_manual).length;
    const krgFileCount = versions.filter((v) => v.territory === "krg" && !v.is_manual).length;

    const leftControls = (
        <div
            className="flex flex-wrap items-center gap-3 text-[#111]"
            style={{ fontFamily: '"Courier New", Courier, monospace' }}
        >
            <div className="inline-flex border border-black bg-[#222]">
                <button
                    type="button"
                    disabled={!hasAnyVersions}
                    onClick={() => setActiveSection("versions")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 text-[0.88rem] font-bold uppercase tracking-wider transition-colors ${activeSection === "versions"
                        ? "bg-[#f3d458] text-[#111]"
                        : hasAnyVersions
                            ? "cursor-pointer bg-[#222] text-white hover:bg-[#333]"
                            : "cursor-not-allowed bg-[#1a1a1a] text-[#666]"
                        }`}
                >
                    <Layers className="h-3.5 w-3.5 shrink-0" />
                    <span>Версии</span>
                </button>

                <button
                    type="button"
                    onClick={() => setActiveSection("upload")}
                    className={`inline-flex cursor-pointer items-center gap-1.5 border-l border-black px-3 py-1 text-[0.88rem] font-bold uppercase tracking-wider transition-colors ${activeSection === "upload"
                        ? "bg-[#f3d458] text-[#111]"
                        : "bg-[#222] text-white hover:bg-[#333]"
                        }`}
                >
                    <Upload className="h-3.5 w-3.5 shrink-0" />
                    <span>Загрузка</span>
                </button>
            </div>

            {hasAnyVersions && (
                <div className="flex items-center gap-1.5 text-[0.88rem] font-bold">
                    <span
                        title={`Файлов: ${ekbFileCount}/${MAX_FILE_VERSIONS_PER_TERRITORY}, всего версий: ${ekbTotalCount}/${MAX_TOTAL_VERSIONS_PER_TERRITORY}`}
                        className="border border-[#888] bg-white px-2 py-0.5 text-[#222]"
                    >
                        {activeSection === "upload"
                            ? `[ЕКБ: ${ekbFileCount} / ${MAX_FILE_VERSIONS_PER_TERRITORY}]`
                            : `[ЕКБ: ${ekbTotalCount} / ${MAX_TOTAL_VERSIONS_PER_TERRITORY}]`}
                    </span>
                    <span
                        title={`Файлов: ${krgFileCount}/${MAX_FILE_VERSIONS_PER_TERRITORY}, всего версий: ${krgTotalCount}/${MAX_TOTAL_VERSIONS_PER_TERRITORY}`}
                        className="border border-[#888] bg-white px-2 py-0.5 text-[#222]"
                    >
                        {activeSection === "upload"
                            ? `[КРГ: ${krgFileCount} / ${MAX_FILE_VERSIONS_PER_TERRITORY}]`
                            : `[КРГ: ${krgTotalCount} / ${MAX_TOTAL_VERSIONS_PER_TERRITORY}]`}
                    </span>
                </div>
            )}
        </div>
    );

    const rightActions = (
        <HeaderRightActions
            isAuthenticated={auth.is_authenticated}
            variant="versions"
            onDownload={handleDownload}
            showDownload={hasAnyVersions}
        />
    );

    return (
        <AppLayout leftControls={leftControls} rightActions={rightActions}>
            <Head title={activeSection === "upload" ? "Загрузка справочника" : "Версии"} />

            <div
                className="grid min-h-[calc(100vh-5rem)] w-full grid-cols-1 items-stretch border-2 border-[#666] bg-black/80 text-[#f0f0f0] shadow-[6px_6px_0px_rgba(255,255,255,0.12)] xl:grid-cols-[44px_minmax(0,1fr)_44px]"
                style={{ fontFamily: '"Courier New", Courier, monospace' }}
            >
                {/* Левая декоративная полоса [\] */}
                <div
                    aria-hidden="true"
                    className="hidden select-none flex-col items-center justify-between overflow-hidden border-r-2 border-[#555] bg-[#141414] py-3 xl:flex"
                    style={{
                        backgroundImage:
                            "repeating-linear-gradient(45deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 2px, transparent 2px, transparent 10px)",
                    }}
                >
                    <span className="text-xs font-bold tracking-widest text-[#777]">\</span>
                    <span className="rotate-180 text-xs font-bold tracking-[0.35em] text-[#666] [writing-mode:vertical-rl]">
                        {activeSection === "upload"
                            ? "ЗАГРУЗКА // НОВЫЙ ФАЙЛ"
                            : "АРХИВ // СНИМКИ БАЗЫ"}
                    </span>
                    <span className="text-xs font-bold tracking-widest text-[#777]">\</span>
                </div>

                {/* Центральный рабочий контейнер */}
                <div className="flex w-full flex-col gap-4 p-3 sm:p-4">
                    {activeSection === "versions" && hasAnyVersions ? (
                        <VersionsSection
                            versions={versions}
                            isAuthenticated={auth.is_authenticated}
                        />
                    ) : (
                        <UploadsSection
                            versions={versions}
                            onUploaded={() => setActiveSection("versions")}
                        />
                    )}
                </div>

                {/* Правая декоративная полоса [//] */}
                <div
                    aria-hidden="true"
                    className="hidden select-none flex-col items-center justify-between overflow-hidden border-l-2 border-[#555] bg-[#141414] py-3 xl:flex"
                    style={{
                        backgroundImage:
                            "repeating-linear-gradient(-45deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 2px, transparent 2px, transparent 10px)",
                    }}
                >
                    <span className="text-xs font-bold tracking-widest text-[#777]">//</span>
                    <span className="text-xs font-bold tracking-[0.35em] text-[#666] [writing-mode:vertical-rl]">
                        ПАНЕЛЬ ВЕРСИЙ // [ЕКБ • КРГ]
                    </span>
                    <span className="text-xs font-bold tracking-widest text-[#777]">//</span>
                </div>
            </div>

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
