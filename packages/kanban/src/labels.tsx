import { createContext, useContext } from "react";
import { defaultLabels, type Labels } from "@fabianrguez/kanban-core";

export const LabelsContext = createContext<Labels>(defaultLabels);
export const useLabels = () => useContext(LabelsContext);
