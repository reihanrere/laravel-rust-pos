import { createCn } from 'cn/config';

// The design's type, tracking and shadow tokens (resources/css/app.css) must be known to the merger,
// otherwise `text-label` is mistaken for a colour and drops `text-primary-foreground`.
export const cn = createCn({
    extend: {
        classGroups: {
            'font-size': [
                { text: ['micro', 'caption', 'label', 'ui', 'title', 'display', 'clock', 'money', 'money-affix'] },
            ],
            tracking: [{ tracking: ['caps', 'group'] }],
            shadow: [{ shadow: ['dialog', 'sheet', 'toast'] }],
        },
    },
});
