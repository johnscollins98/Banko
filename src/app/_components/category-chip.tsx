import { formatAsGBP } from "@/lib/currency-format";
import {
  CategoryIcons,
  SpendingCategory,
  SpendingCategoryWithTotal,
} from "@/lib/starling-types";
import { Tooltip } from "@heroui/react";
import { BudgetsWithOverride, Totals } from "./spending-summary";

export const CategoryChip = ({
  category,
  totals,
  budgets,
  filterBy,
  setFilterBy,
}: {
  category: SpendingCategoryWithTotal;
  totals: Totals;
  budgets: BudgetsWithOverride;
  filterBy: SpendingCategory | null;
  setFilterBy: (v: SpendingCategory | null) => void;
}) => {
  const budgetObj = budgets.find((b) => b.category === category);
  const budget = budgetObj?.amount;
  const isOverride = budgetObj?.isOverride ?? false;
  const total = (totals[category] ?? 0) / 100;

  const searchParamKey = category === "total" ? "" : category;

  const percentOfBudget = budget
    ? total / budget < 0
      ? 0
      : total / budget
    : 0;

  const totalString = formatAsGBP(total);

  const budgetString = budget && formatAsGBP(budget);

  const categoryName = category.replaceAll("_", " ").toLocaleLowerCase();
  const tooltipString = (
    <div className="flex flex-col items-center gap-2">
      <div className="capitalize">{categoryName}</div>
      <div>
        {totalString}
        {budget
          ? ` / ${budgetString} (${percentOfBudget.toLocaleString(undefined, { style: "percent" })})`
          : ""}
      </div>
      {isOverride ? (
        <div className="text-xs italic">* Budget Override Applied</div>
      ) : null}
    </div>
  );

  const budgetColour =
    !budget || budget > 0
      ? "bg-success text-white"
      : percentOfBudget > 1
        ? "bg-danger text-white"
        : "bg-secondary-600 dark:bg-secondary-100 text-white";

  const pillColour =
    category === "total" && budget === undefined
      ? total < 0
        ? "bg-danger text-white"
        : "bg-success text-white"
      : "bg-default";

  const CategoryIcon =
    category === "total" ? undefined : CategoryIcons[category];

  const categoryOnClick =
    filterBy === category || category === "total" ? null : category;

  return (
    <button onClick={() => setFilterBy(categoryOnClick)}>
      <Tooltip content={tooltipString} closeDelay={0}>
        <div
          color={category === filterBy ? "primary" : "default"}
          className={`duration-25 relative z-10 flex h-7 items-center rounded-full ${pillColour} px-3 text-xs text-foreground transition-colors-opacity sm:hover:opacity-80 ${filterBy && searchParamKey !== filterBy ? "opacity-50" : ""}`}
        >
          <div
            className={`absolute bottom-full left-0 top-0 flex items-center overflow-visible rounded-l-full ${percentOfBudget >= 0.9 ? "rounded-r-full" : ""} ${budgetColour}`}
            style={{
              width: `${Math.min(percentOfBudget * 100, 100)}%`,
              minWidth: percentOfBudget !== 0 ? "10px" : undefined,
              height: "100%",
              overflow: "hidden",
            }}
          >
            <div className="box-border flex items-center gap-2 overflow-hidden whitespace-nowrap px-3 capitalize">
              <span className="flex items-center">
                {CategoryIcon ? <CategoryIcon size="16" /> : categoryName}{" "}
                {isOverride ? (
                  <div className="self-start text-sm">*</div>
                ) : null}
              </span>
              <span className="whitespace-nowrap">{totalString}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 capitalize">
            <span className="flex items-center">
              {CategoryIcon ? <CategoryIcon size="16" /> : categoryName}{" "}
              {isOverride ? <div className="self-start text-sm">*</div> : null}
            </span>
            <span className="whitespace-nowrap">{totalString}</span>
          </div>
        </div>
      </Tooltip>
    </button>
  );
};
