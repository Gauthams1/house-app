import { useWorkspace } from '../store/useWorkspace';
export function useLevelName(): string {
  const { building, activeLevel } = useWorkspace();
  return (
    building?.levels.find((l): boolean => l.id === activeLevel)?.name ?? 'Ground floor'
  );
}
