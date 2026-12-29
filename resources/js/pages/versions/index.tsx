import { Head, usePage } from "@inertiajs/react";
import { useEffect, useRef, useState } from "react";
import { Upload, Layers, MapPin } from "lucide-react";
////////////////////////////////////////////
import AppLayout from "@/layouts/app-layout";
import { TerritoryItem } from "@/types";
import { VersionPageProps, VersionItem } from "@/pages/versions/types";
import { PopUp } from "@/components/custom/PopUp";
import { VersionsSection } from "@/pages/versions/partials/VersionsSection";
import { UploadsSection } from "@/pages/versions/partials/UploadsSection";
import { TerritoriesSection } from "@/pages/versions/partials/TerritoriesSection";

const MAX_FILE_VERSIONS_PER_TERRITORY = 2;
const MAX_TOTAL_VERSIONS_PER_TERRITORY = 6; // 2 файла + до 2 ручных копий на каждый (2 + 4)
const MAX_TERRITORIES = 5;
const VERSIONS_TAB_STORAGE_KEY = "versions_active_tab";

type VersionsTab = "versions" | "upload" | "territory";

const getInitialTab = (
    hasAnyTerritories: boolean,
    hasAnyVersions: boolean
): VersionsTab => {
    if (!hasAnyTerritories) return "territory";

    if (typeof window !== "undefined") {
        const saved = sessionStorage.getItem(VERSIONS_TAB_STORAGE_KEY) as VersionsTab | null;
        if (saved === "territory" || saved === "upload") {
            return saved;
        }
        if (saved === "versions" && hasAnyVersions) {
            return "versions";
        }
    }

    return hasAnyVersions ? "versions" : "upload";
};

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
    const { territories = [] } = usePage<{
        territories?: TerritoryItem[];
    }>().props;

    console.log(territories)

    const hasAnyVersions = !isDatabaseEmpty && versions.length > 0;
    const hasAnyTerritories = territories.length > 0;

    const [activeSection, setActiveSection] = useState<VersionsTab>(() =>
        getInitialTab(hasAnyTerritories, hasAnyVersions)
    );

    const selectSection = (tab: VersionsTab) => {
        setActiveSection(tab);
        if (typeof window !== "undefined") {
            sessionStorage.setItem(VERSIONS_TAB_STORAGE_KEY, tab);
        }
    };

    useEffect(() => {
        if (!hasAnyTerritories && activeSection !== "territory") {
            selectSection("territory");
            return;
        }
        if (hasAnyTerritories && !hasAnyVersions && activeSection === "versions") {
            selectSection("upload");
        }
    }, [hasAnyTerritories, hasAnyVersions, activeSection]);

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

    const territoryStats = territories.map((territory) => ({
        id: territory.id,
        name: territory.name,
        code_name: territory.code_name,
        totalCount: versions.filter((v) => v.territory_id === territory.id).length,
        fileCount: versions.filter((v) => v.territory_id === territory.id && !v.is_manual).length,
    }));

    const bannerTerritoriesLabel =
        territories.length > 0
            ? `[${territories.map((t) => t.name).join(" • ")}]`
            : "[СПРАВОЧНИК]";

    const pageTitle =
        activeSection === "territory"
            ? "Территории"
            : activeSection === "upload"
                ? "Загрузка"
                : "Версии";

    const leftStripLabel =
        activeSection === "territory"
            ? "ТЕРРИТОРИИ // СПРАВОЧНИК"
            : activeSection === "upload"
                ? "ЗАГРУЗКА // НОВЫЙ ФАЙЛ"
                : "АРХИВ // СНИМКИ БАЗЫ";

    return (
        <AppLayout actionVariant="versions">
            <Head title={pageTitle} />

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
                        {leftStripLabel}
                    </span>
                    <span className="text-xs font-bold tracking-widest text-[#777]">\</span>
                </div>

                {/* Центральный рабочий контейнер */}
                <div className="flex w-full flex-col gap-4 p-3 sm:p-4">
                    {/* Панель вкладок и счётчиков внутри рабочего контейнера */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#444] bg-[#141414] px-3 py-2">
                        <div className="inline-flex border border-[#555] bg-[#222]">
                            <button
                                type="button"
                                disabled={!hasAnyVersions}
                                onClick={() => selectSection("versions")}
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
                                disabled={!hasAnyTerritories}
                                onClick={() => selectSection("upload")}
                                className={`inline-flex items-center gap-1.5 border-l border-[#555] px-3 py-1 text-[0.88rem] font-bold uppercase tracking-wider transition-colors ${activeSection === "upload"
                                    ? "bg-[#f3d458] text-[#111]"
                                    : hasAnyTerritories
                                        ? "cursor-pointer bg-[#222] text-white hover:bg-[#333]"
                                        : "cursor-not-allowed bg-[#1a1a1a] text-[#666]"
                                    }`}
                            >
                                <Upload className="h-3.5 w-3.5 shrink-0" />
                                <span>Загрузка</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => selectSection("territory")}
                                className={`inline-flex cursor-pointer items-center gap-1.5 border-l border-[#555] px-3 py-1 text-[0.88rem] font-bold uppercase tracking-wider transition-colors ${activeSection === "territory"
                                    ? "bg-[#f3d458] text-[#111]"
                                    : "bg-[#222] text-white hover:bg-[#333]"
                                    }`}
                            >
                                <MapPin className="h-3.5 w-3.5 shrink-0" />
                                <span>Территории</span>
                            </button>
                        </div>

                        {activeSection === "territory" ? (
                            <div className="flex flex-wrap items-center gap-1.5 text-[0.88rem] font-bold">
                                <span className="border border-[#666] bg-[#1e1e1e] px-2 py-0.5 text-[#f3d458]">
                                    [ТЕРРИТОРИЙ: {territories.length} / {MAX_TERRITORIES}]
                                </span>
                            </div>
                        ) : (
                            hasAnyVersions && territoryStats.length > 0 && (
                                <div className="flex flex-wrap items-center gap-1.5 text-[0.88rem] font-bold">
                                    {territoryStats.map((stat) => (
                                        <span
                                            key={stat.id}
                                            title={`Файлов: ${stat.fileCount}/${MAX_FILE_VERSIONS_PER_TERRITORY}, всего версий: ${stat.totalCount}/${MAX_TOTAL_VERSIONS_PER_TERRITORY}`}
                                            className="border border-[#666] bg-[#1e1e1e] px-2 py-0.5 text-[#e5e5e5]"
                                        >
                                            {activeSection === "upload"
                                                ? `[${stat.code_name}: ${stat.fileCount} / ${MAX_FILE_VERSIONS_PER_TERRITORY}]`
                                                : `[${stat.code_name}: ${stat.totalCount} / ${MAX_TOTAL_VERSIONS_PER_TERRITORY}]`}
                                        </span>
                                    ))}
                                </div>
                            )
                        )}
                    </div>

                    {activeSection === "territory" ? (
                        <TerritoriesSection
                            territories={territories}
                            versions={versions}
                        />
                    ) : activeSection === "versions" && hasAnyVersions ? (
                        <VersionsSection
                            versions={versions}
                            isAuthenticated={auth.is_authenticated}
                        />
                    ) : (
                        <UploadsSection
                            territories={territories}
                            versions={versions}
                            onUploaded={() => selectSection("versions")}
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
                        ПАНЕЛЬ ВЕРСИЙ // {bannerTerritoriesLabel}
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
