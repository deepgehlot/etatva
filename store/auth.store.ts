import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { zustandStorage } from "./storage";

export interface UserInterFace {
  success: string;
  accessToken: string;
  message: string;
  userId: string;
  mobileNumber: string;
  profileImage: string | null;
  userName: string | null;
  balance: number | null;
}
interface UserStore {
  user: UserInterFace | null;
  setUser: (user: UserInterFace | null) => void;
  clearUser: () => void;
}

const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => {
        set({ user });
      },
      clearUser: () => {
        set({ user: null });
      },
    }),
    {
      name: "auth-store",
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);

export default useUserStore;
