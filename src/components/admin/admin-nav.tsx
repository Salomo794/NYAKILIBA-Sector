"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Messages } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import type { Role } from "@prisma/client";
import { adminNav } from "@/lib/site";
import { cn } from "@/lib/utils";
import { AdminIcon } from "@/components/admin/icons";

export function AdminNav({
  locale,
  messages,
  role,
  badges = {},
}: {
  locale: Locale;
  messages: Messages;
  role: Role;
  badges?: Record<string, number>;
}) {
  const pathname = usePathname();
  const items = adminNav.filter((item) => item.roles.includes(role));

  return (
    <nav aria-label={messages["admin.dashboard"]} className="space-y-1">
      {items.map((item) => {
        const href = `/${locale}${item.href}`;
        const exact = item.href === "/admin";
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={item.href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
              active
                ? "bg-brand-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-brand-50 hover:text-brand-800",
            )}
          >
            <AdminIcon name={item.href} className="shrink-0" />
            <span className="flex-1">{messages[item.labelKey]}</span>
            {badges[item.href] ? (
              <span
                className={cn(
                  "min-w-[1.5rem] rounded-full px-2 py-0.5 text-center text-xs font-bold tabular-nums",
                  active ? "bg-white text-brand-700" : "bg-brand-600 text-white",
                )}
              >
                {badges[item.href]}
                <span className="sr-only"> {messages["admin.unread"]}</span>
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
