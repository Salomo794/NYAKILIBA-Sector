import type { SVGProps } from "react";

const PATHS: Record<string, string> = {
  "/admin": "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  "/admin/news":
    "M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2V4zM18 8h2v10a2 2 0 0 1-2 2M8 8h7M8 12h7M8 16h4",
  "/admin/events":
    "M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z",
  "/admin/gallery": "M4 5h16v14H4zM4 16l4-4 4 4 3-3 5 5M9 9.5h.01",
  "/admin/leaders":
    "M16 19v-1a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v1M10 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM20 19v-1a3 3 0 0 0-2-2.8M16 5.2a3 3 0 0 1 0 5.6",
  "/admin/services": "M4 8h16v11H4zM9 8V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M4 13h16",
  "/admin/contacts":
    "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1z",
  "/admin/messages": "M4 6h16v12H4zM4 7l8 6 8-6",
  "/admin/requests":
    "M9 4h6v3H9zM7 5H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-1M9 12h6M9 16h4",
  "/admin/users": "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20a8 8 0 0 1 16 0",
  "/admin/settings": "M4 7h10M18 7h2M4 17h2M10 17h10M14 5v4M6 15v4",
  plus: "M12 5v14M5 12h14",
};

export function AdminIcon({
  name,
  ...props
}: { name: string } & Omit<SVGProps<SVGSVGElement>, "name">) {
  const d = PATHS[name] ?? PATHS["/admin"];
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      width={20}
      height={20}
      {...props}
    >
      <path d={d} />
    </svg>
  );
}
