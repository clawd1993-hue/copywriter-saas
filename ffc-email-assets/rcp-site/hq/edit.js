/* HQ editor: edit a script page in the browser and save it to GitHub.
   Viewing needs nothing. Saving needs a GitHub key, kept only in this browser. */
(() => {
  const API = 'https://api.github.com/repos/clawd1993-hue/copywriter-saas/contents/ffc-email-assets/rcp-site/hq/';
  let file = location.pathname.split('/').pop();
  if (file && !file.endsWith('.html')) file += '.html';
  const main = document.querySelector('main.doc');
  if (!main || !file) return;
  const nav = document.querySelector('nav.toc');
  const KEY = 'hq-gh-key', DRAFT = 'hq-draft:' + file;
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
    del: k => { try { localStorage.removeItem(k); } catch {} },
  };
  const MAIN = /(<main class="doc">)([\s\S]*)(<\/main>)/;
  let base = null, editing = false, dirty = false, saving = false, savedHTML = main.innerHTML;

  /* ---------- clean html ---------- */
  const TAGS = new Set('P H1 H2 H3 H4 STRONG EM U A UL OL LI BLOCKQUOTE HR BR CODE PRE SPAN TABLE THEAD TBODY TR TD TH IMG'.split(' '));
  const ATTRS = new Set('id class href target rel title src alt colspan rowspan'.split(' '));
  const DROP = new Set('SCRIPT STYLE META LINK TITLE IFRAME OBJECT EMBED SVG MATH TEMPLATE NOSCRIPT FORM INPUT BUTTON TEXTAREA SELECT'.split(' '));
  const BLOCK = 'p,h1,h2,h3,h4,ul,ol,li,blockquote,table,pre,hr,div';
  function clean(html, pasted) {
    const src = new DOMParser().parseFromString('<body>' + html, 'text/html').body;
    const walk = (from, to) => {
      for (const n of from.childNodes) {
        if (n.nodeType === 3) { to.append(n.data); continue; }
        if (n.nodeType !== 1) continue;
        let t = n.tagName.toUpperCase();
        if (DROP.has(t)) continue;
        const st = n.style || {}, bold = st.fontWeight === 'bold' || +st.fontWeight >= 600;
        let wrap = [];
        if (t === 'B' || t === 'STRONG') t = st.fontWeight === 'normal' || +st.fontWeight === 400 ? '' : 'STRONG';
        else if (t === 'I') t = 'EM';
        else if (t === 'DIV') t = n.querySelector(BLOCK) ? '' : 'P';
        else if (pasted && t === 'SPAN') { t = ''; if (bold) wrap.push('strong'); if (st.fontStyle === 'italic') wrap.push('em'); }
        else if (!pasted && t === 'SPAN' && !n.attributes.length) t = '';
        else if (!pasted && t === 'SPAN' && !n.className && !n.title && !n.id) t = '';
        if (t && !TAGS.has(t)) t = '';
        let into = to;
        if (t) {
          const e = document.createElement(t);
          for (const a of n.attributes) {
            if (!ATTRS.has(a.name) || (pasted && a.name !== 'href')) continue;
            if ((a.name === 'href' || a.name === 'src') && !/^(https?:|mailto:|tel:|#|\/|\.|[\w-]+\.html)/i.test(a.value.trim())) continue;
            e.setAttribute(a.name, a.value);
          }
          to.append(e); into = e;
        }
        for (const w of wrap) { const e = document.createElement(w); into.append(e); into = e; }
        walk(n, into);
      }
    };
    const out = document.createElement('div');
    walk(src, out);
    return out;
  }
  function finish(out) {
    out.querySelectorAll('p,h1,h2,h3,h4,li').forEach(e => { if (!e.textContent.trim() && !e.querySelector('img,br+br')) e.remove(); });
    // loose text at the top level becomes a paragraph
    let p = null;
    for (const n of [...out.childNodes]) {
      const inline = n.nodeType === 3 ? n.data.trim() : !n.matches(BLOCK + ',img');
      if (inline) { if (!p) { p = document.createElement('p'); n.before(p); } p.append(n); } else if (n.nodeType === 1) p = null;
    }
    const used = new Set();
    out.querySelectorAll('h1,h2,h3').forEach(h => {
      let id = h.id;
      const auto = h.textContent.toLowerCase().replace(/['’"“”]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';
      if (!id || used.has(id)) { id = auto; for (let i = 2; used.has(id); i++) id = auto + '-' + i; }
      used.add(id); h.id = id;
    });
    return out;
  }
  const toHTML = out => out.innerHTML.replace(/(<\/(?:p|h[1-4]|ul|ol|blockquote|table|pre)>|<hr>)(?=<)/g, '$1\n').replace(/\n+/g, '\n').trim();
  function toc(root) {
    const f = document.createDocumentFragment();
    root.querySelectorAll('h2,h3').forEach(h => {
      const a = document.createElement('a');
      a.className = h.tagName === 'H2' ? 'l2' : 'l3'; a.href = '#' + h.id; a.textContent = h.textContent;
      f.append(a, '\n');
    });
    return f;
  }

  /* ---------- github ---------- */
  const dec = b => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g, '')), c => c.charCodeAt(0)));
  const enc = s => { let b = ''; for (const x of new TextEncoder().encode(s)) b += String.fromCharCode(x); return btoa(b); };
  async function gh(method, body, key = store.get(KEY)) {
    const h = { Accept: 'application/vnd.github+json' };
    if (key) h.Authorization = 'Bearer ' + key;
    const r = await fetch(API + file + (method === 'GET' ? '?ref=main' : ''), { method, headers: h, cache: 'no-store', body: body && JSON.stringify(body) });
    if (!r.ok) throw Object.assign(new Error('GitHub ' + r.status), { status: r.status });
    return r.json();
  }
  async function load() {
    const j = await gh('GET'), text = dec(j.content), m = text.match(MAIN);
    if (!m) throw new Error('Page layout not recognised');
    return { sha: j.sha, text, inner: m[2] };
  }
  function show(b) {
    const out = finish(clean(b.inner));
    if (main.innerHTML !== out.innerHTML) {
      main.replaceChildren(...out.childNodes);
      if (nav) { nav.querySelectorAll('a').forEach(a => a.remove()); nav.append(toc(main)); }
    }
    const d = new DOMParser().parseFromString(b.text, 'text/html');
    for (const s of ['.kick', '.meta']) { const a = document.querySelector(s), c = d.querySelector(s); if (a && c) a.textContent = c.textContent; }
    savedHTML = main.innerHTML;
  }

  /* ---------- ui ---------- */
  const css = document.createElement('style');
  css.textContent = `
.hqe{position:fixed;right:20px;bottom:20px;z-index:50;display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:8px;max-width:calc(100vw - 40px);font:600 14px/1 Inter,sans-serif}
.hqe button,.hqd button{font:600 14px/1 Inter,sans-serif;border:1px solid #E4E2DA;background:#fff;color:#0A1628;border-radius:10px;padding:12px 14px;cursor:pointer;box-shadow:0 8px 24px -14px rgba(10,22,40,.6)}
.hqe button:hover,.hqd button:hover{border-color:#2457F5}.hqe .go,.hqd .go{background:#2457F5;color:#fff;border-color:#2457F5}
.hqe button:disabled{opacity:.6;cursor:default}
.hqe .msg{background:#0A1628;color:#fff;padding:12px 14px;border-radius:10px;line-height:1.35;font-weight:500;max-width:360px}.hqe .msg:empty{display:none}
main.doc[contenteditable=true]{outline:2px solid #2457F5;outline-offset:16px;border-radius:6px;min-height:200px}
.hqd{border:0;border-radius:16px;padding:26px;max-width:460px;width:calc(100vw - 32px);font:15px/1.5 Inter,sans-serif;color:#0A1628}.hqd::backdrop{background:rgba(10,22,40,.55)}
.hqd h3{margin:0 0 10px;font-size:19px}.hqd ol{padding-left:20px;margin:0 0 14px}.hqd li{margin:6px 0}
.hqd input{width:100%;padding:12px;border:1px solid #cfccc0;border-radius:10px;font:14px monospace;margin-bottom:12px}
.hqd .err{color:#B3261E;margin:0 0 10px}.hqd .err:empty{display:none}.hqd .r{display:flex;gap:8px;justify-content:flex-end}
@media print{.hqe{display:none}}`;
  document.head.append(css);
  const bar = document.createElement('div'); bar.className = 'hqe'; document.body.append(bar);
  const msg = document.createElement('span'); msg.className = 'msg'; msg.setAttribute('role', 'status');
  const btn = (t, fn, c, title) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (c) b.className = c; if (title) b.title = title; b.onmousedown = e => e.preventDefault(); b.onclick = fn; return b; };
  const say = (t, ms) => { msg.textContent = t; clearTimeout(say.t); if (ms) say.t = setTimeout(() => msg.textContent = '', ms); };
  const cmd = (c, v) => { main.focus(); document.execCommand(c, false, v); };
  const block = t => cmd('formatBlock', document.queryCommandValue('formatBlock').toLowerCase() === t ? 'p' : t);
  let saveBtn;
  function draw() {
    if (!editing) return bar.replaceChildren(msg, btn('✏️ Edit', start));
    saveBtn = btn('Save', save, 'go', 'Cmd+S');
    bar.replaceChildren(msg, btn('B', () => cmd('bold'), '', 'Bold'), btn('I', () => cmd('italic'), '', 'Italic'),
      btn('Heading', () => block('h2')), btn('Subheading', () => block('h3')), btn('Cancel', cancel), saveBtn);
  }
  function askKey(err = '') {
    return new Promise(res => {
      const d = document.createElement('dialog'); d.className = 'hqd';
      d.innerHTML = `<h3>One-time setup for this browser</h3><ol>
<li><a target="_blank" rel="noopener" href="https://github.com/settings/personal-access-tokens/new?name=HQ+editor&description=Save+edits+from+HNWA+HQ&target_name=clawd1993-hue&contents=write">Open GitHub</a>, signed in as clawd1993-hue</li>
<li>Repository access: <b>Only select repositories</b>, pick <b>copywriter-saas</b></li>
<li>Permissions: <b>Contents</b>, Read and write</li><li>Generate, copy the key, paste it here</li></ol>
<p class="err"></p><form method="dialog"><input type="password" autocomplete="off" placeholder="github_pat_…" aria-label="GitHub key"><div class="r"><button type="button">Cancel</button><button class="go" type="submit">Save key</button></div></form>`;
      d.querySelector('.err').textContent = err;
      const inp = d.querySelector('input');
      const done = v => { d.close(); d.remove(); res(v); };
      d.querySelector('.r button').onclick = () => done(null);
      d.addEventListener('cancel', e => { e.preventDefault(); done(null); });
      d.querySelector('form').onsubmit = async e => {
        e.preventDefault(); const k = inp.value.trim(); if (!k) return;
        try { await gh('GET', null, k); store.set(KEY, k); done(k); }
        catch (x) { d.querySelector('.err').textContent = x.status ? 'GitHub did not accept that key. Check it and try again.' : 'Could not reach GitHub. Try again.'; }
      };
      document.body.append(d); d.showModal(); inp.focus();
    });
  }
  async function start() {
    if (!store.get(KEY) && !await askKey()) return;
    say('Opening…');
    try { base = await load(); }
    catch (x) {
      if (x.status === 401) { store.del(KEY); say(''); if (await askKey('That key has expired. Make a new one.')) start(); return; }
      return say('Could not load the latest version. Try again.', 6000);
    }
    show(base); editing = true; dirty = false; main.contentEditable = 'true';
    document.execCommand('defaultParagraphSeparator', false, 'p');
    draw(); say('');
    const d = store.get(DRAFT);
    if (d) { if (confirm('You have unsaved edits from last time. Bring them back?')) { main.replaceChildren(...clean(d).childNodes); dirty = true; } else store.del(DRAFT); }
    main.focus({ preventScroll: true });
  }
  function stop() { editing = dirty = false; main.contentEditable = 'false'; main.removeAttribute('contenteditable'); draw(); }
  function cancel() {
    if (saving || (dirty && !confirm('Throw away your changes?'))) return;
    store.del(DRAFT); main.innerHTML = savedHTML; stop(); say('');
  }
  async function save() {
    if (!editing || saving) return;
    const out = finish(clean(main.innerHTML));
    if (!out.textContent.trim()) return say('The page is empty, so nothing was saved.', 6000);
    const n = new Date(), today = [n.getFullYear(), n.getMonth() + 1, n.getDate()].map(x => String(x).padStart(2, '0')).join('-');
    const first = out.querySelector('p strong');
    if (first && /^FINAL — /.test(first.textContent)) first.textContent = first.textContent.replace(/\d{4}-\d\d-\d\d.*$/, today + '.');
    let text = base.text.replace(MAIN, (_, a, b, c) => a + toHTML(out) + c);
    const t = document.createElement('div'); t.append(toc(out));
    text = text.replace(/(<nav class="toc">\s*<p class="t">[^<]*<\/p>)[\s\S]*?(<\/nav>)/, (_, a, b) => a + t.innerHTML.trim() + b)
      .replace(/(<span class="kick">[^<]*?final )\d{4}-\d\d-\d\d/, (_, a) => a + today)
      .replace(/<div class="meta">.*?<\/div>/, () => '<div class="meta">Edited in HQ · updated ' + today + '</div>');
    saving = true; saveBtn.disabled = true; say('Saving…');
    try {
      const r = await gh('PUT', { message: 'HQ edit: ' + file, content: enc(text), sha: base.sha, branch: 'main' });
      const m = text.match(MAIN);
      base = { sha: r.content.sha, text, inner: m[2] };
      store.del(DRAFT); stop(); show(base); say('Saved ✅', 4000);
    } catch (x) {
      if (x.status === 401) { store.del(KEY); say('Your key expired. Your edits are still here.'); if (await askKey('That key has expired. Make a new one.')) say('Key saved. Hit Save again.'); }
      else if (x.status === 409 || x.status === 422) say('Someone changed this page while you were editing. Your edits are still here: copy them, then reload.');
      else if (x.status === 403 || x.status === 404) { store.del(KEY); say('This key cannot save.'); if (await askKey('That key can read but not save. It needs copywriter-saas with Contents: Read and write.')) say('Key saved. Hit Save again.'); }
      else say('Not saved: could not reach GitHub. Your edits are still here, try again.');
    } finally { saving = false; if (saveBtn) saveBtn.disabled = false; }
  }
  main.addEventListener('input', () => { if (!editing) return; dirty = true; clearTimeout(main._t); main._t = setTimeout(() => editing && dirty && store.set(DRAFT, main.innerHTML), 400); });
  main.addEventListener('paste', e => {
    if (!editing) return; e.preventDefault();
    const h = e.clipboardData.getData('text/html');
    if (h) { const o = clean(h, true); o.querySelectorAll('p').forEach(p => { if (!p.textContent.trim()) p.remove(); }); document.execCommand('insertHTML', false, o.innerHTML.replace(/>\s*\n\s*</g, '><')); }
    else document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
  });
  addEventListener('keydown', e => { if (editing && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(); } });
  addEventListener('beforeunload', e => { if (editing && dirty) e.preventDefault(); });
  draw();
  load().then(b => { if (!editing) show(b); }).catch(() => {});
})();
