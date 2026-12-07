import React from 'react';

export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  children?: React.ReactNode;
}

const SPA_INTERNAL_ROUTES = new Set(['/', '/privacy', '/terms', '/account/delete']);

export function resolveBasePrefixedHref(
  href: string,
  currentPathname: string
): string {
  if (!SPA_INTERNAL_ROUTES.has(href)) return href;
  const cleaned = (currentPathname || '/')
    .replace(/\/+$/, '')
    .replace(/\/account\/delete$/, '')
    .replace(/\/(privacy|terms)$/, '')
    .replace(/\/index\.html$/i, '');
  const basePrefix = cleaned && cleaned !== '/' ? cleaned : '';
  if (href === '/') {
    return basePrefix ? `${basePrefix}/` : '/';
  }
  return `${basePrefix}${href}`;
}

export default function Link({ href, children, className, onClick, target, ...props }: LinkProps) {
  const resolvedHref =
    typeof window !== 'undefined' && SPA_INTERNAL_ROUTES.has(href)
      ? resolveBasePrefixedHref(href, window.location.pathname)
      : href;

  return (
    <a
      href={resolvedHref}
      target={target}
      className={className}
      onClick={(e) => {
        if (onClick) onClick(e);
        if (
          !e.defaultPrevented &&
          !target &&
          !e.metaKey &&
          !e.ctrlKey &&
          !e.shiftKey &&
          !e.altKey &&
          e.button === 0 &&
          SPA_INTERNAL_ROUTES.has(href) &&
          typeof window !== 'undefined'
        ) {
          e.preventDefault();
          const targetPath = resolveBasePrefixedHref(
            href,
            window.location.pathname
          );
          if (
            window.location.pathname !== targetPath ||
            window.location.search !== ''
          ) {
            window.history.pushState({}, '', targetPath);
            window.dispatchEvent(new PopStateEvent('popstate'));
            window.scrollTo({ top: 0, behavior: 'auto' });
          }
        }
      }}
      {...props}
    >
      {children}
    </a>
  );
}

export { Link };
