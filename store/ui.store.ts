import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { zustandStorage } from "./storage";

export interface SelectedFilters {
    radiusKm?: number;
    chargerType?: string;
    minPower?: number;
    maxPower?: number;
    status?: string;
    onlyFavorites?: boolean;
}

export type AppTheme = "light" | "dark";

interface UIState {
    isFilterSheetOpen: boolean;
    setIsFilterSheetOpen: (open: boolean) => void;
    selectedFilters: SelectedFilters | undefined;
    setSelectedFilters: (filters: SelectedFilters | undefined) => void;
    theme: AppTheme;
    setTheme: (theme: AppTheme) => void;
    toggleTheme: () => void;
}

const useUIStore = create<UIState>()(
    persist(
        (set, get) => ({
            isFilterSheetOpen: false,
            setIsFilterSheetOpen: (open) => set({ isFilterSheetOpen: open }),
            selectedFilters: undefined,
            setSelectedFilters: (filters) => set({ selectedFilters: filters }),
            theme: "light",
            setTheme: (theme) => set({ theme }),
            toggleTheme: () =>
                set({ theme: get().theme === "dark" ? "light" : "dark" }),
        }),
        {
            name: "ui-store",
            storage: createJSONStorage(() => zustandStorage),
            partialize: (state) => ({ theme: state.theme }),
        }
    )
);

export default useUIStore;
