export type BooleanStateOptions = {
    open?: boolean | (() => boolean);
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
};

export type BooleanState = {
    readonly isOpen: boolean;
    open: () => void;
    close: () => void;
    toggle: () => void;
};

export function createBooleanState(opts: BooleanStateOptions = {}): BooleanState {
    let internal = $state<boolean>(opts.defaultOpen ?? false);

    function getOpen(): boolean {
        const controlled = typeof opts.open === 'function' ? opts.open() : opts.open;
        return controlled !== undefined ? controlled : internal;
    }

    function setOpen(v: boolean): void {
        const isControlled = opts.open !== undefined;
        if (!isControlled) internal = v;
        opts.onOpenChange?.(v);
    }

    return {
        get isOpen() {
            return getOpen();
        },
        open: () => setOpen(true),
        close: () => setOpen(false),
        toggle: () => setOpen(!getOpen())
    };
}
