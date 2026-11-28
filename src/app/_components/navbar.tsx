"use client";

import { Spinner, Tooltip } from "@heroui/react";
import { signOut } from "next-auth/react";
import { ReactNode, startTransition, useOptimistic } from "react";
import { MdHome, MdLogout, MdSettings } from "react-icons/md";
import { ButtonLink } from "./button-link";
import { Button } from "./button";
import { glassCapsuleClassName } from "./glass-styles";

export default function Navbar({
  showSettings = false,
  showHome = false,
  rhs,
  children,
  mobileBottomBar,
  mobileBottomBarIsButton = false,
  isTopLevelBar = true,
  backgroundClassName = "transparent",
  dividerClassName = "border-divider md:border-b md:shadow-sm",
}: {
  showSettings?: boolean;
  showHome?: boolean;
  rhs?: ReactNode;
  children?: ReactNode;
  mobileBottomBar?: ReactNode;
  mobileBottomBarIsButton?: boolean;
  isTopLevelBar?: boolean;
  backgroundClassName?: string;
  dividerClassName?: string;
}) {
  const navbarPaddingClassName = getNavbarPaddingClassName({
    mobileBottomBar: Boolean(mobileBottomBar),
    isTopLevelBar, // top level bar needs safe area padding on desktop, but not the inner bar
  });

  return (
    <div
      className={`${navbarPaddingClassName} ${backgroundClassName} ${dividerClassName}`}
    >
      <div
        className={`items-center justify-between ${mobileBottomBar ? "hidden md:flex" : "flex"}`}
      >
        <div className="flex gap-2">
          <LogoutButton iconSize={20} />
          {showHome && (
            <HomeButton iconSize={20} />
          )}
          {showSettings && (
            <SettingsButton
              iconSize={20}
            />
          )}
        </div>
        {rhs}
      </div>
      {children}
      {mobileBottomBar ? (
        <div
          className="pl-safe pr-safe fixed inset-x-0 bottom-0 z-50 flex items-center justify-center gap-2 pt-2 md:hidden"
          style={{
            paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))",
          }}
        >
          <LogoutButton iconSize={20} />
          {mobileBottomBarIsButton ? (
            mobileBottomBar
          ) : (
            <div className={`h-10 flex-none ${glassCapsuleClassName}`}>
              {mobileBottomBar}
            </div>
          )}
          {showSettings && (
            <SettingsButton
              iconSize={20}
            />
          )}
          {showHome && (
            <HomeButton iconSize={20} />
          )}
        </div>
      ) : null}
    </div>
  );
}

const getNavbarPaddingClassName = ({
  mobileBottomBar,
  isTopLevelBar,
}: {
  mobileBottomBar: boolean;
  isTopLevelBar: boolean;
}) => {
  if (!mobileBottomBar) return "pt-safe pl-safe pr-safe";

  const verticalPadding = isTopLevelBar ? "md:pt-2 md:pb-2" : "md:pt-0 md:pb-2";

  const horizontalPadding = isTopLevelBar
    ? "md:pl-safe md:pr-safe"
    : "md:pl-0 md:pr-0";

  return `${verticalPadding} ${horizontalPadding}`;
};

const LogoutButton = ({ iconSize }: { iconSize?: number } = {}) => {
  const [loggingOut, setLoggingOut] = useOptimistic(false);
  const logoutHandler = () => {
    startTransition(async () => {
      setLoggingOut(true);
      await signOut();
    });
  };
  return (
    <Tooltip content="Log out">
      <Button
        size="sm"
        href="/api/auth/signout"
        onPress={logoutHandler}
        variant="glass"
        className="!h-10 !w-10 !min-w-10 !p-0"
        aria-label="Log out"
        isDisabled={loggingOut}
      >
        {loggingOut ? <Spinner size="sm" /> : <MdLogout size={iconSize} />}
      </Button>
    </Tooltip>
  );
};

const HomeButton = ({ iconSize }: { iconSize?: number } = {}) => {
  return (
    <Tooltip content="Home">
      <ButtonLink
        href="/"
        size="sm"
        variant="glass"
        className="!h-10 !w-10 !min-w-10 !p-0"
        prefetch
        aria-label="Home"
      >
        <MdHome size={iconSize} />
      </ButtonLink>
    </Tooltip>
  );
};

const SettingsButton = ({ iconSize }: { iconSize?: number } = {}) => {
  return (
    <Tooltip content="Settings">
      <ButtonLink
        href="/settings"
        size="sm"
        variant="glass"
        className="!h-10 !w-10 !min-w-10 !p-0"
        prefetch
        aria-label="Settings"
      >
        <MdSettings size={iconSize} />
      </ButtonLink>
    </Tooltip>
  );
};
