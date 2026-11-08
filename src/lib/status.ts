export function badgeClassForStatus(status: string): string {
  switch (status) {
    case "DONE":
    case "ARCHIVED":
      return "badge-slate";
    case "IN_PROGRESS":
      return "badge-blue";
    case "RECEIVED":
    case "NEW":
      return "badge-yellow";
    case "READ":
      return "badge-green";
    default:
      return "badge-slate";
  }
}
