import { Fragment, createElement, type ReactNode } from "react";

// Fills {name} placeholders in dictionary text. Word order differs between
// languages, so values are placed by the text, never by the code.

export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in values ? String(values[name]) : match,
  );
}

/** Like format, but a value may be an element, for example a styled name. */
export function formatNodes(template: string, values: Record<string, ReactNode>): ReactNode {
  const parts = template.split(/\{(\w+)\}/g);
  return parts.map((part, i) =>
    createElement(Fragment, { key: i }, i % 2 === 1 && part in values ? values[part] : part),
  );
}
