// Backward-compat barrel — imports from new modular structure
export * from './index.js';

import { createAccordion } from './factories/accordion.svelte.js';
import { createTabs } from './factories/tabs.svelte.js';
import { createDialog } from './factories/dialog.svelte.js';
import { createDropdown } from './factories/dropdown.svelte.js';
import { createToggle } from './factories/toggle.svelte.js';

export const builders = {
    accordion: createAccordion,
    tabs: createTabs,
    dialog: createDialog,
    dropdown: createDropdown,
    toggle: createToggle
} as const;
