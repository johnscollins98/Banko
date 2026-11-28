import { Button as HeroUIButton } from "@heroui/button";
import { extendVariants } from "@heroui/system";
import { glassSurfaceClassName } from "./glass-styles";

/** App-wide HeroUI button with an opt-in glass treatment. */
export const Button = extendVariants(HeroUIButton, {
  variants: {
    variant: {
      glass:
        `${glassSurfaceClassName} hover:bg-foreground-200/70 dark:hover:bg-background/40`,
    },
  },
});
