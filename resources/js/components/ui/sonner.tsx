import type { ReactNode } from 'react';
import { CheckIcon, InfoIcon, Loader2Icon, TriangleAlertIcon, XIcon } from 'lucide-react';
import { Toaster as Sonner, type ToasterProps } from 'sonner';

import { cn } from '@/lib/utils';

// `UI.toast` (frame 04.2): 360px ink card, 8px radius, 12/14 padding, a 20px round tone glyph, 14px title,
// 13px body and a bold accent text action. Under `.dark` (kitchen, 06.2) the inverse tokens flip it light.
function ToneGlyph({ className, children }: { className: string; children: ReactNode }) {
    return (
        <span
            className={cn('flex size-5 items-center justify-center rounded-full text-card [&_svg]:size-3', className)}
        >
            {children}
        </span>
    );
}

const Toaster = ({ ...props }: ToasterProps) => {
    return (
        <Sonner
            theme="light"
            position="top-right"
            offset={{ top: 24, right: 32 }}
            className="toaster group"
            icons={{
                success: (
                    <ToneGlyph className="bg-success">
                        <CheckIcon strokeWidth={3} />
                    </ToneGlyph>
                ),
                info: (
                    <ToneGlyph className="bg-info">
                        <InfoIcon strokeWidth={3} />
                    </ToneGlyph>
                ),
                warning: (
                    <ToneGlyph className="bg-warning">
                        <TriangleAlertIcon strokeWidth={3} />
                    </ToneGlyph>
                ),
                error: (
                    <ToneGlyph className="bg-destructive">
                        <TriangleAlertIcon strokeWidth={3} />
                    </ToneGlyph>
                ),
                loading: <Loader2Icon className="size-5 animate-spin text-inverse-muted" />,
                close: <XIcon className="size-3.5" />,
            }}
            style={{ '--width': '360px' } as React.CSSProperties}
            toastOptions={{
                unstyled: true,
                classNames: {
                    toast: 'flex w-(--width) items-start gap-3 rounded-xl bg-inverse px-3.5 py-3 text-inverse-foreground shadow-toast',
                    icon: 'mt-px flex size-5 shrink-0 items-center justify-center',
                    content: 'flex min-w-0 flex-1 flex-col gap-0.5',
                    title: 'text-sm font-semibold',
                    description: 'text-label leading-normal text-inverse-soft',
                    actionButton:
                        'shrink-0 cursor-pointer rounded-sm text-label font-bold text-inverse-accent hover:underline focus-visible:ring-2 focus-visible:ring-inverse-accent focus-visible:outline-none',
                    cancelButton: 'shrink-0 cursor-pointer text-label font-semibold text-inverse-muted',
                    closeButton: 'text-inverse-muted',
                },
            }}
            {...props}
        />
    );
};

export { Toaster };
