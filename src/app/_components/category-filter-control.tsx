import { SpendingCategory } from "@/lib/starling-types";
import { Button, Input } from "@heroui/react";
import { useState } from "react";

export const CategoryFilterControl = <
  TSpendingCategory extends SpendingCategory,
>({
  onSelectCategory,
  orderedCategories,
  autoFocus = false,
}: {
  onSelectCategory: (category: TSpendingCategory) => void;
  orderedCategories: TSpendingCategory[];
  autoFocus?: boolean;
}) => {
  const [categoryFilter, setCategoryFilter] = useState("");

  const filteredCategories = orderedCategories.filter((category) =>
    category.toLowerCase().includes(categoryFilter.toLowerCase()),
  );

  return (
    <>
      <Input
        label="Filter"
        value={categoryFilter}
        size="lg"
        onChange={(e) => setCategoryFilter(e.target.value)}
        autoFocus={autoFocus}
      />
      <div className="h-dvh max-h-72">
        {filteredCategories.map((c) => (
          <Button
            className="my-1 capitalize"
            variant="light"
            fullWidth
            key={c}
            onPress={() => onSelectCategory(c)}
          >
            {c.replaceAll("_", " ").toLocaleLowerCase()}
          </Button>
        ))}
      </div>
    </>
  );
};
