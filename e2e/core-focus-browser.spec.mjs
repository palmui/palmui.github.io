import { test } from '@playwright/test';
import { fileURLToPath } from 'node:url';

// Exercise the installed Core package in a real browser, without Vue or gallery UI.
const coreDirectory = new URL('./', import.meta.resolve('@palmui/core'));
const modulePrefix = '/__palm_core_focus_test__/';

test.beforeEach(async ({ page }) => {
  await page.route('**/__palm_core_focus_test__/**', async route => {
    const name = new URL(route.request().url()).pathname.slice(modulePrefix.length);
    if (name === 'index.html') {
      await route.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset="utf-8"><body></body>' });
      return;
    }
    if (!/^[a-z][a-z0-9-]*\.js$/.test(name)) {
      await route.abort();
      return;
    }
    await route.fulfill({ contentType: 'text/javascript', path: fileURLToPath(new URL(name, coreDirectory)) });
  });
  await page.goto(modulePrefix + 'index.html');
});

async function runFocusCase({ prefix, name }) {
  const { activeElementInTree, canRestoreFocus } = await import(prefix + 'index.js');
  const eq = (actual, expected, message) => {
    if (actual !== expected) throw new Error(message);
  };
  function button(parent) {
    const node = (parent.ownerDocument ?? document).createElement('button');
    node.textContent = 'target'; parent.append(node); return node;
  }
  function shadow(parent, mode) {
    const host = parent.ownerDocument.createElement('div'); parent.append(host);
    return [host, host.attachShadow({ mode })];
  }
  function fixture(outerMode, innerMode) {
    const sandbox = document.createElement('section'); document.body.append(sandbox);
    const [outerHost, outer] = shadow(sandbox, outerMode);
    const [innerHost, inner] = shadow(outer, innerMode);
    const [otherHost, other] = shadow(sandbox, 'closed');
    return { sandbox, outerHost, outer, innerHost, inner, otherHost,
      host: button(inner), previous: button(inner), sibling: button(inner),
      outerControl: button(outer), outside: button(sandbox), unrelated: button(other) };
  }
  const cases = {
    'focus in a shadow root attached to body must not be mistaken for lost document focus': () => {
      for (const outerMode of ['open', 'closed']) for (const innerMode of ['open', 'closed']) {
        const frame = document.createElement('iframe'); document.body.append(frame);
        try {
          const doc = frame.contentDocument;
          const outer = doc.body.attachShadow({ mode: outerMode });
          const [, inner] = shadow(outer, innerMode);
          const host = button(inner), previous = button(inner), sibling = button(outer);
          previous.focus();
          eq(activeElementInTree(host), previous, 'previous control owns local focus');
          eq(canRestoreFocus(host, previous), true, 'explicit previous focus accepted');
          sibling.focus();
          eq(doc.activeElement, doc.body, 'document retargets focus to body');
          eq(outer.activeElement, sibling, 'intermediate root owns newer focus');
          eq(activeElementInTree(host), null, 'inner root no longer has focus');
          eq(canRestoreFocus(host, previous), false, 'new intermediate focus must win');
          sibling.blur();
          eq(outer.activeElement, null, 'intermediate root has lost focus');
          eq(canRestoreFocus(host, previous), true, 'genuinely lost focus permits restoration');
        } finally { frame.remove(); }
      }
    },
    'nested open and closed roots expose local active elements and preserve newer focus': () => {
      for (const outerMode of ['open', 'closed']) for (const innerMode of ['open', 'closed']) {
        const f = fixture(outerMode, innerMode);
        try {
          f.previous.focus();
          eq(document.activeElement, f.outerHost, 'document sees outer host');
          eq(activeElementInTree(f.outerControl), f.innerHost, 'outer tree sees inner host');
          eq(activeElementInTree(f.host), f.previous, 'inner tree sees focused element');
          eq(canRestoreFocus(f.host), false, 'occupied tree is not available');
          eq(canRestoreFocus(f.host, f.previous), true, 'explicit previous focus can be restored');
          for (const target of [f.sibling, f.outerControl, f.outside, f.unrelated]) {
            target.focus();
            eq(canRestoreFocus(f.host, f.previous), false, 'new focus wins at every boundary');
          }
          eq(activeElementInTree(f.host), null, 'unrelated tree is not inspected');
          eq(activeElementInTree(f.outerControl), null, 'unrelated tree does not activate outer root');
          eq(activeElementInTree(f.outside), f.otherHost, 'document exposes unrelated host only');
        } finally { f.sandbox.remove(); }
      }
    },
    'lost focus after removing the active control permits restoration until another control takes focus': () => {
      const f = fixture('closed', 'closed');
      try {
        f.previous.focus(); eq(activeElementInTree(f.host), f.previous, 'previous focus');
        f.previous.remove();
        eq(activeElementInTree(f.host), null, 'local focus lost');
        eq(canRestoreFocus(f.host, f.previous), true, 'removed focus permits restoration');
        f.outside.focus();
        eq(canRestoreFocus(f.host, f.previous), false, 'new outer focus is preserved');
        f.outside.blur();
        eq(canRestoreFocus(f.host), true, 'blur leaves no competing focus');
      } finally { f.sandbox.remove(); }
    },
    'detached and reattached subtree reports only its current focus context': () => {
      const f = fixture('closed', 'open');
      try {
        f.previous.focus(); f.innerHost.remove();
        eq(f.host.isConnected, false, 'fixture is detached');
        eq(activeElementInTree(f.host), null, 'detached shadow tree has no focus');
        eq(canRestoreFocus(f.host), false, 'detached host must not receive focus');
        const standalone = button(f.sandbox); standalone.remove();
        eq(activeElementInTree(standalone), null, 'detached standalone element has no focus root');
        eq(canRestoreFocus(standalone), false, 'detached standalone host');
        f.outer.append(f.innerHost); f.previous.focus();
        eq(activeElementInTree(f.host), f.previous, 'reattached tree sees new focus');
        eq(canRestoreFocus(f.host, f.previous), true, 'connected again');
      } finally { f.sandbox.remove(); }
    },
    'same-origin iframe uses its own document and never the top document focus': async () => {
      const sandbox = document.createElement('section'); document.body.append(sandbox);
      try {
        const frame = document.createElement('iframe'); sandbox.append(frame);
        const doc = frame.contentDocument;
        const host = button(doc.body), previous = button(doc.body), sibling = button(doc.body);
        previous.focus();
        eq(document.activeElement, frame, 'frame owns top-level focus');
        eq(activeElementInTree(host), previous, 'read frame focus');
        eq(canRestoreFocus(host, previous), true, 'frame previous focus accepted');
        sibling.focus(); eq(canRestoreFocus(host, previous), false, 'frame sibling wins');
        sibling.blur(); eq(canRestoreFocus(host), true, 'frame body is a valid fallback');
      } finally { sandbox.remove(); }
    },
  };
  if (!Object.hasOwn(cases, name)) throw new Error('Unknown focus scenario: ' + name);
  await cases[name]();
}

for (const name of [
  'focus in a shadow root attached to body must not be mistaken for lost document focus',
  'nested open and closed roots expose local active elements and preserve newer focus',
  'lost focus after removing the active control permits restoration until another control takes focus',
  'detached and reattached subtree reports only its current focus context',
  'same-origin iframe uses its own document and never the top document focus',
]) {
  test(name, async ({ page }) => {
    await page.evaluate(runFocusCase, { prefix: modulePrefix, name });
  });
}
