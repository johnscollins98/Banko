"use client";

// context for storing totals and budgets, so that we don't have to pass them down through props
import {
  SpendingCategory,
  SpendingCategoryWithTotal,
} from "@/lib/starling-types";
import { Budget } from "@prisma/client";
import { createContext, useContext } from "react";

export type Totals<T extends string = SpendingCategoryWithTotal> = Record<
  SpendingCategory | T,
  number
>;
export type BudgetWithOverride = Budget & { isOverride?: boolean };
export type BudgetsWithOverride = Partial<
  Record<SpendingCategoryWithTotal, BudgetWithOverride>
>;

interface MainPageContextValue {
  totals: Totals<SpendingCategoryWithTotal>;
  budgets: BudgetsWithOverride;
  offsetNum: number;
  startDate: Date;
  endDate: Date;
}

const MainPageContext = createContext<MainPageContextValue | undefined>(
  undefined,
);

export const useMainPageContext = () => {
  const context = useContext(MainPageContext);
  if (!context) {
    throw new Error(
      "useMainPageContext must be used within a MainPageProvider",
    );
  }
  return context;
};

export const MainPageContextProvider = ({
  totals,
  budgets,
  offsetNum,
  startDate,
  endDate,
  children,
}: MainPageContextValue & { children: React.ReactNode }) => {
  return (
    <MainPageContext.Provider
      value={{ totals, budgets, offsetNum, startDate, endDate }}
    >
      {children}
    </MainPageContext.Provider>
  );
};
