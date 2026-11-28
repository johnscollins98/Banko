import {
  SpendingCategory,
  SpendingCategoryWithTotal,
  stringToCategory,
} from "@/lib/starling-types";
import getUserAccount from "@/lib/user";
import { Divider } from "@heroui/react";
import { Budget } from "@prisma/client";
import { Totals } from "../_contexts/main-page-context";
import { BalanceDisplay } from "./balance-display";

export const calculateRemainingSpend = (
  budgetList: Budget[],
  totals: Totals<SpendingCategory>,
) => {
  return budgetList.reduce((bal, { category, amount }) => {
    const budgetPennies = amount * 100;
    const parsedCategory = stringToCategory(category);
    const totalSpendEarned = parsedCategory
      ? totals[parsedCategory]
      : undefined;

    if (totalSpendEarned === undefined) {
      return bal + budgetPennies;
    }

    const remainingBalance = budgetPennies - totalSpendEarned;
    const clampedRemainingBalance =
      amount > 0
        ? Math.max(0, remainingBalance)
        : Math.min(0, remainingBalance);

    return bal + clampedRemainingBalance;
  }, 0);
};

export const BalanceOverview = async ({
  totals,
  budgetList,
  offset,
}: {
  totals: Totals<SpendingCategoryWithTotal | "upcoming">;
  budgetList: Budget[];
  offset: number;
}) => {
  if (offset !== 0) return null;

  const { starling, accountId } = await getUserAccount();
  const balance = await starling.getBalance(accountId);

  const balancePennies = balance.effectiveBalance.minorUnits;

  const remainingBudgetSpend = calculateRemainingSpend(budgetList, totals);

  const balanceAfterBudget =
    balancePennies + totals.upcoming + remainingBudgetSpend;

  return (
    <div className="flex items-center justify-between rounded-lg bg-secondary-600 px-4 py-3 text-white dark:bg-secondary-100">
      <BalanceDisplay
        amount={balancePennies / 100}
        label="Balance"
        tooltip="Current balance in the bank."
      />
      <Divider
        orientation="vertical"
        className="mx-2 h-auto self-stretch bg-gray-400 dark:bg-gray-400"
      />
      <BalanceDisplay
        amount={balanceAfterBudget / 100}
        label="After Budget"
        tooltip="Balance you would have if you spent your remaining budget."
      />
    </div>
  );
};
