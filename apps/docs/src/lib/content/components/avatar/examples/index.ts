import Colors, { source as ColorsSrc } from './Colors.svelte?withSource';
import Fallback, { source as FallbackSrc } from './Fallback.svelte?withSource';
import Overview, { source as OverviewSrc } from './Overview.svelte?withSource';
import Sizes, { source as SizesSrc } from './Sizes.svelte?withSource';
import type { ExamplesConfig } from '$lib/types';

export const examples: ExamplesConfig = {
    overview: {
        Component: Overview,
        ...OverviewSrc
    },
    items: [
        {
            title: 'Fallback',
            Component: Fallback,
            ...FallbackSrc
        },
        {
            title: 'Sizes',
            Component: Sizes,
            ...SizesSrc
        },
        {
            title: 'Colors',
            Component: Colors,
            ...ColorsSrc
        }
    ]
};
