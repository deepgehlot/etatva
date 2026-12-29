import useUIStore from '@/store/ui.store';

export function useColorScheme() {
  return useUIStore((state) => state.theme);
}
