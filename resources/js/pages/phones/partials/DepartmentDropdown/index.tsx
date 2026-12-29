import { IconPlus } from '@tabler/icons-react';
import { usePage } from '@inertiajs/react';
import { TerritoryItem } from '@/types';
import { DepartmentDropdownProps } from './types';
import { useDepartmentDropdown } from './useDepartmentDropdown';

const MAX_DEPARTMENT_LABEL_LENGTH = 70;

function formatDepartmentLabel(label: string): string {
    if (label.length <= MAX_DEPARTMENT_LABEL_LENGTH) {
        return label;
    }

    return `${label.slice(0, MAX_DEPARTMENT_LABEL_LENGTH)}...`;
}

export default function DepartmentDropdown({
    options,
    selectedOption,
    onSelect,
    isAuthenticated,
    onAddDepartmentClick,
}: DepartmentDropdownProps) {
    const { territories = [] } = usePage<{ territories?: TerritoryItem[] }>().props;
    const {
        isOpen,
        searchQuery,
        dynamicOptions,
        dropdownRef,
        inputRef,
        handleTriggerClick,
        handleInputChange,
        handleInputFocus,
        handleArrowClick,
        handleOptionClick,
    } = useDepartmentDropdown(options, onSelect);

    return (
        <div className="relative w-75 z-50" ref={dropdownRef}>
            <div className="flex h-7 border border-black bg-black">
                {isAuthenticated && (
                    <button
                        type="button"
                        onClick={onAddDepartmentClick}
                        title="Добавить отдел"
                        aria-label="Добавить отдел"
                        className="bg-black text-white border-r border-white/50 px-2 flex items-center justify-center hover:bg-white hover:text-black active:bg-[#ccc] transition-colors cursor-pointer shrink-0 select-none"
                    >
                        <IconPlus size={15} stroke={2.5} aria-hidden="true" />
                    </button>
                )}

                <div
                    className="relative flex-1 min-w-0 flex items-center cursor-pointer"
                    style={{ fontFamily: '"Courier New", Courier, monospace' }}
                    onClick={handleTriggerClick}
                >
                    <input
                        ref={inputRef}
                        type="text"
                        value={isOpen ? searchQuery : selectedOption}
                        onChange={handleInputChange}
                        onFocus={handleInputFocus}
                        placeholder="Все отделы..."
                        className="w-full h-7 text-[0.95rem] px-2 pr-7 bg-transparent text-[#f5f5f5] outline-none cursor-pointer placeholder-[#aaa]"
                        style={{ fontFamily: '"Courier New", Courier, monospace' }}
                    />

                    <span
                        onClick={handleArrowClick}
                        className={`absolute right-2 text-white transition-transform duration-200 text-xs select-none ${isOpen ? 'rotate-180' : ''}`}
                    >
                        ▼
                    </span>
                </div>
            </div>

            {isOpen && (
                <div
                    className="absolute left-1/2 -translate-x-1/2 w-fit max-w-[90vw] mt-1 border border-black shadow-[4px_4px_0px_rgba(0,0,0,0.4)] z-50 max-h-[80vh] overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-[#1c1c1c] [&::-webkit-scrollbar-thumb]:bg-[#667]"
                    style={{
                        background: '#1c1c1c',
                        fontFamily: '"Courier New", Courier, monospace',
                    }}
                >
                    {dynamicOptions.length > 0 ? (
                        dynamicOptions.map((opt) => {
                            const matchedTerritory =
                                opt.value.id !== 0
                                    ? territories.find((t) => t.id === opt.value.territory_id)
                                    : undefined;

                            const territoryCode =
                                opt.value.id !== 0
                                    ? (opt.value.territory?.code_name ??
                                        matchedTerritory?.code_name ??
                                        opt.value.territory?.name ??
                                        matchedTerritory?.name ??
                                        '')
                                    : '';

                            const territoryFullName =
                                opt.value.id !== 0
                                    ? (opt.value.territory?.name ??
                                        matchedTerritory?.name ??
                                        territoryCode)
                                    : '';

                            const territoryIndex =
                                opt.value.id !== 0
                                    ? territories.findIndex(
                                        (t) =>
                                            t.id === opt.value.territory_id ||
                                            (territoryCode !== '' &&
                                                (t.code_name?.toLowerCase() ===
                                                    territoryCode.toLowerCase() ||
                                                    t.name.toLowerCase() ===
                                                    territoryCode.toLowerCase()))
                                    )
                                    : -1;
                            const isAlternateTerritory = territoryIndex > 0 && territoryIndex % 2 === 1;

                            const displayLabel = formatDepartmentLabel(opt.label);
                            const isTruncated = opt.label.length > MAX_DEPARTMENT_LABEL_LENGTH;

                            return (
                                <div
                                    key={opt.value.id || 'all'}
                                    onClick={() => handleOptionClick(opt)}
                                    title={isTruncated ? opt.label : undefined}
                                    className={`flex justify-between items-center gap-4 p-2.5 text-[1.15rem] cursor-pointer border-b border-[#333] last:border-b-0 text-[#f5f5f5] hover:bg-[#667] hover:text-white transition-colors ${isAlternateTerritory ? 'bg-[#25232b]' : 'bg-[#1c1c1c]'
                                        }`}
                                >
                                    <span className="min-w-0 truncate">
                                        {displayLabel}
                                    </span>

                                    {opt.value.id !== 0 && territoryCode && (
                                        <span
                                            title={territoryFullName || undefined}
                                            className={`shrink-0 text-sm uppercase ${isAlternateTerritory ? 'text-[#c4b5fd]' : 'text-[#aaa]'
                                                }`}
                                        >
                                            {territoryCode}
                                        </span>
                                    )}
                                </div>
                            );
                        })
                    ) : (
                        <div className="p-3 text-[1rem] text-[#888] text-center">
                            Ничего не найдено
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
