import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';

// Serve the installed, pinned package's real ESM entry and its relative
// modules to an isolated document. The gallery UI and framework adapters
// are intentionally absent; this is a native browser integration seam.
const coreDirectory = new URL('./', import.meta.resolve('@palmui/core'));
const modulePrefix = '/__palm_core_interaction_test__/';

test('Core outside interaction honors native shadow event and lifecycle contracts', async ({ page }) => {
  await page.route('**/__palm_core_interaction_test__/**', async route => {
    const name = new URL(route.request().url()).pathname.slice(modulePrefix.length);
    if (name === 'index.html') {
      await route.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset="utf-8"><body></body>' });
      return;
    }
    if (!/^[a-z][a-z0-9-]*\.js$/.test(name)) {
      await route.abort();
      return;
    }
    await route.fulfill({
      contentType: 'text/javascript',
      path: fileURLToPath(new URL(name, coreDirectory)),
    });
  });
  await page.goto(modulePrefix + 'index.html');

  const results = await page.evaluate(async prefix => {
    const { listenOutsideInteraction } = await import(prefix + 'index.js');
    const eq = (actual, expected, message) => {
      if (actual !== expected) throw new Error(`${message}: expected ${expected}, got ${actual}`);
    };
    function fixture(mode = 'closed') {
      const sandbox = document.createElement('section');
      document.body.append(sandbox);
      function button(parent) { const result = document.createElement('button'); result.textContent = 'target'; parent.append(result); return result; }
      function shadow(parent) { const host = document.createElement('div'); parent.append(host); return [host, host.attachShadow({ mode })]; }
      const [outerHost, outer] = shadow(sandbox);
      const [innerHost, inner] = shadow(outer);
      const protectedNode = button(inner), sibling = button(inner), outerSibling = button(outer), outside = button(sandbox);
      const light = button(innerHost), outerLight = button(outerHost);
      return { sandbox, outerHost, outer, innerHost, inner, protectedNode, sibling, outerSibling, outside, light, outerLight };
    }
    const pointer = (composed = true) => new PointerEvent('pointerdown', { bubbles: true, composed });
    const cases = {
      'outside event on nested light DOM hosts is delivered once even when both roots are bypassed': (listenOutsideInteraction) => {
        const sandbox = document.createElement('section'); document.body.append(sandbox);
        const outerHost = document.createElement('div'); sandbox.append(outerHost);
        const outerProtected = document.createElement('button'); outerHost.attachShadow({mode:'closed'}).append(outerProtected);
        const innerHost = document.createElement('div'); outerHost.append(innerHost);
        const innerProtected = document.createElement('button'); innerHost.attachShadow({mode:'closed'}).append(innerProtected);
        const calls = [];
        const stop = listenOutsideInteraction([outerProtected,innerProtected],event=>calls.push(event));
        try {
          const event=pointer(); innerHost.dispatchEvent(event); eq(calls.length,1,'outside delivered once'); eq(calls[0],event,'original event');
          innerHost.dispatchEvent(event); eq(calls.length,2,'repeat outside delivered once');
          innerProtected.dispatchEvent(pointer()); eq(calls.length,2,'inside inner root');
          outerProtected.dispatchEvent(pointer()); eq(calls.length,2,'inside outer root');
        } finally { stop(); sandbox.remove(); }
      },
      'outside interaction agrees with native capture across nested slots and mixed shadow modes': (listenOutsideInteraction) => {
        // Observe actual propagation on the protected surfaces themselves. This
        // oracle is independent of the interaction helper's host bookkeeping.
        let runs = 0;
        for (const aMode of ['open', 'closed']) for (const bMode of ['open', 'closed']) for (const cMode of ['open', 'closed']) {
          const sandbox = document.createElement('section'); document.body.append(sandbox);
          function el(name, parent, tag='div') { const n=document.createElement(tag); n.id=name; parent.append(n); return n; }
          try {
            const a=el('a',sandbox), ar=a.attachShadow({mode:aMode}), ap=el('ap',ar);
            const b=el('b',ar), br=b.attachShadow({mode:bMode}), bp=el('bp',br), bw=el('bw',br), bs=el('bs',bw,'slot');
            const as=el('as',b,'slot'), aw=el('aw',ar), otherA=el('otherA',ar);
            const c=el('c',a), cr=c.attachShadow({mode:cMode}), cp=el('cp',cr), otherC=el('otherC',cr);
            const lightC=el('lightC',c), otherB=el('otherB',br), lightA=el('lightA',a), outside=el('outside',sandbox);
            const nodes=[a,ap,b,bp,bw,bs,as,aw,otherA,c,cp,otherC,lightC,otherB,lightA,outside];
            for (let i=0;i<nodes.length;i++) for (let j=i+1;j<nodes.length;j++) {
              const surfaces=[nodes[i],nodes[j]];
              let inside=false, received=[];
              const hit=()=>{inside=true;};
              for (const root of surfaces) root.addEventListener('pointerdown',hit,true);
              const stop=listenOutsideInteraction(surfaces,event=>received.push(event));
              try {
                for (const target of nodes) {
                  inside=false; received=[];
                  const event=pointer();
                  target.dispatchEvent(event);
                  runs++;
                  const context=[aMode,bMode,cMode,surfaces.map(n=>n.id).join('+'),target.id].join('/');
                  eq(received.length,inside?0:1,context+' callback count');
                  if (!inside) eq(received[0],event,context+' original event');
                }
              } finally {
                stop();
                for (const root of surfaces) root.removeEventListener('pointerdown',hit,true);
              }
            }
          } finally { sandbox.remove(); }
        }
        eq(runs,15360,'all topology combinations exercised');
      },
      'outside interaction is detected before target handlers can stop bubbling': (listenOutsideInteraction) => {
        const f = fixture(); const order = [];
        const stop = listenOutsideInteraction([f.protectedNode], event => order.push(['outside', event]));
        const event = pointer();
        f.sibling.addEventListener('pointerdown', e => { order.push(['target', e]); e.stopPropagation(); }, { once: true });
        try {
          f.sibling.dispatchEvent(event);
          eq(order.length, 2, 'delivery despite stopped bubbling');
          eq(order[0][0], 'outside', 'outside delivered during capture');
          eq(order[0][1], event, 'original event');
          eq(order[1][0], 'target', 'target follows capture');
        } finally { stop(); f.sandbox.remove(); }
      },
      'slotted shadow hosts do not turn protected interactions into outside interactions': (listenOutsideInteraction) => {
        for (const outerMode of ['open', 'closed']) {
          for (const innerMode of ['open', 'closed']) {
            const sandbox = document.createElement('section'); document.body.append(sandbox);
            const outerHost = document.createElement('div'); sandbox.append(outerHost);
            const outer = outerHost.attachShadow({ mode: outerMode });
            const slot = document.createElement('slot'), outerProtected = document.createElement('button'); outer.append(slot, outerProtected);
            const innerHost = document.createElement('div'); outerHost.append(innerHost);
            const inner = innerHost.attachShadow({ mode: innerMode });
            const innerProtected = document.createElement('button'), sibling = document.createElement('button'); inner.append(innerProtected, sibling);
            const calls = [];
            const stop = listenOutsideInteraction([outerProtected, innerProtected], event => calls.push(event));
            try {
              outerProtected.dispatchEvent(pointer()); eq(calls.length, 0, 'outer protected');
              innerProtected.dispatchEvent(pointer()); eq(calls.length, 0, 'inner protected ' + outerMode + '/' + innerMode);
              const descendant = document.createElement('span'); innerProtected.append(descendant);
              descendant.dispatchEvent(pointer()); eq(calls.length, 0, 'protected descendant');
              for (const [i, node] of [sibling, innerHost, outerHost].entries()) {
                const event = pointer(); node.dispatchEvent(event); eq(calls.length, i+1, 'outside exactly once'); eq(calls.at(-1), event, 'original event');
              }
            } finally { stop(); sandbox.remove(); }
          }
        }
      },
      'a protected closed-root slot ancestor remains inside when a deeper listener cannot see it': (listenOutsideInteraction) => {
        const sandbox = document.createElement('section'); document.body.append(sandbox);
        const outerHost = document.createElement('div'); sandbox.append(outerHost);
        const outer = outerHost.attachShadow({ mode: 'closed' });
        const wrapper = document.createElement('div'); outer.append(wrapper); wrapper.append(document.createElement('slot'));
        const innerHost = document.createElement('div'); outerHost.append(innerHost);
        const inner = innerHost.attachShadow({ mode: 'closed' });
        const protectedNode = document.createElement('button'), sibling = document.createElement('button'); inner.append(protectedNode, sibling);
        let count = 0;
        const stop = listenOutsideInteraction([wrapper, protectedNode], () => count++);
        try {
          sibling.dispatchEvent(pointer()); eq(count, 0, 'protected composed ancestor');
          innerHost.dispatchEvent(pointer()); eq(count, 0, 'protected slot descendant');
          outerHost.dispatchEvent(pointer()); eq(count, 1, 'outside wrapper');
        } finally { stop(); sandbox.remove(); }
      },
      'closed shadow internal and outside pointer routing': (listenOutsideInteraction) => {
        const f = fixture(); const calls = [];
        const stop = listenOutsideInteraction([f.protectedNode], event => calls.push(event));
        try {
          f.protectedNode.dispatchEvent(pointer()); eq(calls.length, 0, 'inside');
          for (const [i, node] of [f.sibling, f.outerSibling, f.innerHost, f.outerHost, f.light, f.outerLight, f.outside].entries()) {
            const event = pointer(); node.dispatchEvent(event); eq(calls.length, i+1, 'outside exactly once'); eq(calls.at(-1), event, 'original event');
          }
        } finally { stop(); f.sandbox.remove(); }
      },
      'open shadow internal and outside pointer routing': (listenOutsideInteraction) => {
        const f = fixture('open'); const calls = [];
        const stop = listenOutsideInteraction([f.protectedNode], event => calls.push(event));
        try {
          f.protectedNode.dispatchEvent(pointer()); eq(calls.length, 0, 'inside');
          for (const [i, node] of [f.sibling, f.outerSibling, f.innerHost, f.outerHost, f.outside].entries()) {
            node.dispatchEvent(pointer()); eq(calls.length, i+1, 'outside exactly once');
          }
        } finally { stop(); f.sandbox.remove(); }
      },
      'noncomposed root-only redispatch starts a fresh decision': (listenOutsideInteraction) => {
        const f = fixture(); let count=0;
        const stop = listenOutsideInteraction([f.protectedNode], () => count++);
        try {
          const event = pointer(false);
          f.protectedNode.dispatchEvent(event); eq(count,0,'inside');
          f.sibling.dispatchEvent(event); eq(count,1,'outside');
          f.sibling.dispatchEvent(event); eq(count,2,'repeat outside');
          f.protectedNode.dispatchEvent(event); eq(count,2,'inside again');
          f.outerSibling.dispatchEvent(event); eq(count,3,'outer root only');
        } finally { stop(); f.sandbox.remove(); }
      },
      'real focus moves within and between closed roots': (listenOutsideInteraction) => {
        const f = fixture(); const calls=[];
        const stop = listenOutsideInteraction([f.protectedNode], event => calls.push(event));
        try {
          f.protectedNode.focus(); eq(f.inner.activeElement,f.protectedNode,'focused inside'); eq(calls.length,0,'inside');
          f.sibling.focus(); eq(f.inner.activeElement,f.sibling,'focused sibling'); eq(calls.length,1,'sibling');
          f.protectedNode.focus(); eq(calls.length,1,'inside again');
          f.outerSibling.focus(); eq(f.outer.activeElement,f.outerSibling,'outer sibling focused'); eq(calls.length,2,'outer sibling');
          f.outside.focus(); eq(document.activeElement,f.outside,'outside focused'); eq(calls.length,3,'outside');
          eq(calls.every(event=>event.type==='focusin'),true,'focus events');
        } finally { stop(); f.sandbox.remove(); }
      },
      'pointer-only watch does not subscribe to focus': (listenOutsideInteraction) => {
        const f = fixture(); let count=0;
        const stop = listenOutsideInteraction([f.protectedNode], () => count++, false);
        try {
          f.protectedNode.focus(); f.sibling.focus(); f.outside.focus(); eq(count,0,'no focus notification');
          f.sibling.dispatchEvent(pointer()); eq(count,1,'pointer');
        } finally { stop(); f.sandbox.remove(); }
      },
      'mixed roots protect both surfaces and descendants': (listenOutsideInteraction) => {
        const f=fixture(); const child=document.createElement('span'); f.protectedNode.append(child); let count=0;
        const stop=listenOutsideInteraction([f.protectedNode, f.outerSibling, f.outside],()=>count++);
        try {
          child.dispatchEvent(pointer()); f.outerSibling.dispatchEvent(pointer()); f.outside.dispatchEvent(pointer()); eq(count,0,'protected descendants and surfaces');
          f.sibling.dispatchEvent(pointer()); eq(count,1,'sibling');
          f.innerHost.dispatchEvent(pointer()); eq(count,2,'host');
        } finally {stop();f.sandbox.remove();}
      },
      'slotted light DOM remains distinguishable from closed-root protected surfaces': (listenOutsideInteraction) => {
        const f=fixture(); const slot=document.createElement('slot'); f.inner.append(slot); const slotted=document.createElement('span'); f.innerHost.append(slotted); let count=0;
        const stop=listenOutsideInteraction([f.protectedNode,slotted],()=>count++);
        try {
          slotted.dispatchEvent(pointer());eq(count,0,'protected slot child');
          f.light.dispatchEvent(pointer());eq(count,1,'outside slot child');
          f.protectedNode.dispatchEvent(pointer());eq(count,1,'inside shadow');
        } finally {stop();f.sandbox.remove();}
      },
      'detach between document capture and host fallback suppresses delivery': (listenOutsideInteraction) => {
        const f=fixture();let count=0;
        const stop=listenOutsideInteraction([f.protectedNode],()=>count++);
        const detach=()=>f.protectedNode.remove();
        f.innerHost.addEventListener('pointerdown',detach,{capture:true,once:true});
        try {
          f.innerHost.dispatchEvent(pointer());eq(count,0,'detached before fallback');
          f.inner.append(f.protectedNode);f.innerHost.dispatchEvent(pointer());eq(count,1,'restored');
          stop();f.innerHost.dispatchEvent(pointer());eq(count,1,'disposed');
        } finally {stop();f.sandbox.remove();}
      },
      'disconnect before local capture suppresses root delivery': (listenOutsideInteraction) => {
        const f=fixture();let count=0;
        const stop=listenOutsideInteraction([f.protectedNode],()=>count++);
        f.innerHost.addEventListener('pointerdown',()=>f.protectedNode.remove(),{capture:true,once:true});
        try {
          f.sibling.dispatchEvent(pointer());eq(count,0,'detached before root capture');
          f.inner.append(f.protectedNode);f.sibling.dispatchEvent(pointer());eq(count,1,'restored');
        } finally {stop();f.sandbox.remove();}
      },
      'watch can stop while an event is propagating': (listenOutsideInteraction) => {
        const f=fixture();let count=0;
        const stop=listenOutsideInteraction([f.protectedNode],()=>count++);
        f.innerHost.addEventListener('pointerdown',stop,{capture:true,once:true});
        try {
          f.innerHost.dispatchEvent(pointer());eq(count,0,'stopped before fallback');
          f.outside.dispatchEvent(pointer());eq(count,0,'stopped after dispatch');
        } finally {stop();f.sandbox.remove();}
      },
      'invalid roots are rejected before observing a document': (listenOutsideInteraction) => {
        const f=fixture();let count=0;
        const otherDocument=document.implementation.createHTMLDocument();
        const other=otherDocument.createElement('button');otherDocument.body.append(other);
        const detached=document.createElement('button');
        try {
          for(const roots of [[],[detached],[f.protectedNode,other],[f.protectedNode,detached]]){
            let error;let stop;
            try{stop=listenOutsideInteraction(roots,()=>count++);}catch(cause){error=cause;}
            stop?.();eq(error instanceof TypeError,true,'invalid roots must throw TypeError');
          }
          f.outside.dispatchEvent(pointer());eq(count,0,'no leaked observers');
        }finally{f.sandbox.remove();}
      },
      'independent watchers own their own subscriptions': (listenOutsideInteraction) => {
        const f=fixture();let first=0,second=0;
        const a=listenOutsideInteraction([f.protectedNode],()=>first++);
        const b=listenOutsideInteraction([f.protectedNode],()=>second++);
        try {
          const event=pointer();f.sibling.dispatchEvent(event);eq(first,1,'first watcher');eq(second,1,'second watcher');
          a();a();f.sibling.dispatchEvent(event);eq(first,1,'first disposed');eq(second,2,'second still active');
          b();f.sibling.dispatchEvent(event);eq(first,1,'first remains disposed');eq(second,2,'second disposed');
        }finally{a();b();f.sandbox.remove();}
      },
    };
    return Object.entries(cases).map(([name, fn]) => {
      try { fn(listenOutsideInteraction); return { name, ok: true }; }
      catch (error) { return { name, ok: false, error: String(error) }; }
    });
  }, modulePrefix);

  expect(results).toHaveLength(17);
  expect(results.filter(result => !result.ok)).toEqual([]);
});
