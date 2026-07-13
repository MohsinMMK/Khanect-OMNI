import { createContext, useContext } from "react";

export interface DashboardModeValue {
  isEditing: boolean;
}

const DashboardModeContext = createContext<DashboardModeValue>({ isEditing: false });

export function DashboardModeProvider({
  isEditing,
  children,
}: {
  isEditing: boolean;
  children: React.ReactNode;
}) {
  return (
    <DashboardModeContext.Provider value={{ isEditing }}>
      {children}
    </DashboardModeContext.Provider>
  );
}

export function useDashboardMode(): DashboardModeValue {
  return useContext(DashboardModeContext);
}
