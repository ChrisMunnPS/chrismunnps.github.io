/** Tiny DOM helpers. All dynamic text goes through textContent (never innerHTML). */

type Attrs = Record<string, string | number | boolean | undefined>;

export interface ElProps {
  cls?: string;
  text?: string;
  attrs?: Attrs;
  title?: string;
}

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: ElProps = {},
  children: (Node | string)[] = [],
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (props.cls) node.className = props.cls;
  if (props.text !== undefined) node.textContent = props.text;
  if (props.title !== undefined) node.title = props.title;
  if (props.attrs) {
    for (const [key, value] of Object.entries(props.attrs)) {
      if (value === undefined || value === false) continue;
      node.setAttribute(key, value === true ? '' : String(value));
    }
  }
  for (const child of children) node.append(child);
  return node;
}

export function append(parent: Node, ...children: (Node | string | null | undefined)[]): void {
  for (const child of children) {
    if (child === null || child === undefined) continue;
    parent.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
  }
}

export function clear(node: Element): void {
  node.replaceChildren();
}

export function setText(node: HTMLElement, text: string): void {
  if (node.textContent !== text) node.textContent = text;
}

export function setWidth(node: HTMLElement, fraction: number): void {
  const pct = `${(Math.max(0, Math.min(1, fraction)) * 100).toFixed(1)}%`;
  if (node.style.width !== pct) node.style.width = pct;
}

export function primaryButton(
  label: string,
  onClick: () => void,
  extraClass = '',
): HTMLButtonElement {
  const btn = h('button', {
    cls: `btn btn-primary ${extraClass}`.trim(),
    text: label,
    attrs: { type: 'button' },
  });
  btn.addEventListener('click', onClick);
  return btn;
}

export function secondaryButton(
  label: string,
  onClick: () => void,
  extraClass = '',
): HTMLButtonElement {
  const btn = h('button', {
    cls: `btn btn-secondary ${extraClass}`.trim(),
    text: label,
    attrs: { type: 'button' },
  });
  btn.addEventListener('click', onClick);
  return btn;
}

/** Backing store for the demo/menu background game session (unused storage). */
export const EM_DASH = '\u2014';
export const MULTIPLY = '\u00d7';
export const BULLET = '\u00b7';
export const ARROW = '\u2192';
