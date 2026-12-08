import type { ReactNode } from 'react';

import { AppSidebar, AppTopbar, type NavId } from '@/layouts/app-sidebar';

// Back-office shell (`UI.shell`, frames 04.1, 03.5): the 236px sidebar and a content column padded
// 24/32/32/32 with 20px between blocks. There is no top bar on desktop: pages open with `<PageHeader>`.
// Designed at 1440; below `lg` the sidebar becomes a drawer behind `AppTopbar` and the padding shrinks.
// A page may pass `active` through `Page.layout = { active: 'menu' }`.
export default function AppLayout({ children, active }: { children: ReactNode; active?: NavId }) {
    return (
        <div className="flex min-h-svh bg-background text-foreground max-lg:flex-col">
            <AppSidebar active={active} />
            <AppTopbar active={active} />
            <main className="flex min-w-0 flex-1 flex-col gap-5 px-4 pt-5 pb-6 sm:px-6 lg:px-8 lg:pt-6 lg:pb-8">
                {children}
            </main>
        </div>
    );
}
