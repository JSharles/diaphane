import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/shared/lib/utils"

const buttonVariants = cva(
  // DESIGN.md § 6 Bouton: rounded md, a 2px ring offset on focus, 38%
  // opacity when disabled, and one motion duration for every state. Controls
  // are Plex Sans; the monospace is kept for what the machine produces.
  // Padding follows the text (DESIGN.md § 6, after @ariakitjs): --py is set
  // in em per size, the sides are derived from it so the side space equals
  // the optical space above the capitals, and a leading or trailing icon
  // sits in a 1lh square pulled out so the gap around it equals --py. A
  // transparent border keeps every variant the same height.
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-transparent whitespace-nowrap [--px:calc(var(--py)+(1lh-1cap)/2)] px-(--px) py-(--py) [&>svg]:h-[1lh] [&>svg]:w-auto [&>svg]:aspect-square [&>svg:first-child]:ms-[calc(var(--py)-var(--px))] [&>svg:last-child]:me-[calc(var(--py)-var(--px))] transition-[color,background-color,border-color,box-shadow] duration-fast ease-out-quiet outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-[0.38] disabled:shadow-none aria-invalid:border-danger [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      typography: {
        interface: "ui-control",
        marketing: "marketing-action",
      },
      variant: {
        // Primary: the warm white on ink; the bloom is the page's only glow
        // and lives on this hover alone, never at rest.
        default:
          "bg-primary text-primary-foreground hover:bg-action-hover hover:bloom active:bg-action-active",
        // Destructive: no red fill, ever. Red text on a hairline, the tinted
        // ground only on hover.
        destructive:
          "border border-hairline bg-transparent text-danger hover:bg-danger-bg active:bg-danger-bg",
        // Secondary and outline are the same button: a surface step with a
        // hairline. Two names because shadcn callers use both.
        outline:
          "border border-hairline bg-surface-2 text-fg hover:border-hairline-strong hover:bg-surface-3 active:bg-surface-3",
        secondary:
          "border border-hairline bg-surface-2 text-fg hover:border-hairline-strong hover:bg-surface-3 active:bg-surface-3",
        // Brand: for the few actions that matter most (join the beta).
        // Near-black with a fine edge where eau and pousse turn slowly
        // around the button (globals.css brand-border). No glow: it spilt
        // out of the nav (Jean-Charles, 2026-12-12).
        brand:
          "brand-border text-eau",
        ghost: "text-fg-2 hover:bg-surface-1 hover:text-fg active:bg-surface-2",
        link: "text-fg underline-offset-4 hover:underline",
      },
      size: {
        // Heights come from --py, chosen so the boxes match the former
        // h-6 / h-8 / h-9 / h-11 at 14 px text.
        default: "[--py:0.6875em]",
        xs: "gap-1 [--py:0.3125em]",
        sm: "gap-1.5 [--py:0.5625em]",
        lg: "[--py:1em]",
        // Icon-only buttons stay square: no padding, the icon centred.
        icon: "size-9 p-0 [--py:0px] [--px:0px] [&>svg]:size-4",
        "icon-xs": "size-6 p-0 [--py:0px] [--px:0px] [&>svg]:size-3",
        "icon-sm": "size-8 p-0 [--py:0px] [--px:0px] [&>svg]:size-4",
        "icon-lg": "size-10 p-0 [--py:0px] [--px:0px] [&>svg]:size-4",
      },
    },
    defaultVariants: {
      typography: "interface",
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  typography = "interface",
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-typography={typography}
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ typography, variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
