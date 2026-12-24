import React, { createContext, useContext, useState, ReactNode } from 'react';
import { ActivePicker, PickerColumn } from '@/pages/phones/types';

export type TerritoryFilterValue = number | 'all';

interface PhoneContextType {
    globalTerritoryValue: TerritoryFilterValue;
    setGlobalTerritoryValue: React.Dispatch<React.SetStateAction<TerritoryFilterValue>>;
    activePicker: ActivePicker;
    togglePicker: (depKey: string | number, column: PickerColumn) => void;
    closePicker: () => void;
}

const PhoneContext = createContext<PhoneContextType | undefined>(undefined);

interface PhoneProviderProps {
    children: ReactNode;
    initialTerritory?: TerritoryFilterValue;
}

export function PhoneProvider({
    children,
    initialTerritory = 'all',
}: PhoneProviderProps) {
    const [globalTerritoryValue, setGlobalTerritoryValue] =
        useState<TerritoryFilterValue>(initialTerritory);
    const [activePicker, setActivePicker] = useState<ActivePicker>(null);

    const togglePicker = (depKey: string | number, column: PickerColumn) => {
        setActivePicker((prev) =>
            prev?.depKey === depKey && prev?.column === column ? null : { depKey, column }
        );
    };

    const closePicker = () => setActivePicker(null);

    return (
        <PhoneContext.Provider
            value={{
                globalTerritoryValue,
                setGlobalTerritoryValue,
                activePicker,
                togglePicker,
                closePicker,
            }}
        >
            {children}
        </PhoneContext.Provider>
    );
}

export function usePhoneContext() {
    const context = useContext(PhoneContext);

    if (!context) {
        throw new Error('usePhoneContext must be used within a PhoneProvider');
    }

    return context;
}
