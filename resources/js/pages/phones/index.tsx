import { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
/////////////////////////////////////////////////
import AppLayout from '@/layouts/app-layout';
import DepCard from '@/pages/phones/partials/DepCard';
import { PopUp } from '@/components/custom/PopUp';
import DepartmentDropdown from '@/pages/phones/partials/DepartmentDropdown';
import { GlobalSwitch } from '@/pages/phones/partials/GlobalSwitch';
import { usePhoneDirectory } from '@/pages/phones/usePhoneDirectory';
import { PhonePageProps, ActiveVersionInfo } from '@/pages/phones/types';
import { Pagination } from '@/components/Pagination';
import { PhoneProvider } from '@/pages/phones/context/PhonesContext';
import { AddDepartmentModal } from '@/pages/phones/partials/AddDepartmentModal';
import { AddPersonModal } from '@/pages/phones/partials/AddPersonModal';
import { DeleteConfirmModal } from '@/components/custom/DeleteConfirmModal';
import { ForkVersionModal } from '@/pages/phones/partials/ForkVersionModal';
import { ChangesModal } from '@/components/custom/ChangesModal';
import { EmptyDbPlaceholder } from '@/components/custom/EmptyDbPlaceholder';
import { VersionsRedirectButton } from '@/components/custom/VersionsRedirectButton';
import { TerritoryItem, DepartmentOption } from '@/types';

export default function Index(props: PhonePageProps) {
    const rawTerritory = props.filters?.territory;
    const normalizedTerritory: number | 'all' =
        rawTerritory === undefined || rawTerritory === null || rawTerritory === 'all'
            ? 'all'
            : Number(rawTerritory);

    return (
        <PhoneProvider initialTerritory={normalizedTerritory}>
            <PhonesContent {...props} />
        </PhoneProvider>
    );
}

function PhonesContent({
    auth,
    departments,
    allGroups,
    totalDatabaseCount,
    pagination,
    filters,
    flash,
    territories: propTerritories,
    activeVersions,
}: PhonePageProps) {
    const { territories: sharedTerritories = [] } = usePage<{
        territories?: TerritoryItem[];
    }>().props;

    const territories: TerritoryItem[] = Array.isArray(propTerritories)
        ? propTerritories
        : sharedTerritories;

    const getTerritoryName = (id: number): string =>
        territories.find((t) => t.id === id)?.name ?? `#${id}`;

    const {
        data,
        searchQuery,
        setSearchQuery,
        selectedOption,
        setSelectedOption,
        fileInputRef,
        showSuccess,
        setShowSuccess,
        processing,
        errors,
        hasChanges,
        bossChanged,
        isMiniBossChanged,
        dropdownOptions,
        handleBossChange,
        handleFieldChangeByIndices,
        handleSave,
        handleCancel,
        handleFileChange,
        pausePopupTimer,
        resumePopupTimer,
        handleGroupNameChange,
        departmentNameWidth,
        columnWidths,
        isDatabaseEmpty,
        onAddDepartmentClick,
        isAddDepModalOpen,
        setIsAddDepModalOpen,
        personModal,
        setPersonModal,
        setDeleteTarget,
        deleteTarget,
    } = usePhoneDirectory(filters, flash, departments, allGroups, totalDatabaseCount, pagination);

    const [isForkModalOpen, setIsForkModalOpen] = useState(false);

    const rawTerritory = filters?.territory;
    const currentTerritory: number | 'all' =
        rawTerritory === undefined || rawTerritory === null || rawTerritory === 'all'
            ? 'all'
            : Number(rawTerritory);

    const lockedVersions = Object.values(activeVersions ?? {}).filter(
        (v): v is ActiveVersionInfo => Boolean(v && !v.is_manual)
    );

    const visibleLockedVersions = lockedVersions.filter(
        (v) => currentTerritory === 'all' || v.territory_id === currentTerritory
    );

    const hasAnyManualCopy = lockedVersions.some(
        (v) => (v.manual_copies?.length ?? 0) > 0
    );

    const canAddDepartment =
        auth.is_authenticated &&
        (currentTerritory === 'all'
            ? Object.values(activeVersions ?? {}).some((v) => v?.is_manual)
            : Boolean(activeVersions?.[currentTerritory]?.is_manual));

    const hasActiveSearchOrGroup =
        searchQuery.trim() !== '' || (selectedOption !== '' && selectedOption !== 'Все отделы');

    const isCurrentTerritoryEmpty =
        isDatabaseEmpty ||
        (currentTerritory !== 'all' && data.departments.length === 0 && !hasActiveSearchOrGroup);

    const leftControls = !isDatabaseEmpty ? <GlobalSwitch /> : null;

    const rightControls = (
        <div className="flex items-center gap-2">
            <DepartmentDropdown
                onAddDepartmentClick={onAddDepartmentClick}
                isAuthenticated={canAddDepartment}
                options={dropdownOptions}
                selectedOption={selectedOption}
                onSelect={(option: DepartmentOption) => {
                    setSelectedOption(option.label);
                }}
            />

            <div className="relative w-75 bg-[#f5f5f5] border border-black">
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="text-[0.95rem] h-7 px-2 pr-7 w-full outline-none bg-transparent text-[#111] placeholder-[#666]"
                    style={{ fontFamily: '"Courier New", Courier, monospace' }}
                    placeholder="Поиск по ФИО / телефону..."
                />

                {searchQuery && (
                    <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="absolute right-1 top-1/2 -translate-y-1/2 w-4 h-4 border border-[#555] bg-white text-[#222] flex items-center justify-center text-[0.85rem] leading-none cursor-pointer hover:bg-[#222] hover:text-white transition-colors"
                        aria-label="Очистить поиск"
                    >
                        ×
                    </button>
                )}
            </div>
        </div>
    );

    return (
        <AppLayout leftControls={leftControls} rightControls={rightControls}>
            <Head title="Главная" />

            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".xlsx, .xls"
                className="hidden"
            />

            <AddDepartmentModal onClose={() => setIsAddDepModalOpen(false)} isOpen={isAddDepModalOpen} />
            <AddPersonModal
                department={personModal.department}
                onClose={() => setPersonModal({ isOpen: false, department: null })}
                isOpen={personModal.isOpen}
            />
            <DeleteConfirmModal
                isSoft={true}
                target={deleteTarget}
                onClose={() => setDeleteTarget(null)}
            />
            <ForkVersionModal
                isOpen={isForkModalOpen}
                versions={lockedVersions}
                initialTerritory={currentTerritory}
                onClose={() => setIsForkModalOpen(false)}
            />

            {auth.is_authenticated && visibleLockedVersions.length > 0 && (
                <div className="flex items-center justify-between gap-3 px-3 py-1 bg-[#fcf8e3] border border-[#9e8624] text-[#1a1a1a] text-[0.88rem] font-bold leading-tight">
                    <span className="truncate">
                        {visibleLockedVersions.length === 1
                            ? `[!] ${getTerritoryName(visibleLockedVersions[0].territory_id)}: файловая версия №${visibleLockedVersions[0].version_number} (${visibleLockedVersions[0].file_name}) — только чтение.`
                            : `[!] В режиме только чтения (${visibleLockedVersions.length}): ${visibleLockedVersions
                                .map((v) => getTerritoryName(v.territory_id))
                                .join(', ')}`}
                    </span>

                    <button
                        type="button"
                        onClick={() => setIsForkModalOpen(true)}
                        className="inline-flex items-center shrink-0 h-6 px-2.5 text-[0.82rem] font-bold bg-[#222] text-white border border-black cursor-pointer hover:bg-white hover:text-black transition-colors"
                    >
                        {hasAnyManualCopy
                            ? 'Выбрать или создать копию'
                            : lockedVersions.length === 1
                                ? 'Создать копию'
                                : 'Создать копии'}
                    </button>
                </div>
            )}

            {isCurrentTerritoryEmpty ? (
                <EmptyDbPlaceholder
                    title={
                        currentTerritory !== 'all'
                            ? `[!] Справочник (${getTerritoryName(currentTerritory)}) пуст!`
                            : '[!] Справочник пуст!'
                    }
                >
                    {auth.is_authenticated && (
                        <div className='flex flex-col gap-4'>
                            <div className="text-[1.1rem] text-[#aaa]">
                                Загрузите файл через панель администратора!
                            </div>
                            <VersionsRedirectButton />
                        </div>
                    )}

                    {!auth.is_authenticated && (
                        <Link
                            href={route('login')}
                            className="inline-flex items-center justify-center h-9 px-6 text-[1.05rem] leading-none bg-white text-black cursor-pointer font-bold hover:bg-[#bbb] transition-colors text-center no-underline"
                            style={{
                                fontFamily: '"Courier New", Courier, monospace',
                                clipPath:
                                    'polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))',
                            }}
                        >
                            Войти
                        </Link>
                    )}
                </EmptyDbPlaceholder>
            ) : (
                <>
                    <div className="space-y-6">
                        {data.departments.map((dep, depIndex) => (
                            <DepCard
                                onAddPersonClick={() => setPersonModal({ isOpen: true, department: dep })}
                                columnWidths={columnWidths}
                                departmentNameWidth={departmentNameWidth}
                                key={dep.group.id ?? depIndex}
                                depIndex={depIndex}
                                bossChanged={bossChanged}
                                isMiniBossChanged={isMiniBossChanged}
                                dep={dep}
                                isAuthenticated={
                                    auth.is_authenticated &&
                                    Boolean(activeVersions?.[dep.group.territory_id]?.is_manual)
                                }
                                onFieldChange={handleFieldChangeByIndices}
                                onBossChange={handleBossChange}
                                errors={errors}
                                onGroupNameChange={handleGroupNameChange}
                                territories={territories}
                                onRequestDelete={setDeleteTarget}
                            />
                        ))}
                    </div>

                    <div className="mt-8">
                        <Pagination pagination={pagination} showTerritorySwitch={false} />
                    </div>
                </>
            )}

            {hasChanges && auth.is_authenticated && (
                <ChangesModal
                    handleCancel={handleCancel}
                    handleSave={handleSave}
                    processing={processing}
                />
            )}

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
