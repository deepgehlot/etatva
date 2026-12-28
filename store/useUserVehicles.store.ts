import { userVehicleType } from "@/types/userVehicleType";
import { MMKV } from "react-native-mmkv";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { zustandStorage } from "./storage";

interface addVehiclesActions {
  vehicles: userVehicleType[];
  setUserVehicles: (vehicle: userVehicleType[]) => void;
  addVehicle: (vehicle: userVehicleType) => void;
  updateVehicle: (vehicle: userVehicleType) => void;
  removeVehicle: (Vehicle_id: number) => void;
  clearUserVehicles: () => void;
  selectedVehicle: userVehicleType | null;
  setSelectedVehicle: (vehicle: userVehicleType | null) => void;
}

const storage = new MMKV();

export const useUserVehiclesStore = create<addVehiclesActions>()(
  persist(
    (set, get) => ({
      vehicles: [],
      setUserVehicles: (vehicle) => {
        set({ vehicles: vehicle });
      },
      addVehicle: (vehicle) => {
        const allVehicles = get().vehicles;
        set({ vehicles: [vehicle, ...allVehicles] });
      },
      updateVehicle: (vehicle) => {
        set((state) => ({
          vehicles: state.vehicles.map((item) =>
            item.id === vehicle.id ? { ...item, ...vehicle } : item,
          ),
        }));
      },
      removeVehicle: (vehicle_id) => {
        const allVehicles = get().vehicles;
        const newVehicle = allVehicles.filter(
          (item: userVehicleType) => item.id !== vehicle_id,
        );
        set({ vehicles: newVehicle });
        
        const currentSelected = get().selectedVehicle;
        if (currentSelected?.id === vehicle_id) {
          if (newVehicle.length > 0) {
            set({ selectedVehicle: newVehicle[0] });
          } else {
            set({ selectedVehicle: null });
          }
        }
      },
      clearUserVehicles: () => {
        set({ vehicles: [] });
      },
      selectedVehicle: null,
      setSelectedVehicle: (vehicle) => {
        set({ selectedVehicle: vehicle });
      },
    }),
    {
      name: "user-vehicles",
      storage: createJSONStorage(() => zustandStorage),
    },
  ),
);
