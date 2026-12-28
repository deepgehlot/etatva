import { EstimateCostResponse } from "@/app/(app)/(stack)/(home)/estimatedCost";
import { createContext, useContext } from "react";

interface EstimateContextType {
    handleValueChange: (value: number) => void;
    estimateCost: EstimateCostResponse | null;
    maxValue: {
        amount: number;
        unit: number;
        time: number;
        percentage: number;
    };
}

export const EstimateContext = createContext<EstimateContextType | null>(null);

export const useEstimateContext = () => {
    const ctx = useContext(EstimateContext);
    if (!ctx) throw new Error("useEstimateContext must be used within provider");
    return ctx;
};