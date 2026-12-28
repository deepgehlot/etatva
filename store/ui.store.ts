import { create } from "zustand";

export interface SelectedFilters {
    radiusKm?: number;
    chargerType?: string;
    minPower?: number;
    maxPower?: number;
    status?: string;
    onlyFavorites?: boolean;
}

interface UIState {
    isFilterSheetOpen: boolean;
    setIsFilterSheetOpen: (open: boolean) => void;
    selectedFilters: SelectedFilters | undefined;
    setSelectedFilters: (filters: SelectedFilters | undefined) => void;
}

const useUIStore = create<UIState>((set) => ({
    isFilterSheetOpen: false,
    setIsFilterSheetOpen: (open) => set({ isFilterSheetOpen: open }),
    selectedFilters: undefined,
    setSelectedFilters: (filters) => set({ selectedFilters: filters }),
}));

export default useUIStore;
