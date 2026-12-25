import { Link, usePage } from '@inertiajs/react';
import { ReactNode } from 'react';
/////////////////////////////////////
import { PAGE_STYLE } from '@/pages/phones/types';
import { VersionItem } from '@/pages/versions/types';
import { HomeButton } from '@/components/custom/HomeButton';
import { VersionsButton } from '@/components/custom/VersionsButton';
import { TrashButton } from '@/components/custom/TrashButton';
import { HeaderNavButton } from '@/components/custom/HeaderNavButton';

interface AppLayoutProps {
    children: ReactNode;
    leftControls?: ReactNode;
    actionVariant?: 'phones' | 'versions';
    onDownload?: () => void;
    showDownload?: boolean;
}

const FONT_STYLE = { fontFamily: '"Courier New", Courier, monospace' };
const AUTH_CLIP_STYLE = {
    fontFamily: '"Courier New", Courier, monospace',
    clipPath: 'polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))',
};

export default function AppLayout({
    children,
    leftControls,
    actionVariant = 'phones',
    onDownload,
    showDownload,
}: AppLayoutProps) {
    const { auth, isDatabaseEmpty = true, versions = [] } = usePage<{
        auth: { is_authenticated: boolean };
        isDatabaseEmpty: boolean;
        versions: VersionItem[];
    }>().props;

    const isVersions = actionVariant === 'versions';
    const hasAnyVersions = !isDatabaseEmpty && versions.length > 0;
    const canDownload = showDownload ?? hasAnyVersions;

    const downloadButtonClass = isVersions
        ? 'inline-flex items-center justify-center h-9 px-4 text-[1.05rem] leading-none bg-black text-white border border-black cursor-pointer font-bold hover:bg-[#222] transition-colors mr-3'
        : 'inline-flex items-center justify-center h-9 px-4 text-[1.05rem] leading-none bg-[#e5e5e5] text-black border border-black cursor-pointer font-bold hover:bg-[#d5d5d5] mr-3';

    const defaultDownload = () => {
        const form = document.createElement('form');
        form.method = 'GET';
        form.action = route('files.download');
        form.style.display = 'none';
        document.body.appendChild(form);
        form.submit();
        form.remove();
    };

    return (
        <div
            className="min-h-screen text-[#111] p-4 min-w-300 text-[1.15rem] bg-[#000000]"
            style={PAGE_STYLE}
        >
            <div
                className="px-5 py-1 flex justify-between items-center mb-4 shadow-[0px_0px_10px_rgba(200,200,200,0.9)] relative z-40 rounded-md"
                style={{
                    background: 'conic-gradient(#000 90deg, #667 90deg 180deg, #000 180deg 270deg, #667 270deg)',
                    backgroundSize: '0.5rem 0.5rem',
                }}
            >
                <div
                    className="absolute inset-y-0 left-0 w-[45%] z-0 pointer-events-none"
                    style={{
                        background: 'linear-gradient(to right, #f5f5f5 0%, rgba(245, 245, 245, 0.8) 70%, transparent 100%)',
                    }}
                />

                <div className="relative z-10 flex items-center gap-5">
                    <div className="flex items-center">
                        {auth?.is_authenticated && <HeaderNavButton to="home" />}
                        {auth?.is_authenticated && hasAnyVersions && <HeaderNavButton to="trash" />}
                        {auth?.is_authenticated && <HeaderNavButton to="versions" />}
                    </div>

                    {/* <div>
                        {auth?.is_authenticated && <HomeButton />}
                        {auth?.is_authenticated && hasAnyVersions && <TrashButton />}
                        {auth?.is_authenticated && <VersionsButton />}
                    </div> */}
                    {leftControls}
                </div>

                <div className="relative z-10 flex items-center gap-2">

                    {canDownload && (
                        <button
                            type="button"
                            onClick={onDownload ?? defaultDownload}
                            className={downloadButtonClass}
                            style={FONT_STYLE}
                        >
                            Скачать
                        </button>
                    )}

                    {auth?.is_authenticated ? (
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
            </div>

            <main className="space-y-6">{children}</main>
        </div>
    );
}
