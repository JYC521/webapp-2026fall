import { createContext, useContext } from "react";

export const MotionContext = createContext(null);

export function useMotion() {
  return useContext(MotionContext);
}
