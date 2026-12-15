"use client";

import { ChevronDown, LayoutGrid, LogOut, Settings, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { DiaphaneLogo } from "@/shared/components/diaphane-mark";
import type { User } from "schemas";
import { useLogout } from "@/features/auth/hooks";
import { Link } from "@/i18n/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { bandsPath } from "@/shared/lib/bands";

function initials(user: User) {
  return `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase();
}

// The brand bands, as on the home header and the login panel, at the size
// of the menu's head.
const BANDS = bandsPath(600, 120, 10, 100);

// Radii are concentric (DESIGN.md § 5): the menu is rounded-xl (12px) with
// 6px of padding, so what sits inside it is 6px (rounded-md).
const ITEM =
  "gap-3 rounded-md px-2.5 py-2 text-[0.9375rem] text-fg-2 focus:bg-surface-2 focus:text-fg [&_svg]:size-4 [&_svg]:text-fg-3";

export function TopNav({ user }: { user: User }) {
  const logout = useLogout();
  const t = useTranslations("TopNav");
  const fullName = `${user.firstName} ${user.lastName}`.trim();

  return (
    // DESIGN.md § 6 Navigation: the ground itself, a hairline below, no
    // blur, the compact logo, one colour on dark (Lait), two on paper.
    <header className="flex h-14 items-center justify-between border-b border-hairline px-4 sm:px-6">
      <Link href="/home" className="flex items-center gap-2 text-foreground">
        <DiaphaneLogo format="compact" className="h-5 w-auto" />
      </Link>

      <DropdownMenu>
        <DropdownMenuTrigger className="group flex items-center gap-2 rounded-full py-1 ps-1 pe-2.5 transition-colors duration-fast outline-none hover:bg-surface-1 focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-surface-1">
          <Avatar className="size-7">
            {user.image ? <AvatarImage src={user.image} alt="" className="object-cover" /> : null}
            <AvatarFallback className="bg-brume text-[0.6875rem] font-medium text-cobalt">
              {initials(user)}
            </AvatarFallback>
          </Avatar>
          <span className="hidden max-w-48 truncate text-[0.9375rem] text-fg-2 sm:inline">
            {fullName}
          </span>
          <ChevronDown
            aria-hidden="true"
            className="size-3.5 text-fg-3 transition-transform duration-fast group-data-[state=open]:rotate-180"
          />
        </DropdownMenuTrigger>

        {/* The account menu (2026-12-15): who is signed in, presented as on
            their card (brand bands, portrait, name, role), then the places,
            then signing out, set apart. */}
        <DropdownMenuContent
          side="bottom"
          align="end"
          sideOffset={8}
          className="w-72 rounded-xl p-1.5 shadow-[0_16px_40px_-16px_rgb(0_0_0/0.35)]"
        >
          <div className="mb-1.5 overflow-hidden rounded-md border border-hairline">
            <div data-theme="cobalt" className="relative h-12 bg-background">
              <svg
                viewBox="0 0 600 120"
                preserveAspectRatio="xMaxYMid slice"
                aria-hidden="true"
                className="absolute inset-0 size-full"
              >
                <path d={BANDS} fill="var(--brand-cobalt-2)" />
              </svg>
            </div>
            <div className="flex flex-col gap-2 px-3 pb-3">
              <Avatar className="-mt-6 size-12 ring-4 ring-popover">
                {user.image ? (
                  <AvatarImage src={user.image} alt="" className="object-cover" />
                ) : null}
                <AvatarFallback className="bg-brume text-sm font-medium text-cobalt">
                  {initials(user)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate font-serif text-lg leading-tight">{fullName}</p>
                <p className="mt-0.5 truncate text-sm text-fg-3">{user.email}</p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="rounded-full bg-brume px-2 py-0.5 font-medium text-cobalt">
                  {user.accountKind === "developer" ? t("developer") : t("client")}
                </span>
                {user.roleTitle ? (
                  <span className="min-w-0 truncate text-fg-3">{user.roleTitle}</span>
                ) : null}
              </div>
            </div>
          </div>

          <DropdownMenuGroup>
            <DropdownMenuItem asChild className={ITEM}>
              <Link href="/home">
                <LayoutGrid aria-hidden="true" />
                {t("projects")}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className={ITEM}>
              <Link href="/profile">
                <UserRound aria-hidden="true" />
                {t("profile")}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className={ITEM}>
              <Link href="/settings">
                <Settings aria-hidden="true" />
                {t("settings")}
              </Link>
            </DropdownMenuItem>
          </DropdownMenuGroup>

          <DropdownMenuSeparator className="-mx-1.5 my-1.5 bg-hairline" />

          <DropdownMenuItem onSelect={() => logout.mutate()} className={ITEM}>
            <LogOut aria-hidden="true" />
            {t("logout")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
