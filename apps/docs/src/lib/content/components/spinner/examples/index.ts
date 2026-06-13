import Colors, { source as ColorsSrc } from './Colors.svelte?withSource';
import Loading, { source as LoadingSrc } from './Loading.svelte?withSource';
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
            title: 'Loading',
            Component: Loading,
            ...LoadingSrc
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
