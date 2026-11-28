"use client";

import {
  SPENDING_CATEGORIES,
  SpendingCategory,
  stringToCategory,
} from "@/lib/starling-types";
import { usePathname, useSearchParams } from "next/navigation";
import { CategoryChip } from "./category-chip";
import { BudgetsWithOverride, Totals } from "./spending-summary";

export const CategoryChips = ({
  totals,
  budgets,
}: {
  totals: Totals;
  budgets: BudgetsWithOverride;
}) => {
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

  return (
    <>
      <CategoryChip
        totals={totals}
        category="total"
        filterBy={filterBy}
        setFilterBy={setFilterBy}
        budgets={budgets}
      />
      {SPENDING_CATEGORIES.filter(
        (k) =>
          totals[k] !== undefined ||
          !!budgets.find((c) => c.category === k)?.amount,
      )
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
