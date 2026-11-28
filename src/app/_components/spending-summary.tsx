"use client";

import { formatAsGBP } from "@/lib/currency-format";
import {
  SpendingCategory,
  stringToCategory,
  stringToCategoryWithTotal,
} from "@/lib/starling-types";
import { Progress } from "@heroui/progress";
import { Budget } from "@prisma/client";
import { useSearchParams } from "next/navigation";
import { ReactNode } from "react";
import {
  BudgetsWithOverride,
  Totals,
  useMainPageContext,
} from "../_contexts/main-page-context";
import { BudgetForm } from "./budget-form";
import { CashFlowOverview } from "./cash-flow-overview";
import { CategoryChips } from "./category-chips";

interface Props {
  previousBudgets: Budget[];
  autoCategoriseForm: ReactNode;
}

export default function SpendingSummary({
  previousBudgets,
  autoCategoriseForm,
}: Props) {
  const { totals, budgets, offsetNum, startDate } = useMainPageContext();

  const budgetList = Object.values(budgets);
  const searchParams = useSearchParams();
  const filterBy = stringToCategory(searchParams.get("filterBy") ?? "");

  return (
    <section id="spending-summary" className="text-white">
      <div className="flex flex-col gap-3">
        <CashFlowOverview
          budgetList={budgetList}
          offset={offsetNum}
          totals={totals}
        />
        <div className="flex flex-wrap gap-2">
          <CategoryChips />
        </div>
        <BudgetPercent totals={totals} budgets={budgets} filterBy={filterBy} />
        <OverallBudgetPercent totals={totals} budgetList={budgetList} />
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
  budgets: BudgetsWithOverride;
  totals: Totals;
}) => {
  const category = filterBy ?? "total";

  const activeBudget = budgets[category]?.amount;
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
  budgetList,
}: {
  totals: Totals;
  budgetList: Budget[];
}) => {
  const overallBudget = budgetList.reduce((total, { amount }) => {
    return amount < 0 ? total + amount : total;
  }, 0);

  if (overallBudget === 0) return null;

  const totalOutOfBudget =
    budgetList.reduce((total, { category, amount }) => {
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
