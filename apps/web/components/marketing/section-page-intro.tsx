import Link from "next/link";

export type SectionPageBreadcrumb = { label: string; href?: string };

interface Props {
  title: string;
  lede: string;
  /** When set, replaces the default Galaxia / title breadcrumb trail. */
  breadcrumbs?: readonly SectionPageBreadcrumb[];
}

/**
 * Shared page header for the standalone routes carved out of former
 * homepage anchor sections (#shift → /why-galaxia, #generations →
 * /generations, #vela → /meet-vela, #trust → /security, #pricing →
 * /pricing). A same-page anchor section only ever needed an eyebrow + <h2>
 * (still true on `/` itself, where the page's one real <h1> lives in
 * <Hero>) — a standalone page needs its own <h1> and a way back to the
 * site, which is what this adds ahead of the reused section component.
 */
export function SectionPageIntro({ title, lede, breadcrumbs }: Props) {
  return (
    <header className="container section-page-intro">
      <nav aria-label="Breadcrumb" className="section-page-breadcrumb">
        {breadcrumbs ? (
          breadcrumbs.map((crumb, index) => (
            <span key={`${crumb.label}-${index}`} style={{ display: "contents" }}>
              {index > 0 ? <span aria-hidden="true">/</span> : null}
              {crumb.href ? (
                <Link href={crumb.href as never}>{crumb.label}</Link>
              ) : (
                <span aria-current="page">{crumb.label}</span>
              )}
            </span>
          ))
        ) : (
          <>
            <Link href="/">Galaxia</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{title}</span>
          </>
        )}
      </nav>
      <h1 className="section-page-h1">{title}</h1>
      <p className="lede section-page-lede">{lede}</p>
    </header>
  );
}
