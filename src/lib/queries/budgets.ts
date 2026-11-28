import { unstable_cache } from "next/cache";
import { db } from "../db";
import { SpendingCategoryWithTotal } from "../starling-types";

export const getAllBudgetsForUserAndCategory = async (
  userId: string,
  category: SpendingCategoryWithTotal,
) => {
  const budgets = await db.budget.findMany({
    where: { userId: userId, category: category },
  });

  const overrides = await db.budgetOverride.findMany({
    where: { userId: userId, category: category },
  });

  const overridesWithFlag = overrides.map((o) => ({ ...o, isOverride: true }));

  return [...budgets, ...overridesWithFlag].sort(
    (a, b) => b.date.getTime() - a.date.getTime(),
  );
};

export const getAllBudgetsForUserAndCategoryCached = unstable_cache(
  getAllBudgetsForUserAndCategory,
  undefined,
  { tags: ["budget", "budgetOverride"], revalidate: 300 },
);

export const getDefaultBudgetsForUser = (userId: string, startDate: Date) => {
  return db.budget.findMany({
    where: { userId: userId, date: { lte: startDate } },
    orderBy: { date: "desc" },
    distinct: ["category"],
  });
};

export const getPreviousBudgetsForUser = (userId: string, startDate: Date) => {
  return db.budget.findMany({
    where: { userId, date: { lt: startDate } },
    orderBy: { date: "desc" },
  });
};

export const getPreviousBudgetsForUserCached = unstable_cache(
  getPreviousBudgetsForUser,
  undefined,
  { tags: ["budget"], revalidate: 3600 },
);

export const getDefaultBudgetsForUserCached = unstable_cache(
  getDefaultBudgetsForUser,
  undefined,
  { tags: ["budget"], revalidate: 3600 },
);

export const getBudgetOverridesForUser = (userId: string, startDate: Date) => {
  return db.budgetOverride.findMany({
    where: { userId: userId, date: startDate },
  });
};

export const getBudgetOverridesForUserCached = unstable_cache(
  getBudgetOverridesForUser,
  undefined,
  { tags: ["budgetOverride"], revalidate: 3600 },
);
