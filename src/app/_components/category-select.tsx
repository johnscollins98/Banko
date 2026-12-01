"use client";

import {
  SPENDING_CATEGORIES_WITH_TOTAL,
  SpendingCategory,
  SpendingCategoryWithTotal,
  stringToCategoryWithTotal,
} from "@/lib/starling-types";
import { Autocomplete, AutocompleteItem } from "@heroui/autocomplete";
import { ModalBody, ModalContent, ModalHeader } from "@heroui/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FaCaretDown } from "react-icons/fa";
import { Button } from "./button";
import { CategoryFilterControl } from "./category-filter-control";
import SafeModal from "./safe-modal";

export const formatCategoryString = (c: string) =>
  c
    .toLocaleLowerCase()
    .replaceAll("_", " ")
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

export const CategorySelect = ({
  value,
  className = "mb-4",
  compact = false,
}: {
  value?: string;
  className?: string;
  compact?: boolean;
}) => {
  const router = useRouter();

  const options = SPENDING_CATEGORIES_WITH_TOTAL;

  const onSelectCategory = (category: string) => {
    router.push(`/budgets?category=${category}`);
  };

  if (compact) {
    return (
      <CategoryDialog
        categories={options.map((c) => c)}
        category={stringToCategoryWithTotal(value ?? "total") ?? "total"}
        onSetCategory={onSelectCategory}
      />
    );
  }

  return (
    <div className={className}>
      <Autocomplete
        label="Category"
        size={compact ? "sm" : "lg"}
        variant={compact ? "flat" : "bordered"}
        classNames={
          compact
            ? {
                base: "[&_[data-slot=input-wrapper]]:!bg-transparent [&_[data-slot=input-wrapper]]:!shadow-none [&_[data-slot=input-wrapper]]:!border-0 [&_[data-slot=input]]:!text-foreground",
              }
            : undefined
        }
        selectedKey={value ?? "total"}
        defaultItems={options.map((c) => ({
          label: formatCategoryString(c),
          value: c,
        }))}
        onSelectionChange={(v) => onSelectCategory(v as string)}
      >
        {(item) => (
          <AutocompleteItem key={item.value}>{item.label}</AutocompleteItem>
        )}
      </Autocomplete>
    </div>
  );
};

const CategoryDialog = ({
  category,
  categories,
  onSetCategory,
}: {
  category?: SpendingCategoryWithTotal;
  categories: SpendingCategoryWithTotal[];
  onSetCategory: (category: SpendingCategoryWithTotal) => void;
}) => {
  const [open, setOpen] = useState(false);

  const handleSetCategory = (category: SpendingCategoryWithTotal) => {
    onSetCategory(category);
    setOpen(false);
  };

  return (
    <>
      <Button
        onPress={() => setOpen(true)}
        variant="glass"
        className="flex min-w-48 justify-between"
      >
        <span>
          {category ? formatCategoryString(category) : "Select Category"}
        </span>
        <span>
          <FaCaretDown />
        </span>
      </Button>
      <SafeModal
        isOpen={open}
        onClose={() => setOpen(false)}
        size="sm"
        scrollBehavior="inside"
      >
        <ModalContent>
          <ModalHeader>Select Category</ModalHeader>
          <ModalBody>
            <CategoryFilterControl
              onSelectCategory={handleSetCategory}
              orderedCategories={categories as SpendingCategory[]}
              autoFocus
            />
          </ModalBody>
        </ModalContent>
      </SafeModal>
    </>
  );
};

export default CategorySelect;
