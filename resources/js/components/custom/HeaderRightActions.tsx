import { Link } from '@inertiajs/react';
import { UploadIcon } from 'lucide-react';
import { VersionsButton } from '@/components/custom/VersionsButton';
import { TerritoryKey } from '@/types';

interface HeaderRightActionsProps {
    isAuthenticated: boolean;
    variant?: 'phones' | 'versions';
    onTerritoryUpload?: (territory: TerritoryKey) => void;
    onDownload?: () => void;
    showDownload?: boolean;
    showVersionsButton?: boolean;
}

const FONT_STYLE = { fontFamily: '"Courier New", Courier, monospace' };
const AUTH_CLIP_STYLE = {
    fontFamily: '"Courier New", Courier, monospace',
    clipPath: 'polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))',
};

export function HeaderRightActions({
    isAuthenticated,
    variant = 'phones',
    onTerritoryUpload,
    onDownload,
    showDownload = false,
    showVersionsButton = true,
}: HeaderRightActionsProps) {
    const isVersions = variant === 'versions';

    const uploadBtnClass = isVersions
        ? 'inline-flex items-center justify-center gap-2 h-9 px-4 text-[1.05rem] leading-none bg-white text-black border border-black cursor-pointer font-bold hover:bg-[#e5e5e5] transition-colors'
        : 'inline-flex items-center justify-center gap-2 h-9 px-4 text-[1.05rem] leading-none bg-black text-[#f5f5f5] border border-black cursor-pointer font-bold hover:bg-[#222] transition-colors';

    const downloadBtnClass = isVersions
        ? 'inline-flex items-center justify-center h-9 px-4 text-[1.05rem] leading-none bg-black text-white border border-black cursor-pointer font-bold hover:bg-[#222] transition-colors mr-3'
        : 'inline-flex items-center justify-center h-9 px-4 text-[1.05rem] leading-none bg-[#e5e5e5] text-black border border-black cursor-pointer font-bold hover:bg-[#d5d5d5] mr-3';

    return (
        <div className="relative z-10 flex items-center gap-2">
            {isAuthenticated && showVersionsButton && <VersionsButton />}

            {isAuthenticated && onTerritoryUpload && (
                <div className="flex items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => onTerritoryUpload('ekb')}
                        className={uploadBtnClass}
                        style={FONT_STYLE}
                    >
                        <span>ЕКБ</span>
                        <UploadIcon className="w-4 h-4 shrink-0" />
                    </button>
                    <button
                        type="button"
                        onClick={() => onTerritoryUpload('krg')}
                        className={uploadBtnClass}
                        style={FONT_STYLE}
                    >
                        <span>КРГ</span>
                        <UploadIcon className="w-4 h-4 shrink-0" />
                    </button>
                </div>
            )}

            {showDownload && onDownload && (
                <button
                    type="button"
                    onClick={onDownload}
                    className={downloadBtnClass}
                    style={FONT_STYLE}
                >
                    Скачать
                </button>
            )}

            {isAuthenticated ? (
                <Link
                    href={route('logout')}
                    method="post"
                    as="button"
                    className="inline-flex items-center justify-center h-9 px-6 text-[1.05rem] leading-none bg-[#333] text-white border border-black cursor-pointer font-bold hover:bg-[#444] transition-colors text-center no-underline"
                    style={AUTH_CLIP_STYLE}
                >
                    Выйти
                </Link>
            ) : (
                <Link
                    href={route('login')}
                    className="inline-flex items-center justify-center h-9 px-6 text-[1.05rem] leading-none bg-black text-[#f5f5f5] cursor-pointer font-bold hover:bg-[#222] transition-colors text-center no-underline"
                    style={AUTH_CLIP_STYLE}
                >
                    Войти
                </Link>
            )}
        </div>
    );
}
