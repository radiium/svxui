import type { Attrs, Trait } from './types.js';

export function pipe(initial: Attrs, ...traits: Trait[]): Attrs {
    return traits.reduce((acc, trait) => trait(acc), initial);
}

export function compose(...traits: Trait[]): Trait {
    return (attrs) => traits.reduce((acc, t) => t(acc), attrs);
}
