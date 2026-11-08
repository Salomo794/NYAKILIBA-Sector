"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Messages } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import type { Role } from "@prisma/client";
import { adminNav } from "@/lib/site";
import { cn } from "@/lib/utils";

export function AdminNav({
  locale,
  messages,
  role,
}: {
  locale: Locale;
  messages: Messages;
  role: Role;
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
                ? "bg-pink-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-pink-50 hover:text-pink-800",
            )}
          >
            {messages[item.labelKey]}
          </Link>
        );
      })}
    </nav>
  );
}
