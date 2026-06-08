// Source: https://reemus.dev/article/disable-css-transition-color-scheme-change#heading-ultimate-solution-for-changing-color-scheme-without-transitions

let timeoutAction: number;
let timeoutEnable: number;

/**
 * Execute `action` with all CSS transitions disabled to avoid flash-of-transition on theme change.
 */
export function withoutTransition(action: () => void) {
    if (typeof document === 'undefined') return;

    clearTimeout(timeoutAction);
    clearTimeout(timeoutEnable);

    const style = document.createElement('style');
    const css = document.createTextNode(`* {
     -webkit-transition: none !important;
     -moz-transition: none !important;
     -o-transition: none !important;
     -ms-transition: none !important;
     transition: none !important;
  }`);
    style.appendChild(css);

    const disable = () => document.head.appendChild(style);
    const enable = () => document.head.removeChild(style);

    // Best method, getComputedStyle forces browser to repaint
    if (typeof window.getComputedStyle !== 'undefined') {
        disable();
        action();
        // eslint-disable-next-line @typescript-eslint/no-unused-expressions
        window.getComputedStyle(style).opacity;
        enable();
        return;
    }

    // Better method, requestAnimationFrame processes function before next repaint
    if (typeof window.requestAnimationFrame !== 'undefined') {
        disable();
        action();
        window.requestAnimationFrame(enable);
        return;
    }

    // Fallback
    disable();
    timeoutAction = window.setTimeout(() => {
        action();
        timeoutEnable = window.setTimeout(enable, 120);
    }, 120);
}
