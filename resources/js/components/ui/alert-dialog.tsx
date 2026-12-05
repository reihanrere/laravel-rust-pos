'use client';

import * as React from 'react';
import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog';
import { XIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    DialogIcon,
    dialogDescriptionClassName,
    dialogFooterClassName,
    dialogHeaderClassName,
    dialogOverlayClassName,
    dialogPopupClassName,
    dialogTitleClassName,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

// Same frame as Dialog (`UI.dialog(danger=True)`, frames 04.7, 07.5, 11.6): destructive glyph and close X by default.

function AlertDialog({ ...props }: AlertDialogPrimitive.Root.Props) {
    return <AlertDialogPrimitive.Root data-slot="alert-dialog" {...props} />;
}

function AlertDialogTrigger({ ...props }: AlertDialogPrimitive.Trigger.Props) {
    return <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />;
}

function AlertDialogPortal({ ...props }: AlertDialogPrimitive.Portal.Props) {
    return <AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" {...props} />;
}

function AlertDialogOverlay({ className, ...props }: AlertDialogPrimitive.Backdrop.Props) {
    return (
        <AlertDialogPrimitive.Backdrop
            data-slot="alert-dialog-overlay"
            className={cn(dialogOverlayClassName, className)}
            {...props}
        />
    );
}

function AlertDialogContent({
    className,
    children,
    size = 'default',
    showCloseButton = true,
    ...props
}: AlertDialogPrimitive.Popup.Props & {
    size?: 'default' | 'sm';
    showCloseButton?: boolean;
}) {
    return (
        <AlertDialogPortal>
            <AlertDialogOverlay />
            <AlertDialogPrimitive.Popup
                data-slot="alert-dialog-content"
                data-size={size}
                data-close={showCloseButton}
                className={cn(dialogPopupClassName, 'group/alert data-[size=sm]:sm:max-w-sm', className)}
                {...props}
            >
                {children}
                {showCloseButton && (
                    <AlertDialogPrimitive.Close
                        data-slot="alert-dialog-close"
                        render={<Button variant="ghost" className="absolute top-5 right-5" size="icon-sm" />}
                    >
                        <XIcon />
                        <span className="sr-only">Tutup</span>
                    </AlertDialogPrimitive.Close>
                )}
            </AlertDialogPrimitive.Popup>
        </AlertDialogPortal>
    );
}

function AlertDialogHeader({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="alert-dialog-header"
            className={cn(dialogHeaderClassName, 'group-data-[close=false]/alert:pr-6', className)}
            {...props}
        />
    );
}

function AlertDialogMedia({ tone = 'danger', ...props }: React.ComponentProps<typeof DialogIcon>) {
    return <DialogIcon tone={tone} {...props} />;
}

function AlertDialogBody({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div data-slot="alert-dialog-body" className={cn('flex flex-col gap-4 px-6 pt-1 pb-5', className)} {...props} />
    );
}

function AlertDialogFooter({ className, ...props }: React.ComponentProps<'div'>) {
    return <div data-slot="alert-dialog-footer" className={cn(dialogFooterClassName, className)} {...props} />;
}

function AlertDialogTitle({ className, ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Title>) {
    return (
        <AlertDialogPrimitive.Title
            data-slot="alert-dialog-title"
            className={cn(dialogTitleClassName, className)}
            {...props}
        />
    );
}

function AlertDialogDescription({
    className,
    ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Description>) {
    return (
        <AlertDialogPrimitive.Description
            data-slot="alert-dialog-description"
            className={cn(dialogDescriptionClassName, className)}
            {...props}
        />
    );
}

function AlertDialogAction({ className, variant = 'danger', ...props }: React.ComponentProps<typeof Button>) {
    return <Button data-slot="alert-dialog-action" variant={variant} className={cn(className)} {...props} />;
}

function AlertDialogCancel({
    className,
    variant = 'secondary',
    size = 'md',
    ...props
}: AlertDialogPrimitive.Close.Props & Pick<React.ComponentProps<typeof Button>, 'variant' | 'size'>) {
    return (
        <AlertDialogPrimitive.Close
            data-slot="alert-dialog-cancel"
            className={cn(className)}
            render={<Button variant={variant} size={size} />}
            {...props}
        />
    );
}

export {
    AlertDialog,
    AlertDialogAction,
    AlertDialogBody,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogMedia,
    AlertDialogOverlay,
    AlertDialogPortal,
    AlertDialogTitle,
    AlertDialogTrigger,
};
