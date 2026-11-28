"use client";

import { formatAsGBP } from "@/lib/currency-format";
import {
  SpendingCategory,
  SpendingCategoryWithTotal,
  stringToCategory,
  stringToCategoryWithTotal,
} from "@/lib/starling-types";
import { Progress } from "@heroui/progress";
import { Budget } from "@prisma/client";
import { useSearchParams } from "next/navigation";
import { ReactNode } from "react";
import { BudgetForm } from "./budget-form";
import { CashFlowOverview } from "./cash-flow-overview";
import { CategoryChips } from "./category-chips";

export type Totals<T extends string = SpendingCategoryWithTotal> = Record<
  SpendingCategory | T,
  number
>;
export type BudgetsWithOverride = (Budget & { isOverride?: boolean })[];

interface Props {
  totals: Totals<SpendingCategoryWithTotal>;
  budgets: BudgetsWithOverride;
  previousBudgets: Budget[];
  startDate: Date;
  offset: number;
  autoCategoriseForm: ReactNode;
}

export default function SpendingSummary({
  totals,
  budgets,
  previousBudgets,
  startDate,
  offset,
  autoCategoriseForm,
}: Props) {
  const searchParams = useSearchParams();
  const filterBy = stringToCategory(searchParams.get("filterBy") ?? "");

  return (
    <section id="spending-summary" className="text-white">
      <div className="flex flex-col gap-3">
        <CashFlowOverview budgets={budgets} offset={offset} totals={totals} />
        <div className="flex flex-wrap gap-2">
          <CategoryChips totals={totals} budgets={budgets} />
        </div>
        <BudgetPercent totals={totals} budgets={budgets} filterBy={filterBy} />
        <OverallBudgetPercent totals={totals} budgets={budgets} />
        <div className="flex items-center justify-between">
          {autoCategoriseForm}
          <BudgetForm
            budgets={budgets}
            previousBudgets={previousBudgets}
            filterBy={filterBy}
            startDate={startDate}
          />
        </div>
      </div>
    </section>
  );
}

const BudgetPercent = ({
  filterBy,
  budgets,
  totals,
}: {
  filterBy: SpendingCategory | null;
  budgets: Budget[];
  totals: Totals;
}) => {
  const category = filterBy ?? "total";

  const activeBudget = budgets.find((b) => b.category === category)?.amount;
  if (!activeBudget) return null;

  const activeTotal = (totals[category] ?? 0) / 100;

  return (
    <BudgetPercentBar
      amount={activeTotal}
      budget={activeBudget}
      label={category.toLocaleLowerCase().replaceAll("_", " ")}
    />
  );
};

const OverallBudgetPercent = ({
  totals,
  budgets,
}: {
  totals: Totals;
  budgets: Budget[];
}) => {
  const overallBudget = budgets.reduce((total, { amount }) => {
    return amount < 0 ? total + amount : total;
  }, 0);

  if (overallBudget === 0) return null;

  const totalOutOfBudget =
    budgets.reduce((total, { category, amount }) => {
      if (amount >= 0) return total;

      const parsedCategory = stringToCategoryWithTotal(category);
      const spent = parsedCategory ? totals[parsedCategory] : undefined;
      return spent ? total + spent : total;
    }, 0) / 100;

  return (
    <BudgetPercentBar
      amount={totalOutOfBudget}
      budget={overallBudget}
      label="Overall"
    />
  );
};

const BudgetPercentBar = ({
  amount,
  budget,
  label,
}: {
  amount: number;
  budget: number;
  label: string;
}) => {
  const percentColor =
    budget > 0
      ? "bg-success"
      : budget > amount
        ? "bg-danger"
        : "bg-secondary-600 dark:bg-secondary-100";

  const amountString = formatAsGBP(amount);

  const budgetString = formatAsGBP(budget);

  const barLabel = <div>{label}</div>;

  const valueLabel = (
    <div className="flex gap-2">
      <div>
        {amountString} / {budgetString}
      </div>
      <div className="font-bold">
        (
        {Math.max(0, amount / budget).toLocaleString(undefined, {
          style: "percent",
        })}
        )
      </div>
    </div>
  );

  return (
    <Progress
      value={amount}
      maxValue={budget}
      label={barLabel}
      valueLabel={valueLabel}
      classNames={{
        indicator: percentColor,
        track: "bg-default/70",
        label: "capitalize",
      }}
      showValueLabel
    />
  );
};
