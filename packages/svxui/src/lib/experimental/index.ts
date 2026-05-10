// Core primitives
export type { Attrs, Trait } from './core/types.js';
export { pipe, compose } from './core/pipe.js';
export { Anatomy } from './core/anatomy.js';
export {
    withAttr,
    withGetter,
    withHandler,
    withPart,
    withDataState,
    withDataAttr,
    withAttachment,
    withId,
    withAriaControls,
    withAriaLabelledBy,
    createAttachmentKey,
    type AttachmentKey
} from './core/traits.js';

// State factories
export {
    createBooleanState,
    type BooleanState,
    type BooleanStateOptions
} from './state/boolean-state.svelte.js';
export {
    createSharedState,
    type SharedState,
    type SharedStateOptions,
    type SelectionMode
} from './state/selection-state.svelte.js';

// Behaviors
export {
    createRovingContext,
    useRovingFocus,
    type RovingContext
} from './behaviors/roving-focus.svelte.js';

// Component factories
export {
    createAccordion,
    type AccordionOptions,
    type AccordionReturn
} from './factories/accordion.svelte.js';
export { createTabs, type TabsOptions, type TabsReturn } from './factories/tabs.svelte.js';
export { createDialog, type DialogOptions, type DialogReturn } from './factories/dialog.svelte.js';
export {
    createDropdown,
    type DropdownItem,
    type DropdownOptions,
    type DropdownReturn
} from './factories/dropdown.svelte.js';
export {
    createToggle,
    type ToggleOptions,
    type ToggleReturn
} from './factories/toggle.svelte.js';
