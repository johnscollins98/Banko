import { cn } from "@heroui/react";
import Link from "next/link";
import { ComponentProps, ReactNode } from "react";
import { Button } from "./button";
import { LinkStatusLoader } from "./link-status-loader";

type Props = Omit<ComponentProps<typeof Button>, "children" | "href"> & {
  href: string;
  prefetch?: ComponentProps<typeof Link>["prefetch"];
  children: ReactNode;
  showLoader?: boolean;
};

export const ButtonLink = ({
  children,
  showLoader = true,
  className,
  ...props
}: Props) => {
  return (
    <Button as={Link} className={cn("w-9 min-w-9", className)} {...props}>
      {showLoader ? <LinkStatusLoader>{children}</LinkStatusLoader> : children}
    </Button>
  );
};
