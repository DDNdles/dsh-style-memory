import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

const ROOT = path.resolve(import.meta.dirname, '..');

function loadBuiltClient() {
  const code = fs.readFileSync(path.join(ROOT, 'dist', 'client.js'), 'utf8');
  let registered: { id: string; factory: (req: (id: string) => any) => any } | undefined;

  const primitives = {
    IconCodeOutlineRegular: (props: any) => React.createElement('span', { ...props, 'data-icon': 'code' }),
    Button: (props: any) => React.createElement('button', { type: 'button', ...props }, props.children),
    Switch: (props: any) =>
      React.createElement('input', {
        type: 'checkbox',
        checked: props.checked,
        'aria-label': props.label,
        readOnly: true,
      }),
    SegmentedControl: (props: any) =>
      React.createElement(
        'div',
        { id: props.id, 'data-value': props.value },
        (props.options ?? []).map((opt: any) => React.createElement('span', { key: opt.value }, opt.label)),
      ),
    CodeBlock: (props: any) => React.createElement('pre', { className: props.className }, props.code),
  };

  const sandbox: any = {
    window: {
      __ModuleLoader__: {
        load(entry: any) {
          registered = entry;
        },
      },
    },
    console,
    setTimeout,
    clearTimeout,
    AbortController,
  };
  vm.runInNewContext(code, sandbox, { filename: 'dist/client.js' });
  if (!registered) throw new Error('Client bundle did not register via __ModuleLoader__.load');

  const clientExports = registered.factory((id: string) => {
    if (id === 'react') return React;
    if (id === 'react/jsx-runtime') {
      const make = (type: any, props: any, key?: any) => {
        const { children, ...rest } = props ?? {};
        const finalProps = key !== undefined ? { ...rest, key } : rest;
        if (children === undefined) return React.createElement(type, finalProps);
        if (Array.isArray(children)) return React.createElement(type, finalProps, ...children);
        return React.createElement(type, finalProps, children);
      };
      return { Fragment: React.Fragment, jsx: make, jsxs: make };
    }
    if (id === '@deepseek-ai/dsh-client-ui-primitives') return primitives;
    throw new Error(`Unexpected require("${id}") in client bundle`);
  });

  return { id: registered.id, exports: clientExports };
}

describe('dsh-style-memory client bundle', () => {
  it('registers all 8 locales, settings section, and icon, and renders cleanly', () => {
    const { id, exports: client } = loadBuiltClient();
    expect(id).toBe('@ddnoodles/dsh-style-memory');

    const locales: Record<string, Record<string, string>> = {};
    const slots: Array<{ meta: any; component: any }> = [];

    const ctx: any = {
      connection: {
        rpc: {
          call: async () => ({ ok: true, value: {} }),
        },
      },
      locale: {
        register(_ns: string, map: Record<string, Record<string, string>>) {
          Object.assign(locales, map);
          return () => {};
        },
        bind(_ns: string) {
          return (key: string) => locales.zh?.[key] ?? key;
        },
      },
      slots: {
        inject(_name: string, fn: () => void) {
          fn();
          return () => {};
        },
        register(meta: any, component: any) {
          slots.push({ meta, component });
          return () => {};
        },
      },
      effect(fn: () => any) {
        return fn();
      },
    };

    client.apply(ctx);

    expect(Object.keys(locales).sort()).toEqual(['de', 'en', 'es', 'fr', 'ja', 'pt', 'ru', 'zh']);
    expect(locales.zh['meta.detail']).toBe('docs/DETAIL.zh.md');
    expect(locales.en['meta.detail']).toBe('docs/DETAIL.md');

    const section = slots.find((s) => s.meta.name === 'settings.section');
    const icon = slots.find((s) => s.meta.name === 'settings.section.icon');
    expect(section?.meta.id).toBe('dsh-style-memory');
    expect(section?.meta.order).toBe(25);
    expect(icon?.meta.id).toBe('dsh-style-memory');

    const props = section!.meta.inject();
    const sectionHtml = renderToStaticMarkup(React.createElement(section!.component, props));
    expect(sectionHtml).toContain('表达风格记忆');
    expect(sectionHtml).toContain('立即归并整理');

    const iconHtml = renderToStaticMarkup(React.createElement(icon!.component, {}));
    expect(iconHtml).toContain('<svg');
  });
});
