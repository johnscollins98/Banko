"use client";

import {
  SPENDING_CATEGORIES,
  SpendingCategory,
  stringToCategory,
} from "@/lib/starling-types";
import { usePathname, useSearchParams } from "next/navigation";
import { useMainPageContext } from "../_contexts/main-page-context";
import { CategoryChip } from "./category-chip";

export const CategoryChips = () => {
  const { totals, budgets } = useMainPageContext();

  const searchParams = useSearchParams();
  const pathname = usePathname();
  const filterBy = stringToCategory(searchParams.get("filterBy") ?? "");
  const setFilterBy = (category: SpendingCategory | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (category) {
      params.set("filterBy", category);
    } else {
      params.delete("filterBy");
    }
    const url = `${pathname}?${params}`;
    window.history.replaceState(null, "", url);
  };

  const shouldShowCategory = (category: SpendingCategory) => {
    const total = totals[category];
    if (total) return true;

    const budget = budgets[category];
    if (!budget) return false;

    return budget.amount !== 0 || budget.isOverride;
  };

  return (
    <>
      <CategoryChip
        totals={totals}
        category="total"
        filterBy={filterBy}
        setFilterBy={setFilterBy}
        budgets={budgets}
      />
      {SPENDING_CATEGORIES.filter(shouldShowCategory)
        .toSorted((a, b) => totals[a] - totals[b])
        .map((category) => (
          <CategoryChip
            category={category}
            key={category}
            totals={totals}
            budgets={budgets}
            filterBy={filterBy}
            setFilterBy={setFilterBy}
          />
        ))}
    </>
  );
};
