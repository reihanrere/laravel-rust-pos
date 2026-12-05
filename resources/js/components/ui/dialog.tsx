import * as React from 'react';
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { XIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// Layout follows `UI.dialog` in personal-docs/design/generator/ui.py (frames 04.7, 03.4, 11.3):
// 480px wide, 10px radius, 140px from the top (not centred), header 20/20/16/24, body 4/24/20/24,
// footer 14/24 on the page background.

function Dialog({ ...props }: DialogPrimitive.Root.Props) {
    return <DialogPrimitive.Root data-slot="dialog" {...props} />;
}

function DialogTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
    return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

function DialogPortal({ ...props }: DialogPrimitive.Portal.Props) {
    return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />;
}

function DialogClose({ ...props }: DialogPrimitive.Close.Props) {
    return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

const overlayClassName =
    'fixed inset-0 isolate z-50 bg-scrim duration-100 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0';

const popupClassName =
    'fixed top-35 left-1/2 z-50 flex max-h-[calc(100%-11rem)] w-full max-w-[calc(100%-2rem)] -translate-x-1/2 flex-col overflow-y-auto rounded-2xl bg-card text-sm text-card-foreground shadow-dialog duration-100 outline-none sm:max-w-120 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95';

function DialogOverlay({ className, ...props }: DialogPrimitive.Backdrop.Props) {
    return (
        <DialogPrimitive.Backdrop data-slot="dialog-overlay" className={cn(overlayClassName, className)} {...props} />
    );
}

function DialogContent({
    className,
    children,
    showCloseButton = true,
    ...props
}: DialogPrimitive.Popup.Props & {
    showCloseButton?: boolean;
}) {
    return (
        <DialogPortal>
            <DialogOverlay />
            <DialogPrimitive.Popup data-slot="dialog-content" className={cn(popupClassName, className)} {...props}>
                {children}
                {showCloseButton && (
                    <DialogPrimitive.Close
                        data-slot="dialog-close"
                        render={<Button variant="ghost" className="absolute top-5 right-5" size="icon-sm" />}
                    >
                        <XIcon />
                        <span className="sr-only">Tutup</span>
                    </DialogPrimitive.Close>
                )}
            </DialogPrimitive.Popup>
        </DialogPortal>
    );
}

const headerClassName = 'grid gap-x-3 gap-y-1 pt-5 pr-15.5 pb-4 pl-6 has-data-[slot=dialog-icon]:grid-cols-[auto_1fr]';

function DialogHeader({ className, ...props }: React.ComponentProps<'div'>) {
    return <div data-slot="dialog-header" className={cn(headerClassName, className)} {...props} />;
}

// The 36px round glyph left of a dialog title: accent for neutral actions, destructive for deletes.
function DialogIcon({
    className,
    tone = 'accent',
    ...props
}: React.ComponentProps<'div'> & { tone?: 'accent' | 'danger' }) {
    return (
        <div
            data-slot="dialog-icon"
            className={cn(
                "row-span-2 flex size-9 shrink-0 items-center justify-center rounded-full [&_svg:not([class*='size-'])]:size-4.5",
                tone === 'danger' ? 'bg-destructive-muted text-destructive' : 'bg-primary-muted text-primary',
                className,
            )}
            {...props}
        />
    );
}

function DialogBody({ className, ...props }: React.ComponentProps<'div'>) {
    return <div data-slot="dialog-body" className={cn('flex flex-col gap-4 px-6 pt-1 pb-5', className)} {...props} />;
}

const footerClassName =
    'flex flex-col-reverse gap-2 border-t border-border bg-background px-6 py-3.5 sm:flex-row sm:justify-end';

function DialogFooter({
    className,
    showCloseButton = false,
    children,
    ...props
}: React.ComponentProps<'div'> & {
    showCloseButton?: boolean;
}) {
    return (
        <div data-slot="dialog-footer" className={cn(footerClassName, className)} {...props}>
            {children}
            {showCloseButton && (
                <DialogPrimitive.Close render={<Button variant="secondary" />}>Tutup</DialogPrimitive.Close>
            )}
        </div>
    );
}

const titleClassName = 'col-start-[-2] font-heading text-lg leading-6 font-bold text-foreground';
const descriptionClassName = 'col-start-[-2] text-sm leading-normal text-subtle-foreground';

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
    return <DialogPrimitive.Title data-slot="dialog-title" className={cn(titleClassName, className)} {...props} />;
}

function DialogDescription({ className, ...props }: DialogPrimitive.Description.Props) {
    return (
        <DialogPrimitive.Description
            data-slot="dialog-description"
            className={cn(descriptionClassName, className)}
            {...props}
        />
    );
}

export {
    Dialog,
    DialogBody,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogIcon,
    DialogOverlay,
    DialogPortal,
    DialogTitle,
    DialogTrigger,
    descriptionClassName as dialogDescriptionClassName,
    footerClassName as dialogFooterClassName,
    headerClassName as dialogHeaderClassName,
    overlayClassName as dialogOverlayClassName,
    popupClassName as dialogPopupClassName,
    titleClassName as dialogTitleClassName,
};
