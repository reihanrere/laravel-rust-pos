import type * as React from 'react';
import { Link } from '@inertiajs/react';

import { focusRing } from '@/lib/focus';
import { cn } from '@/lib/utils';

export type Crumb = { label: string; href?: string };

// Page header from `UI.shell` (frames 04.1, 03.5): optional breadcrumb, 26px title, 14px subtitle, actions on the right.
export function PageHeader({
    title,
    subtitle,
    crumbs,
    actions,
    className,
}: {
    title: React.ReactNode;
    subtitle?: React.ReactNode;
    crumbs?: Crumb[];
    actions?: React.ReactNode;
    className?: string;
}) {
    return (
        <header
            data-slot="page-header"
            className={cn('flex flex-wrap items-end justify-between gap-x-4 gap-y-3', className)}
        >
            <div className="flex min-w-0 flex-col gap-1">
                {crumbs && crumbs.length > 0 && (
                    <nav
                        aria-label="Breadcrumb"
                        className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
                    >
                        {crumbs.map((crumb, index) => (
                            <span key={crumb.label} className="flex items-center gap-1.5">
                                {index > 0 && <span className="font-normal text-faint-foreground">/</span>}
                                {crumb.href ? (
                                    <Link
                                        href={crumb.href}
                                        className={cn('rounded-xs hover:text-foreground', focusRing)}
                                    >
                                        {crumb.label}
                                    </Link>
                                ) : (
                                    <span aria-current={index === crumbs.length - 1 ? 'page' : undefined}>
                                        {crumb.label}
                                    </span>
                                )}
                            </span>
                        ))}
                    </nav>
                )}
                <h1 className="text-title font-bold max-sm:text-2xl">{title}</h1>
                {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </header>
    );
}
