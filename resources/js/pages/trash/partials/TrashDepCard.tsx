import { router } from '@inertiajs/react';
import { IconRotateClockwise, IconTrash, IconX } from '@tabler/icons-react';
import { TerritorySwitch } from '@/pages/phones/partials/DepCard/TerritorySwitch';
import { DeleteTarget } from '@/types';
import { TrashDepartmentEntry, TrashPhoneItem } from '../types';

interface TrashDepCardProps {
    entry: TrashDepartmentEntry;
    territoryLabel: string;
    isAuthenticated: boolean;
    departmentNameWidth: number;
    onRequestDelete: (target: DeleteTarget) => void;
}

export function TrashDepCard({
    entry,
    territoryLabel,
    isAuthenticated,
    departmentNameWidth,
    onRequestDelete,
}: TrashDepCardProps) {
    const { group, phones } = entry;
    const isEmpty = phones.length === 0;
    const pencilSpace = isAuthenticated ? '2.5rem' : '1.5rem';

    const handleRestoreDepartment = () => {
        router.post(route('trash.departments.restore', group.id), {}, { preserveScroll: true });
    };

    const handleDestroyDepartment = () => {
        onRequestDelete({
            departmentName: group.name,
            route: route('trash.departments.destroy', group.id),
            territory: territoryLabel,
            message: `Удалить отдел «${group.name}» и все его записи безвозвратно?`,
        });
    };

    const handleRestorePhone = (phone: TrashPhoneItem) => {
        router.post(route('trash.phones.restore', phone.id), {}, { preserveScroll: true });
    };

    const handleDestroyPhone = (phone: TrashPhoneItem) => {
        onRequestDelete({
            departmentName: group.name,
            route: route('trash.phones.destroy', phone.id),
            territory: territoryLabel,
            message: 'Удалить запись безвозвратно?',
            phoneDetails: {
                person: phone.person,
                phone: phone.phone,
                extension: phone.extension,
            },
        });
    };

    const gridTemplateColumns = `minmax(20ch, 1.4fr) 13ch 11ch 10ch minmax(22ch, 1.6fr) 14ch${isAuthenticated ? ' auto' : ''}`;

    return (
        <div className="relative">
            {/* Corner L-brackets matching DepCard */}
            <div className="absolute -top-2 -right-2 w-6 h-6 border-2 border-white border-b-0 border-l-0 z-20 pointer-events-none" />
            <div className="absolute -bottom-2 -left-2 w-6 h-6 border-2 border-white border-t-0 border-r-0 z-20 pointer-events-none shadow-[-4px_4px_0px_rgba(0,0,0,0.4)]" />

            <div
                className="bg-[#f5f5f5] shadow-[0px_0px_20px_rgba(0,0,0,.9)] relative overflow-hidden text-[#111]"
                style={{ borderRadius: 0 }}
            >
                {/* Header Row 1: Exact DepCard Checkerboard Split Bar with Unified Department Name Width */}
                <div
                    className="pl-0 pr-2 py-0 text-left relative z-20 flex items-stretch justify-between"
                    style={{
                        background:
                            'conic-gradient(#000 90deg, #667 90deg 180deg, #000 180deg 270deg, #667 270deg)',
                        backgroundSize: '0.5rem 0.5rem',
                    }}
                >
                    <div className="flex items-stretch">
                        {/* Unified Width Department Name Block matching DepCard */}
                        <div
                            title={group.name}
                            className="bg-[#f5f5f5] shrink-0 box-border min-w-[12ch] px-3 py-1.5 text-[1.15rem] leading-tight font-bold border-r border-[#ccc] truncate"
                            style={{
                                width: `calc(${departmentNameWidth}ch + ${pencilSpace})`,
                                maxWidth: `calc(60ch + ${pencilSpace})`,
                            }}
                        >
                            {group.name}
                        </div>

                        {/* Unified Width Status Badge */}
                        <div className="flex items-center justify-center w-[16ch] px-2 bg-[#f5f5f5] border-r border-[#ccc] shrink-0">
                            <span
                                className={`w-full text-center px-1.5 py-0.5 text-[0.72rem] font-mono font-bold uppercase border whitespace-nowrap ${group.is_deleted
                                    ? 'bg-red-600 text-white border-red-800'
                                    : 'bg-[#fef9c3] text-[#713f12] border-[#ca8a04]'
                                    }`}
                            >
                                {group.is_deleted ? '[DELETED]' : '[АКТИВНЫЙ ОТДЕЛ]'}
                            </span>
                        </div>

                        {/* Exact TerritorySwitch from DepCard */}
                        <TerritorySwitch value={group.territory_id} />

                        {/* Permanent Delete Department X Button */}
                        {isAuthenticated && group.is_deleted && (
                            <button
                                type="button"
                                onClick={handleDestroyDepartment}
                                title="Удалить отдел навсегда"
                                aria-label="Удалить отдел навсегда"
                                className="inline-flex self-stretch items-center justify-center border-r border-[#667] bg-[#222]/50 backdrop-blur-[1.8px] px-2.5 text-base text-[#ddd] outline-none cursor-pointer transition-colors hover:bg-red-600/80 hover:border-red-400 hover:text-white active:bg-red-700"
                            >
                                <IconX size={16} stroke={1.75} aria-hidden="true" />
                            </button>
                        )}
                    </div>

                    {/* Right Department Restore Action */}
                    {isAuthenticated && group.is_deleted && (
                        <div className="flex items-center gap-1.5 py-1">
                            <button
                                type="button"
                                onClick={handleRestoreDepartment}
                                className="inline-flex items-center gap-1.5 py-1 px-2.5 text-[0.78rem] leading-none font-mono font-bold uppercase bg-[#facc15] text-black border border-black cursor-pointer hover:bg-white transition-colors"
                                style={{ borderRadius: 0 }}
                            >
                                <IconRotateClockwise size={14} stroke={2.2} aria-hidden="true" />
                                <span>Восстановить отдел</span>
                            </button>
                        </div>
                    )}
                </div>

                {/* Header Row 2: [ВЕРСИЯ] [file_name] [comment] left-aligned */}
                <div className="flex flex-wrap items-center justify-start gap-3 px-3 py-1 bg-[#e5e5e5] border-t border-b border-[#ccc] font-mono text-[0.8rem]">
                    <span
                        className={`shrink-0 px-1.5 py-0.5 text-[0.72rem] font-bold uppercase border ${group.version_is_active
                            ? 'bg-[#dcfce7] text-[#14532d] border-[#16a34a]'
                            : 'bg-[#f5f5f5] text-[#333] border-[#999]'
                            }`}
                    >

                        ВЕРСИЯ №{group.version_id}
                        {group.version_is_active ? ' · ТЕКУЩАЯ' : ' · АРХИВ'}
                    </span>

                    {group.version_file_name !== '' && (
                        <span className="font-bold text-[#111] break-all">
                            {group.version_file_name}
                        </span>
                    )}

                    {group.version_comment !== '' && (
                        <span className="text-[#555] italic wrap-break-word">
                            {group.version_comment}
                        </span>
                    )}
                </div>

                {/* Body with Diagonal Watermark matching DepCard */}
                <div className="relative overflow-hidden">
                    <div className="absolute inset-0 flex flex-wrap content-center justify-center items-center gap-32 z-0 pointer-events-none select-none rotate-[-30deg] opacity-15">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <div key={i}>
                                <span className="text-[5.5rem] font-black text-[#d6d6d6] uppercase whitespace-nowrap tracking-wider font-mono">
                                    {group.name || 'ОТДЕЛ'}
                                </span>
                            </div>
                        ))}
                    </div>

                    {isEmpty ? (
                        <div className="relative z-10 py-6 px-6 flex flex-col items-center justify-center text-center font-mono gap-2">
                            <div className="text-[1rem] font-bold text-[#555] uppercase tracking-wider">
                                В этом отделе нет удалённых сотрудников
                            </div>
                        </div>
                    ) : (
                        <div
                            className="grid w-full font-mono text-[1rem] relative z-10 bg-transparent"
                            style={{ gridTemplateColumns }}
                        >
                            {/* Header Cells */}
                            <div className="contents text-[0.95rem] text-[#333] font-bold">
                                <div className="border-b border-r border-[#ccc] bg-[#e5e5e5]/90 border-l-4 border-l-transparent py-1.5 px-2.5 flex items-center whitespace-nowrap">
                                    <span className="px-1">ФИО</span>
                                </div>
                                <div className="border-b border-r border-[#ccc] bg-[#e5e5e5]/90 py-1.5 px-2.5 flex items-center whitespace-nowrap">
                                    <span className="px-1">Телефон</span>
                                </div>
                                <div className="border-b border-r border-[#ccc] bg-[#e5e5e5]/90 py-1.5 px-2.5 flex items-center justify-center whitespace-nowrap">
                                    Добавочный
                                </div>
                                <div className="border-b border-r border-[#ccc] bg-[#e5e5e5]/90 py-1.5 px-2.5 flex items-center whitespace-nowrap">
                                    <span className="px-1">Кабинет</span>
                                </div>
                                <div className="border-b border-r border-[#ccc] bg-[#e5e5e5]/90 py-1.5 px-2.5 flex items-center whitespace-nowrap">
                                    <span className="px-1">Должность / Комментарий</span>
                                </div>
                                <div className="border-b border-[#ccc] bg-[#e5e5e5]/90 py-1.5 px-2.5 flex items-center whitespace-nowrap">
                                    <span className="px-1">IP</span>
                                </div>

                                {isAuthenticated && (
                                    <div className="border-b border-l border-[#ccc] bg-[#e5e5e5]/90 py-1.5 px-2 flex items-center justify-center whitespace-nowrap">
                                        Действия
                                    </div>
                                )}
                            </div>

                            {/* Body Rows */}
                            {phones.map((row, sortedIdx) => {
                                const bossActive = row.isBoss;
                                const miniBossActive = row.isMiniBoss;
                                const anyBossActive = bossActive || miniBossActive;

                                const bossInnerBorder = anyBossActive ? 'border-[#eee]' : 'border-[#ccc]';

                                let baseCellBg = sortedIdx % 2 === 0 ? 'bg-transparent' : 'bg-black/[0.03]';
                                let hoverCellBg = 'group-hover:bg-black/10';

                                if (anyBossActive) {
                                    baseCellBg = 'bg-black/15';
                                    hoverCellBg = 'group-hover:bg-black/20';
                                }

                                const cellBgClass = `${baseCellBg} ${hoverCellBg} transition-colors`;

                                let rowBg = sortedIdx % 2 === 0 ? 'bg-transparent' : 'bg-black/[0.03]';
                                let leftAccentClass = 'border-l-4 border-l-transparent';

                                if (anyBossActive) {
                                    rowBg = 'bg-black/15 hover:bg-black/20';
                                    leftAccentClass = miniBossActive
                                        ? 'border-l-4 border-l-[#777]'
                                        : 'border-l-4 border-l-black';
                                } else {
                                    rowBg += ' hover:bg-black/10';
                                }

                                const rowDividerClass =
                                    sortedIdx < phones.length - 1 ? 'border-b border-b-gray-400' : '';

                                return (
                                    <div key={row.id} className="contents group">
                                        {/* Person */}
                                        <div
                                            className={`border-r border-[#ccc] py-1 px-2.5 flex flex-col justify-center overflow-hidden min-w-0 ${rowBg} ${leftAccentClass} ${rowDividerClass} ${cellBgClass}`}
                                        >
                                            <div className="flex items-center gap-1.5 min-w-0">
                                                {bossActive && (
                                                    <span className="bg-black text-white text-[0.65rem] font-bold px-1 py-px tracking-wider font-mono select-none shrink-0">
                                                        НАЧ
                                                    </span>
                                                )}
                                                {miniBossActive && (
                                                    <span className="bg-[#555] text-white text-[0.65rem] font-bold px-1 py-px tracking-wider font-mono select-none shrink-0">
                                                        ЗАМ
                                                    </span>
                                                )}
                                                <span
                                                    className={`text-[1rem] leading-snug w-full min-w-0 py-0.5 px-1 text-black font-mono break-words ${bossActive ? 'font-bold' : ''
                                                        }`}
                                                >
                                                    {row.person}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Phone */}
                                        <div
                                            className={`border-r border-[#ccc] py-1 px-2.5 flex items-center min-w-0 ${rowBg} ${rowDividerClass} ${cellBgClass}`}
                                        >
                                            <span
                                                className={`text-[1rem] leading-snug w-full min-w-0 py-0.5 px-1 text-black font-mono ${bossActive ? 'font-bold' : ''
                                                    }`}
                                            >
                                                {row.phone}
                                            </span>
                                        </div>

                                        {/* Extension */}
                                        <div
                                            className={`border-r border-[#ccc] py-1 px-2.5 flex items-center min-w-0 ${rowBg} ${rowDividerClass} ${cellBgClass}`}
                                        >
                                            <span
                                                className={`text-[1rem] leading-snug text-center w-full min-w-0 py-0.5 px-1 text-black font-mono ${bossActive ? 'font-bold' : ''
                                                    }`}
                                            >
                                                {row.extension}
                                            </span>
                                        </div>

                                        {/* Cabinet */}
                                        <div
                                            className={`border-r border-[#ccc] py-1 px-2.5 flex items-center min-w-0 ${rowBg} ${rowDividerClass} ${cellBgClass}`}
                                        >
                                            <span
                                                className={`text-[1rem] leading-snug w-full min-w-0 py-0.5 px-1 text-black font-mono ${bossActive ? 'font-bold' : ''
                                                    }`}
                                            >
                                                {row.cabinet}
                                            </span>
                                        </div>

                                        {/* Position & Comment */}
                                        <div
                                            className={`border-r border-[#ccc] py-0.5 px-2.5 flex flex-col justify-center min-w-0 ${rowBg} ${rowDividerClass} ${cellBgClass}`}
                                        >
                                            <div
                                                className={`text-[0.82rem] leading-tight w-full min-w-0 py-0 px-1 text-[#111] font-mono wrap-break-word border-b ${bossInnerBorder}`}
                                            >
                                                {row.position}
                                            </div>
                                            <div className="text-[0.74rem] leading-tight w-full min-w-0 py-0 px-1 mt-0.5 text-[#555] italic font-mono wrap-break-word">
                                                {row.comment}
                                            </div>
                                        </div>

                                        {/* IP */}
                                        <div
                                            className={`py-1 px-2.5 border-r border-[#ccc] flex items-center min-w-0 ${rowBg} ${rowDividerClass} ${cellBgClass}`}
                                        >
                                            <span
                                                className={`text-[1rem] leading-snug w-full min-w-0 py-0.5 px-1 text-black font-mono ${bossActive ? 'font-bold' : ''
                                                    }`}
                                            >
                                                {row.ip}
                                            </span>
                                        </div>

                                        {/* Actions */}
                                        {isAuthenticated && (
                                            <div
                                                className={`flex items-center justify-center gap-1.5 py-1 px-2 ${rowBg} ${rowDividerClass} ${cellBgClass}`}
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() => handleRestorePhone(row)}
                                                    className="inline-flex items-center gap-1.5 py-1 px-2.5 text-[0.8rem] leading-none font-mono font-bold bg-[#18181b] text-white border border-black cursor-pointer hover:bg-white hover:text-black transition-colors"
                                                    style={{ borderRadius: 0 }}
                                                >
                                                    <IconRotateClockwise size={14} stroke={2} aria-hidden="true" />
                                                    <span>Восстановить</span>
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => handleDestroyPhone(row)}
                                                    title="Удалить безвозвратно"
                                                    aria-label="Удалить безвозвратно"
                                                    className="inline-flex items-center justify-center border border-[#667] bg-white/80 p-1.5 text-gray-700 outline-none cursor-pointer transition-colors hover:bg-red-600 hover:border-red-600 hover:text-white"
                                                    style={{ borderRadius: 0 }}
                                                >
                                                    <IconTrash size={15} stroke={1.75} aria-hidden="true" />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
