"use client";

import { orderCategoriesByPopularity } from "@/lib/ordered-categories";
import { stringToCategory, Transactions } from "@/lib/starling-types";
import { cn, Input } from "@heroui/react";
import debounce from "lodash.debounce";
import { useSearchParams } from "next/navigation";
import { Ref, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FaSearch } from "react-icons/fa";
import { Button } from "./button";
import { CategoryChips } from "./category-chips";
import TransactionFeedDrawer from "./transaction-feed-drawer";
import TransactionFeedList from "./transaction-feed-list";

interface Props {
  feedItems: Transactions["feedItems"];
  settleUpProfile: { settleUpLink: string; status: string };
  settleUpOverride: string | null;
}

type FeedItemGroups = Record<
  string,
  { total: number; items: Transactions["feedItems"] }
>;

export const TransactionFeed = ({
  feedItems,
  settleUpProfile,
  settleUpOverride,
}: Props) => {
  const searchParams = useSearchParams();
  const category = stringToCategory(searchParams.get("filterBy") ?? "");

  const [textFilter, setTextFilter] = useState("");
  const [textFilterShown, setTextFilterShown] = useState(false);

  const categoryFilter = useMemo(() => {
    if (!category) return feedItems;
    return feedItems.filter((i) => i.spendingCategory === category);
  }, [category, feedItems]);

  const filteredItems = useMemo(() => {
    if (!textFilter) return categoryFilter;
    const textFilterLower = textFilter.toLowerCase();
    return categoryFilter.filter(
      (i) =>
        i.reference?.toLowerCase()?.includes(textFilterLower) ||
        i.counterPartyName?.toLowerCase()?.includes(textFilterLower) ||
        i.spendingCategory?.toLowerCase()?.includes(textFilterLower),
    );
  }, [categoryFilter, textFilter]);

  const groupedByDay = useMemo(
    () =>
      filteredItems.reduce((groups, item) => {
        const date = new Date(item.transactionTime);
        const day = date.toLocaleDateString(undefined, { dateStyle: "long" });

        const itemsForDay = groups[day] ?? { total: 0, items: [] };

        const toAdd =
          item.direction === "IN"
            ? (item.amount.minorUnits / 100) * -1
            : item.amount.minorUnits / 100;
        const total = itemsForDay.total + toAdd;
        const items = [...itemsForDay.items, item];

        return { ...groups, [day]: { ...itemsForDay, total, items } };
      }, {} as FeedItemGroups),
    [filteredItems],
  );

  const categories = orderCategoriesByPopularity(feedItems);

  const debouncedFilterChange = useMemo(() => {
    return debounce(setTextFilter, 300);
  }, []);

  useEffect(() => {
    return () => debouncedFilterChange.cancel();
  });

  const searchBarRef = useRef<HTMLInputElement | null>(null);

  const toggleSearchBar = useCallback(() => {
    setTextFilterShown(!textFilterShown);
    if (!textFilterShown && searchBarRef.current) {
      searchBarRef.current.focus();
    }
  }, [textFilterShown]);

  const searchBar = useCallback(
    (className?: string, ref?: Ref<HTMLInputElement | null>) => (
      <Input
        onValueChange={debouncedFilterChange}
        variant="bordered"
        defaultValue={textFilter}
        placeholder="Filter..."
        startContent={<FaSearch className="text-foreground-500" />}
        size="lg"
        className={className}
        isClearable
        ref={ref}
        onClear={() => debouncedFilterChange("")}
      />
    ),
    [debouncedFilterChange, textFilter],
  );

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <TransactionFeedDrawer>
        {(isExpanded, isLoading) => (
          <>
            <div
              className={cn(
                "flex flex-col gap-2 overflow-hidden transition-all duration-200 ease-in-out",
                isExpanded && !isLoading ? "max-h-40" : "max-h-0",
              )}
            >
              <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                <Button
                  variant="glass"
                  isIconOnly
                  size="sm"
                  onPress={toggleSearchBar}
                >
                  <FaSearch />
                </Button>
                <CategoryChips />
              </div>
              {searchBar(
                cn(
                  "overflow-hidden transition-all duration-150",
                  textFilterShown ? "max-h-40" : "max-h-0",
                ),
                searchBarRef,
              )}
            </div>
            <TransactionFeedList
              feedItems={filteredItems}
              groupedByDay={groupedByDay}
              categories={categories}
              settleUpProfile={settleUpProfile}
              settleUpOverride={settleUpOverride}
              emptyIconSize={64}
              className="flex flex-col gap-3 pb-4"
            />
          </>
        )}
      </TransactionFeedDrawer>
      <div className="hidden min-h-0 flex-1 flex-col gap-3 overflow-y-auto md:flex">
        {searchBar()}
        <TransactionFeedList
          feedItems={filteredItems}
          groupedByDay={groupedByDay}
          categories={categories}
          settleUpProfile={settleUpProfile}
          settleUpOverride={settleUpOverride}
          emptyIconSize={100}
          emptyStateClassName="flex-1"
          className="flex flex-1 flex-col gap-3"
        />
      </div>
    </div>
  );
};
