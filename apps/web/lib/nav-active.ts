import { isPublishedBlogPostHref } from "./nav-links";

/** Whether a marketing nav destination matches the current App Router path. */
export function marketingNavHrefIsActive(pathname: string, href: string): boolean {
  const path = pathname.split("?")[0].split("#")[0];

  if (href === "/sign-pairs") {
    return path === "/sign-pairs" || path.startsWith("/sign-pairs/");
  }
  if (href === "/blog") {
    return path === "/blog" || path.startsWith("/blog/") || isPublishedBlogPostHref(path);
  }
  if (href === "/chart") {
    return path === "/chart";
  }
  if (href === "/chart/compare") {
    return path === "/chart/compare";
  }

  return path === href;
}