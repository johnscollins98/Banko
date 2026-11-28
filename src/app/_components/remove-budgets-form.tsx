"use client";

import { removeAllBudgetsForCategory } from "@/lib/actions/set-budget";
import { stringToCategory } from "@/lib/starling-types";
import { useState } from "react";
import { Button } from "./button";
import { formatCategoryString } from "./category-select";
import ConfirmationModal from "./confirmation-modal";

interface RemoveBudgetsFormProps {
  categoryString: string;
  numBudgets: number;
}

export const RemoveBudgetsForm = ({
  categoryString,
  numBudgets,
}: RemoveBudgetsFormProps) => {
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (numBudgets === 0) {
    return null;
  }

  const category = stringToCategory(categoryString);
  if (!category) {
    return null;
  }

  return (
    <>
      <Button color="danger" onClick={() => setConfirmOpen(true)}>
        <span>
          Remove All <b>{formatCategoryString(categoryString)}</b> Budgets
        </span>
      </Button>
      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={async () => {
          await removeAllBudgetsForCategory({ category });
          setConfirmOpen(false);
        }}
        categoryString={formatCategoryString(categoryString)}
      />
    </>
  );
};

const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  categoryString,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  categoryString: string;
}) => {
  return (
    <ConfirmationModal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <span>
          Remove All <b>{categoryString}</b> Budgets?
        </span>
      }
      description={
        <>
          <p>
            Permanently delete all recurring budgets and monthly overrides for{" "}
            <b>{categoryString}</b>.
          </p>
          <p>This cannot be undone.</p>
        </>
      }
      confirmLabel="Remove All History"
      onConfirm={onConfirm}
      danger
    />
  );
};
