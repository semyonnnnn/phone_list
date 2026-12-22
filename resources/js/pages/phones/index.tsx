import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
/////////////////////////////////////////////////
import AppLayout from '@/layouts/app-layout';
import DepCard from '@/pages/phones/partials/DepCard';
import { PopUp } from '@/components/custom/PopUp';
import DepartmentDropdown from '@/pages/phones/partials/DepartmentDropdown';
import { usePhoneDirectory } from '@/pages/phones/usePhoneDirectory';
import { DepartmentOption, PhonePageProps, ActiveVersionInfo } from '@/pages/phones/types';
import { Pagination } from '@/components/Pagination';
import { PhoneProvider } from '@/pages/phones/context/PhonesContext';
import { AddDepartmentModal } from '@/pages/phones/partials/AddDepartmentModal';
import { AddPersonModal } from '@/pages/phones/partials/AddPersonModal';
import { DeleteConfirmModal } from '@/pages/phones/partials/DeleteConfirmModal';
import { ForkVersionModal } from '@/pages/phones/partials/ForkVersionModal';
import { HeaderRightActions } from '@/components/custom/HeaderRightActions';
import { ChangesModal } from '@/components/custom/ChangesModal';
import { EmptyDbPlaceholder } from '@/components/custom/EmptyDbPlaceholder';
import { TerritoryUploadButtons } from '@/components/custom/TerritoryUploadButtons';
import { TERRITORIES, TerritoryKey } from '@/types';

export default function Index(props: PhonePageProps) {
    return (
        <PhoneProvider initialTerritory={props.filters?.territory ?? 'all'}>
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
    territories,
    activeVersions,
}: PhonePageProps) {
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
        handleDownload,
        handleFieldChangeByIndices,
        handleSave,
        handleCancel,
        handleFileChange,
        pausePopupTimer,
        resumePopupTimer,
        handleGroupNameChange,
        handleTerritoryChange,
        handleTerritoryUpload,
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

    const currentTerritory = filters?.territory ?? 'all';

    const lockedVersions = Object.values(activeVersions ?? {}).filter(
        (v): v is ActiveVersionInfo => Boolean(v && !v.is_manual)
    );

    const visibleLockedVersions = lockedVersions.filter(
        (v) => currentTerritory === 'all' || v.territory === currentTerritory
    );

    const canAddDepartment =
        auth.is_authenticated &&
        (currentTerritory === 'all'
            ? Object.values(activeVersions ?? {}).some((v) => v?.is_manual)
            : Boolean(activeVersions?.[currentTerritory as TerritoryKey]?.is_manual));

    const handleForkVersion = (versionId: number) => {
        router.post(route('versions.fork', versionId));
    };

    const hasActiveSearchOrGroup =
        searchQuery.trim() !== '' || (selectedOption !== '' && selectedOption !== 'Все отделы');

    const isCurrentTerritoryEmpty =
        isDatabaseEmpty ||
        (currentTerritory !== 'all' && data.departments.length === 0 && !hasActiveSearchOrGroup);

    const missingTerritories: TerritoryKey[] =
        currentTerritory !== 'all' ? [currentTerritory as TerritoryKey] : territories;

    const leftControls = (
        <>
            <div className="relative w-75">
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="text-[1.05rem] h-9 px-2 pr-8 border-0 border-b border-[#999] w-full outline-none bg-transparent focus:border-black"
                    style={{ fontFamily: '"Courier New", Courier, monospace' }}
                    placeholder="Поиск по ФИО / телефону..."
                />

                {searchQuery && (
                    <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="absolute right-1 top-1/2 -translate-y-1/2 w-5 h-5 border border-[#555] bg-transparent text-[#222] flex items-center justify-center text-[0.95rem] leading-none cursor-pointer hover:bg-[#222] hover:text-white transition-colors"
                        aria-label="Очистить поиск"
                    >
                        ×
                    </button>
                )}
            </div>

            <DepartmentDropdown
                onAddDepartmentClick={onAddDepartmentClick}
                isAuthenticated={canAddDepartment}
                options={dropdownOptions}
                selectedOption={selectedOption}
                onSelect={(option: DepartmentOption) => {
                    setSelectedOption(option.label);
                }}
            />
        </>
    );

    const rightActions = (
        <HeaderRightActions
            isAuthenticated={auth.is_authenticated}
            variant="phones"
            onTerritoryUpload={handleTerritoryUpload}
            onDownload={handleDownload}
            showDownload={departments.length > 0}
        />
    );

    return (
        <AppLayout leftControls={leftControls} rightActions={rightActions}>
            <Head title="Справочник" />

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
                target={deleteTarget}
                onClose={() => setDeleteTarget(null)}
            />
            <ForkVersionModal
                isOpen={isForkModalOpen}
                versions={visibleLockedVersions}
                onClose={() => setIsForkModalOpen(false)}
            />

            {auth.is_authenticated && visibleLockedVersions.length > 0 && (
                <div className="flex items-center justify-between gap-3 px-3 py-1 bg-[#fcf8e3] border border-[#9e8624] text-[#1a1a1a] text-[0.88rem] font-bold leading-tight">
                    <span className="truncate">
                        {visibleLockedVersions.length === 1
                            ? `[!] ${TERRITORIES[visibleLockedVersions[0].territory] ?? visibleLockedVersions[0].territory.toUpperCase()}: файловая версия №${visibleLockedVersions[0].version_number} (${visibleLockedVersions[0].file_name}) — только чтение.`
                            : `[!] В режиме только чтения (${visibleLockedVersions.length}): ${visibleLockedVersions
                                .map((v) => TERRITORIES[v.territory] ?? v.territory.toUpperCase())
                                .join(', ')}`}
                    </span>

                    <button
                        type="button"
                        onClick={() =>
                            visibleLockedVersions.length === 1
                                ? handleForkVersion(visibleLockedVersions[0].id)
                                : setIsForkModalOpen(true)
                        }
                        className="inline-flex items-center shrink-0 h-6 px-2.5 text-[0.82rem] font-bold bg-[#222] text-white border border-black cursor-pointer hover:bg-white hover:text-black transition-colors"
                    >
                        {visibleLockedVersions.length === 1
                            ? 'Создать копию для редактирования'
                            : 'Выбрать версию для копирования'}
                    </button>
                </div>
            )}

            {!isDatabaseEmpty && <Pagination pagination={pagination} />}

            {isCurrentTerritoryEmpty ? (
                <EmptyDbPlaceholder
                    title={
                        currentTerritory !== 'all'
                            ? `[!] Справочник (${TERRITORIES[currentTerritory as TerritoryKey] ?? currentTerritory.toUpperCase()}) пуст!`
                            : '[!] Справочник пуст!'
                    }
                >
                    {auth.is_authenticated && (
                        <TerritoryUploadButtons
                            territories={missingTerritories}
                            onUpload={handleTerritoryUpload}
                            variant="empty"
                        />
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
                                key={depIndex}
                                depIndex={depIndex}
                                bossChanged={bossChanged}
                                isMiniBossChanged={isMiniBossChanged}
                                dep={dep}
                                isAuthenticated={
                                    auth.is_authenticated &&
                                    Boolean(activeVersions?.[dep.group.territory as TerritoryKey]?.is_manual)
                                }
                                onFieldChange={handleFieldChangeByIndices}
                                onBossChange={handleBossChange}
                                errors={errors}
                                onGroupNameChange={handleGroupNameChange}
                                territories={territories}
                                handleTerritoryChange={handleTerritoryChange}
                                onRequestDelete={setDeleteTarget}
                            />
                        ))}
                    </div>

                    <div className="mt-8">
                        <Pagination pagination={pagination} />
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
