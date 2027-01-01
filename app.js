/* Rasadgoh demo kabineti. #/kabinet/... manzillari orqali ochiladi.
   Hammasi demo: maʼlumotlar faqat shu brauzerdagi localStorage'da (rg-demo kaliti), server va haqiqiy API chaqiruvi yoʻq.
   API kalitning toʻliq matni saqlanmaydi: faqat niqoblangan koʻrinishi (rsd-…oxirgi 4 belgi) va SHA-256 xeshi. */
(() => {
const R = window.RG; if (!R) return;
const { models, CO, by, num, tr, logo, lgo, esc, store, $ } = R;
const S = () => R.S, C = R.cfg;
const DB = 'rg-demo', GONE = 'rg-demo-gone', DAY = 864e5, MIN_TOP = 10000, MAX_TOP = 50000000;
const PACKS = [50000, 200000, 500000, 1000000], PRESETS = [50000, 100000, 200000, 500000, 1000000];
/* bonus: 200 000 soʻmdan +5%, 500 000 dan +10%, 1 000 000 dan +15% */
const bonusPct = a => a >= 1e6 ? 15 : a >= 5e5 ? 10 : a >= 2e5 ? 5 : 0;
const bonus = a => Math.round(a * bonusPct(a) / 100);

const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = {
  home: I('<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/>'),
  keys: I('<circle cx="8" cy="15" r="4"/><path d="m11 12 8.5-8.5M16 7l2.5 2.5M14 9l2 2"/>'),
  pg: I('<path d="M4 5.5h16v10H9l-5 4z"/>'),
  price: I('<path d="M3.5 12.5 12 4h8v8l-8.5 8.5z"/><circle cx="16" cy="8" r="1.4"/>'),
  docs: I('<path d="M5 4h10l4 4v12H5z"/><path d="M15 4v4h4M8.5 12.5h7M8.5 16h7"/>'),
  top: I('<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10.5h18M7 15h3"/>'),
  set: I('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8"/>'),
  back: I('<path d="M10 6 4 12l6 6M4 12h16"/>'),
};
const VIEWS = [['', 'v_home', IC.home], ['kalitlar', 'v_keys', IC.keys], ['sinov', 'v_pg', IC.pg], ['tariflar', 'v_price', IC.price], ['hujjatlar', 'v_docs', IC.docs], ['toldirish', 'v_top', IC.top], ['sozlamalar', 'v_set', IC.set]];

/* ---- formatlash ---- */
const r2 = x => Math.round(x * 100) / 100;
const m2 = x => { const [a, b] = Math.max(0, x).toFixed(2).split('.'); return `${num(+a)},${b} ${S().som}` };
const whole = x => `${num(x)} ${S().som}`;
const kfmt = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'K' : num(n);
const pad = n => String(n).padStart(2, '0');
const when = t => { const d = new Date(t), mid = new Date().setHours(0, 0, 0, 0), hm = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  return t >= mid ? `${S().today}, ${hm}` : `${d.getDate()}${R.lang === 'cyr' ? ' ' : '-'}${MON[R.lang][d.getMonth()]} ${hm}` };
const dateOnly = t => { const d = new Date(t); return `${d.getDate()}${R.lang === 'cyr' ? ' ' : '-'}${MON[R.lang][d.getMonth()]} ${d.getFullYear()}` };
const cost = (o, i, out) => r2((i * o.p[0] + out * o.p[1]) / 1e6);
const est = s => Math.max(1, Math.ceil(s.length / 4));
const STC = { 200: ['ok', 'st_200'], 402: ['bad', 'st_402'], 429: ['mute', 'st_429'], 401: ['bad', 'st_401'] };
const stat = s => { const [c, k] = STC[s] || STC[200]; return `<span class="st ${c}">${S()[k]}</span>` };

/* ---- holat (localStorage) ---- */
let st = load(), cur = '', fresh = null, busy = false, chat = [], tab = 'curl', amt = 200000, pid = newPid(), wasApp = false, tt = 0;
function load() { try { const x = JSON.parse(localStorage.getItem(DB)); if (x && x.v === 2 && (x.reqs || []).every(r => by(r.m))) return x } catch {} return null }
function save() { try { localStorage.setItem(DB, JSON.stringify(st)) } catch {} }
function ensure() { if (!st && store.get(GONE) !== '1') { st = seed(); save() } }
function rnd(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
const ALPH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
function randStr(n, alph = ALPH) { let s = ''; while (s.length < n) { const a = new Uint8Array(n * 2); crypto.getRandomValues(a); for (const x of a) { const v = x & 63; if (v < alph.length && s.length < n) s += alph[v] } } return s }
function newPid() { return 'RSD-' + randStr(6, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789') }
async function sha(s) { try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('') } catch { return null } }
function seed() {
  const r = rnd(20261231), now = Date.now(), mid = new Date().setHours(0, 0, 0, 0);
  const pick = ['claude-sonnet-5.6', 'gpt-6-luna', 'glm-5.3-flash', 'gemini-helium', 'gpt-6.3-astra', 'mistral-5-0-nano', 'qwen3.8-flash', 'grok-4.7', 'claude-opus-5.6', 'deepseek-v4.1-flash-1214'].filter(k => by(k));
  const kid = 'k' + randStr(8).toLowerCase(), reqs = [];
  for (let n = 0; n < 150; n++) {
    const t = n < 7 ? mid + r() * Math.max(1, now - mid) : now - (0.04 + r() ** 1.3 * 29.4) * DAY;
    const m = pick[Math.floor(r() ** 1.6 * pick.length)], s = r() < 0.04 ? 429 : 200;
    const i = s === 200 ? Math.round(300 + r() ** 2 * 5200) : 0, o = s === 200 ? Math.round(80 + r() ** 2 * 1500) : 0;
    reqs.push({ t: Math.round(Math.min(t, now)), m, i, o, c: s === 200 ? cost(by(m), i, o) : 0, s, k: kid });
  }
  reqs.sort((a, b) => b.t - a.t);
  const spent = reqs.reduce((a, x) => a + x.c, 0);
  return { v: 2, user: { name: S().s_user, email: 'siz@example.com' }, bal: r2(210000 - spent),
    keys: [{ id: kid, n: S().k_seed, mask: 'rsd-…' + randStr(4), h: null, c: now - 30 * DAY, l: reqs[0].t, s: 'a' }],
    reqs, tops: [{ t: now - 30 * DAY, a: 200000, b: 10000, id: newPid(), seed: 1 }], notif: { low: true, week: false, news: true }, pm: 'claude-sonnet-5.6' };
}

/* ---- yordamchi UI ---- */
function ask(h, p, ok, no) { return new Promise(res => { const d = $('ask'); $('askh').textContent = h; $('askp').textContent = p; $('askok').textContent = ok; $('askno').textContent = no; d.returnValue = ''; d.showModal(); d.addEventListener('close', () => res(d.returnValue === 'ok'), { once: true }) }) }
$('ask').addEventListener('click', e => { if (e.target === $('ask')) $('ask').close('no') });
function toast(t) { let el = $('toast'); if (!el) { el = document.createElement('p'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.append(el) } el.textContent = t; el.hidden = false; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; clearTimeout(tt); tt = setTimeout(() => el.hidden = true, 3200) }
async function copy(text, btn) { try { await navigator.clipboard.writeText(text); const o = btn.textContent; btn.textContent = S().copied; setTimeout(() => btn.textContent = o, 2200) } catch { toast(text) } }
const vh = (h, p = '', side = '') => `<div class="vh"><div><h2 tabindex="-1">${h}</h2>${p ? `<p>${p}</p>` : ''}</div>${side}</div>`;
const TEXT = models.filter(o => o.t === 'text');
const optModels = sel => Object.keys(CO).filter(c => TEXT.some(o => o.co === c)).map(c => `<optgroup label="${CO[c].n}">${TEXT.filter(o => o.co === c).map(o => `<option value="${o.k}"${o.k === sel ? ' selected' : ''}>${o.n} — ${num(o.p[0])} / ${num(o.p[1])} ${S().som}${R.off(o) ? ` (−${R.off(o).d}%)` : ''}</option>`).join('')}</optgroup>`).join('');

/* ---- koʻrinishlar ---- */
const V = {
home() {
  const now = Date.now(), mid = new Date().setHours(0, 0, 0, 0), d30 = now - 30 * DAY, okr = st.reqs.filter(x => x.s === 200);
  const today = okr.filter(x => x.t >= mid), l30 = st.reqs.filter(x => x.t >= d30), ok30 = l30.filter(x => x.s === 200);
  const tk = a => a.reduce((s, x) => s + x.i + x.o, 0), sp = a => a.reduce((s, x) => s + x.c, 0);
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(mid); d.setDate(d.getDate() - (13 - i)); const a = d.getTime(), b = new Date(a).setDate(new Date(a).getDate() + 1); return { d, v: sp(okr.filter(x => x.t >= a && x.t < b)) } });
  const mx = Math.max(...days.map(x => x.v), 0.01);
  const low = st.notif.low && st.bal < 10000 ? `<p class="alert" role="status"><span>${tr('low_bal', { b: m2(st.bal) })}</span><a href="#/kabinet/toldirish">${S().topup_btn}</a></p>` : '';
  return vh(tr('o_h', { n: esc(st.user.name) }), '', `<a class="go" href="#/kabinet/toldirish">${S().topup_btn}</a>`) + low +
  `<div class="grid4 hm">
    <div class="card wide"><h3>${S().bal}</h3><p class="big o" id="hbal">${m2(st.bal)}</p></div>
    <div class="card"><h3>${S().today}</h3><p class="big" id="htok">${tr('tok', { n: kfmt(tk(today)) })}</p><p>${tr('spent', { n: m2(sp(today)) })}</p></div>
    <div class="card"><h3>${S().d30}</h3><p class="big">${tr('tok', { n: kfmt(tk(ok30)) })}</p><p>${tr('spent', { n: m2(sp(ok30)) })}</p></div>
    <div class="card"><h3>${S().reqs}</h3><p class="big" id="hreq">${num(l30.length)}</p><p>${tr('okp', { n: l30.length ? Math.round(100 * ok30.length / l30.length) : 100 })}</p></div></div>
  <div class="card mt"><h3 class="t">${S().chart_h}</h3><div class="bars" id="hbars">${days.map(x => `<div title="${dateOnly(x.d.getTime())}: ${m2(x.v)}"><i style="height:${Math.max(2, 100 * x.v / mx).toFixed(1)}%"></i><span>${x.d.getDate()}</span></div>`).join('')}</div></div>
  <div class="card mt"><h3 class="t">${S().recent}</h3>${st.reqs.length ? reqTable(st.reqs.slice(0, 8)) : `<p>${S().none_req}</p>`}</div>`;
},
kalitlar() {
  const rows = st.keys.map(k => `<tr data-key="${k.id}"><td><b>${esc(k.n)}</b></td><td class="mono">${esc(k.mask)}</td><td>${dateOnly(k.c)}</td><td>${k.l ? when(k.l) : S().k_never}</td>
    <td>${k.s === 'a' ? `<span class="st ok">${S().k_act}</span>` : `<span class="st bad">${S().k_rev}</span>`}</td><td class="n">${k.s === 'a' ? `<button class="go alt" style="min-height:40px" type="button" data-revoke="${k.id}">${S().k_revoke}</button>` : ''}</td></tr>`).join('');
  return vh(S().k_h, S().k_p) +
  (fresh ? `<div class="card once" id="once" role="alert"><h3 class="t">${S().k_once_h}</h3><p>${S().k_once}</p><code id="fk">${esc(fresh.key)}</code>
    <div class="row2"><button class="go" type="button" data-act="copyk">${S().copy}</button><button class="go alt" type="button" data-act="donek">${S().k_done}</button></div></div>` : '') +
  `<form class="card${fresh ? ' mt' : ''}" id="kf" novalidate><div class="row2"><label class="fld"><span>${S().k_name}</span><input class="inp" id="kn" maxlength="40" autocomplete="off" placeholder="${S().k_ph}"></label><button class="go">${S().k_new}</button></div><p class="err" id="ke" role="alert"></p></form>
  <div class="card mt">${st.keys.length ? `<div class="scrollx"><table class="tbl" id="ktbl"><thead><tr><th>${S().k_name}</th><th>${S().k_key}</th><th>${S().k_created}</th><th>${S().k_last}</th><th>${S().k_st}</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>` : `<p>${S().k_none}</p>`}</div>`;
},
sinov() {
  const act = st.keys.filter(k => k.s === 'a'), o = TEXT.find(x => x.k === st.pm) || TEXT[0];
  return vh(S().pg_h, `${S().pg_p} ${S().pg_only}`) + `<div class="chatw"><div>
    <div class="chat" id="chat" aria-live="polite">${chat.length ? chat.map(msgHtml).join('') : `<p class="empty">${S().pg_empty}</p>`}</div>
    <form class="send" id="pf"><textarea id="pq" rows="2" placeholder="${S().pg_ph}" aria-label="${S().pg_ph}"></textarea><button class="go" id="ps"${busy ? ' disabled' : ''}>${busy ? S().pg_stop : S().pg_send}</button></form>
    <p class="hint" id="pest"></p></div>
    <aside class="card"><label class="fld"><span>${S().pg_model}</span><select class="inp" id="pm">${optModels(o.k)}</select></label><p class="hint" id="pmp">${pmLine(o)}</p>
    <label class="fld mt"><span>${S().pg_key}</span>${act.length ? `<select class="inp" id="pk">${act.map(k => `<option value="${k.id}">${esc(k.n)} · ${esc(k.mask)}</option>`).join('')}</select>` : `<span class="err">${S().pg_nokey}</span><a class="go alt" href="#/kabinet/kalitlar">${S().k_new}</a>`}</label>
    <p class="mt">${tr('pg_bal', { b: `<b id="pbal">${m2(st.bal)}</b>` })}</p><p><a href="#/kabinet/toldirish">${S().topup_btn}</a></p>
    <button class="orig" type="button" data-act="clear" style="padding:0;margin-top:8px">${S().pg_clear}</button></aside></div>`;
},
tariflar() {
  const tops = models.filter(o => R.off(o)).sort((a, b) => R.off(b).d - R.off(a).d).slice(0, 8);
  const ucell = o => R.isT(o) ? `${num(o.p[0])} / ${num(o.p[1])}<small>${S().som} / ${S().u_mtok}</small>` : `${num(o.q[0].p)}<small>${S().som} / ${S()['u_' + o.q[0].u]}</small>`;
  return vh(S().pk_h, S().pk_p) + `<div class="pk">${PACKS.map((a, i) => `<div class="card"><h3>${S()['pk_n' + (i + 1)]}</h3><p class="big">${whole(a)}</p>
    <p class="bon${bonus(a) ? '' : ' n'}">${bonus(a) ? tr('pk_bonus', { b: whole(bonus(a)), p: bonusPct(a) }) : S().pk_nob}</p><p>${tr('pk_get', { t: whole(a + bonus(a)) })}</p>
    <a class="go${i === 1 ? '' : ' alt'}" href="#/kabinet/toldirish?a=${a}" data-pack="${a}">${S().pk_pick}</a></div>`).join('')}</div>
  <p class="hint">${S().pk_rule}</p>
  <div class="card mt"><h3 class="t">${S().pk_table}</h3><div class="scrollx"><table class="tbl"><thead><tr><th>${S().th_m}</th><th>${S().th_t}</th><th class="n">${S().th_r}</th><th class="n">${S().th_d}</th></tr></thead><tbody>
    ${tops.map(o => `<tr><td><div class="mdl">${logo(lgo(o), o.n)}<button type="button" data-open="${o.k}">${o.n}</button></div></td><td class="ty">${S()['t_' + o.t]}</td><td class="n rg">${ucell(o)}</td><td class="n"><span class="off" style="margin:0">−${R.off(o).d}%</span></td></tr>`).join('')}</tbody></table></div>
    <div class="row2 mt"><a class="go alt" href="#narxlar">${tr('pk_all', { n: models.length })}</a><a class="go alt" href="#hisob">${S().calc_link}</a></div></div>
  <div class="card mt"><h3 class="t">${S().pk_fh}</h3><p>${formula()}</p></div>`;
},
hujjatlar() {
  const ex = { model: 'claude-sonnet-5.6', o: by('claude-sonnet-5.6') };
  const errs = [400, 401, 402, 404, 429, 500];
  return vh(S().dc_h, S().dc_p) +
  `<div class="card"><h3 class="t">${S().dc_base}</h3><pre class="code">${esc(C.API_URL)}</pre><p>${S().dc_base_n}</p></div>
  <div class="card mt"><h3 class="t">${S().dc_auth}</h3><p>${tr('dc_auth_p', { h: '<code>Authorization</code>' })}</p><pre class="code">Authorization: Bearer rsd-SIZNING_KALITINGIZ</pre></div>
  <div class="card mt"><h3 class="t">${tr('dc_chat', { e: '<code>POST /chat/completions</code>' })}</h3><div class="codeh"><div class="bar" role="group">${[['curl', 'curl'], ['py', 'Python'], ['js', 'JavaScript']].map(([k, n]) => `<button type="button" data-tab="${k}" aria-pressed="${tab === k}">${n}</button>`).join('')}</div><button class="go alt" type="button" data-act="copyc" style="min-height:40px">${S().copy}</button></div><pre class="code" id="dcode">${esc(docCode(tab, ex.model))}</pre></div>
  <div class="card mt"><h3 class="t">${tr('dc_models', { e: '<code>GET /models</code>' })}</h3><p>${S().dc_models_p}</p><pre class="code">${esc(`curl ${C.API_URL}/models \\\n  -H "Authorization: Bearer rsd-SIZNING_KALITINGIZ"`)}</pre>
    <pre class="code">${esc(JSON.stringify({ object: 'list', data: [{ id: ex.model, type: 'text', owned_by: 'anthropic', context_length: ex.o.x, pricing: { currency: 'UZS', input_per_1m: ex.o.p[0], output_per_1m: ex.o.p[1] } }] }, null, 2))}</pre></div>
  <div class="card mt"><h3 class="t">${S().dc_err}</h3><div class="scrollx"><table class="tbl"><thead><tr><th>${S().dc_code}</th><th>${S().dc_desc}</th></tr></thead><tbody>${errs.map(c => `<tr><td class="mono">${c}</td><td>${S()['e' + c]}</td></tr>`).join('')}</tbody></table></div></div>
  <div class="card mt"><h3 class="t">${S().pk_fh}</h3><p>${formula()}</p></div>`;
},
toldirish() {
  return vh(S().tp_h, S().tp_p) + `<div class="grid2">
    <div class="card"><h3 class="t">${S().tp_amt}</h3><div class="amts" role="group" aria-label="${S().tp_amt}">${PRESETS.map(a => `<button type="button" data-amt="${a}" aria-pressed="${a === amt}">${whole(a)}</button>`).join('')}</div>
      <label class="fld mt"><span>${S().tp_custom}</span><input class="inp" id="ta" inputmode="numeric" autocomplete="off" value="${PRESETS.includes(amt) ? '' : num(amt)}" placeholder="${num(150000)}"></label>
      <p class="err" id="te" role="alert"></p>
      <dl class="sumt mt"><dt>${S().tp_sum}</dt><dd id="t1"></dd><dt>${S().tp_bonus}</dt><dd id="t2"></dd><dt>${S().tp_total}</dt><dd class="tot" id="t3"></dd></dl><p class="hint">${S().pk_rule}</p></div>
    <div class="card"><h3 class="t">${S().tp_msg}</h3><textarea class="msgbox" id="tm" readonly aria-label="${S().tp_msg}"></textarea>
      <div class="stack" style="margin-top:12px">${C.TELEGRAM_USERNAME ? `<a class="go" id="ttg" target="_blank" rel="noopener">${S().tp_tg}</a>` : `<button class="go" id="ttg" type="button" disabled>${S().tp_tg}</button><p class="hint" style="margin:0">${S().tp_notg}</p>`}
      <button class="go alt" type="button" data-act="copym">${S().copy}</button><button class="go alt" type="button" id="tdemo" data-act="demo">${S().tp_demo}</button></div><p class="hint">${S().tp_demo_n}</p></div></div>
  <div class="card mt"><h3 class="t">${S().tp_how}</h3><ol class="steps">${[1, 2, 3, 4].map(i => `<li>${S()['tp_s' + i]}</li>`).join('')}</ol></div>
  <div class="card mt"><h3 class="t">${S().tp_hist}</h3>${st.tops.length ? `<div class="scrollx"><table class="tbl" id="ttbl"><thead><tr><th>${S().r_time}</th><th>ID</th><th class="n">${S().tp_sum}</th><th class="n">${S().tp_total}</th></tr></thead><tbody>${st.tops.map(x => `<tr><td>${when(x.t)}</td><td class="mono">${x.seed ? S().tp_seed : esc(x.id)}</td><td class="n">${whole(x.a)}</td><td class="n">${whole(x.a + x.b)}${x.b ? `<small>${tr('tp_bon', { b: whole(x.b) })}</small>` : ''}</td></tr>`).join('')}</tbody></table></div>` : `<p>${S().tp_none}</p>`}</div>`;
},
sozlamalar() {
  const th = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  return vh(S().s_h) + `<form class="card" id="sf" novalidate><h3 class="t">${S().s_prof}</h3><div class="grid2"><label class="fld"><span>${S().s_name}</span><input class="inp" id="sn" maxlength="60" autocomplete="name" value="${esc(st.user.name)}"></label>
    <label class="fld"><span>${S().s_email}</span><input class="inp" id="se" type="email" autocomplete="email" value="${esc(st.user.email)}"></label></div><button class="go mt">${S().s_save}</button><p class="err" id="sfe" role="alert"></p><p class="okm" id="sfo" role="status"></p></form>
  <div class="card mt"><h3 class="t">${S().s_view}</h3><div class="grid2"><label class="fld"><span>${S().s_lang}</span><select class="inp" id="sl">${Object.entries(LANGS).map(([k, v]) => `<option value="${k}"${k === R.lang ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
    <label class="fld"><span>${S().s_theme}</span><select class="inp" id="sth"><option value="dark"${th === 'dark' ? ' selected' : ''}>${S().s_dark}</option><option value="light"${th === 'light' ? ' selected' : ''}>${S().s_light}</option></select></label></div></div>
  <div class="card mt"><h3 class="t">${S().s_notif}</h3>${[['low', 'n_low'], ['week', 'n_week'], ['news', 'n_new']].map(([k, l]) => `<label class="sw"><input type="checkbox" data-n="${k}"${st.notif[k] ? ' checked' : ''}>${S()[l]}</label>`).join('')}<p class="hint">${S().s_notif_n}</p></div>
  <div class="card mt danger"><h3 class="t">${S().s_danger}</h3><p>${S().s_reset_p}</p><button class="go alt mt" type="button" data-act="reset">${S().s_reset}</button>
    <p class="mt">${S().s_del_p}</p><button class="go bad mt" type="button" data-act="del">${S().s_del}</button></div>`;
},
};
const formula = () => esc(tr('formula', { k: String(C.MARKUP).replace('.', ','), r: num(C.UZS) }));
const pmLine = o => `${num(o.p[0])} / ${num(o.p[1])} ${S().som} · ${S().io}${R.badge(o)}`;
function reqTable(list) {
  return `<div class="scrollx"><table class="tbl" id="rtbl"><thead><tr><th>${S().r_time}</th><th>${S().r_model}</th><th class="n">${S().r_tok}</th><th class="n">${S().r_cost}</th><th>${S().r_st}</th></tr></thead><tbody>${list.map(x => {
    const o = by(x.m); return `<tr><td>${when(x.t)}</td><td><div class="mdl" style="min-width:0">${o ? logo(lgo(o), o.n) : ''}<span>${o ? o.n : esc(x.m)}</span></div></td><td class="n">${num(x.i + x.o)}<small>${num(x.i)} + ${num(x.o)}</small></td><td class="n">${m2(x.c)}</td><td>${stat(x.s)}</td></tr>` }).join('')}</tbody></table></div>`;
}
function msgHtml(m) {
  if (m.r === 'u') return `<div class="msg u"><b>${S().you}</b>${esc(m.t)}</div>`;
  if (m.r === 'e') return `<div class="msg e">${esc(m.t)}</div>`;
  return `<div class="msg a${m.live ? ' live' : ''}"><b>${esc(by(m.m)?.n || '')}</b><span class="tx">${esc(m.shown ?? m.t)}</span>${m.meta ? `<small>${esc(m.meta)}</small>` : ''}</div>`;
}
function docCode(t, model) {
  const u = C.API_URL;
  if (t === 'py') return `from openai import OpenAI\n\nclient = OpenAI(\n    base_url="${u}",\n    api_key="rsd-SIZNING_KALITINGIZ",\n)\njavob = client.chat.completions.create(\n    model="${model}",\n    messages=[{"role": "user", "content": "${S().hi}"}],\n)\nprint(javob.choices[0].message.content)`;
  if (t === 'js') return `import OpenAI from "openai";\n\nconst client = new OpenAI({\n  baseURL: "${u}",\n  apiKey: process.env.RASADGOH_API_KEY, // rsd-...\n});\nconst javob = await client.chat.completions.create({\n  model: "${model}",\n  messages: [{ role: "user", content: "${S().hi}" }],\n});\nconsole.log(javob.choices[0].message.content);`;
  return `curl ${u}/chat/completions \\\n  -H "Authorization: Bearer rsd-SIZNING_KALITINGIZ" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "model": "${model}",\n    "messages": [{"role": "user", "content": "${S().hi}"}]\n  }'`;
}
function goneView() { return `<div class="gone">${vh(S().gone_h, S().gone_p)}<button class="go" type="button" data-act="new">${S().gone_new}</button></div>` }

/* ---- chizish va marshrut ---- */
function render(focus, still) {
  ensure();
  $('side').setAttribute('aria-label', S().nav);
  $('side').innerHTML = VIEWS.map(([k, l, ic]) => `<a href="#/kabinet${k ? '/' + k : ''}"${k === cur ? ' aria-current="page"' : ''}>${ic}<span>${S()[l]}</span></a>`).join('') + `<hr><a href="#">${IC.back}<span>${S().back_site}</span></a>`;
  $('view').classList.toggle('still', !!still);
  $('view').dataset.v = st ? (cur || 'home') : 'gone';
  $('view').innerHTML = st ? V[cur || 'home']() : goneView();
  if (st) bind[cur]?.();
  if (focus) $('view').querySelector('h2')?.focus({ preventScroll: true });
}
function parse() { const h = location.hash.slice(1), [path, qs] = h.split('?'), parts = path.split('/'); return { app: parts[1] === 'kabinet', v: parts[2] || '', q: new URLSearchParams(qs || '') } }
function route() {
  const r = parse();
  document.body.classList.toggle('in-app', r.app); $('app').hidden = !r.app; $('cab').toggleAttribute('aria-current', r.app);
  if (!r.app) { if (wasApp) { wasApp = false; const el = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); requestAnimationFrame(() => el ? el.scrollIntoView({ behavior: 'instant' }) : scrollTo({ top: 0, behavior: 'instant' })) } return }
  if ($('dlg').open) $('dlg').close();
  const v = VIEWS.some(x => x[0] === r.v) ? r.v : '';
  if (v !== 'kalitlar') fresh = null;
  if (v === 'toldirish' && +r.q.get('a')) amt = Math.min(MAX_TOP, Math.max(MIN_TOP, Math.round(+r.q.get('a'))));
  cur = v; wasApp = true; scrollTo({ top: 0, behavior: 'instant' }); render(true);
}
addEventListener('hashchange', route);
R.onLang = () => { if (!$('app').hidden) render(false, true) };

/* ---- har koʻrinishning hodisalari ---- */
const bind = {
  sinov() { const upd = () => { const o = by($('pm').value), q = $('pq').value.trim(); $('pmp').innerHTML = pmLine(o); $('pest').textContent = q ? tr('pg_est', { i: num(inTok(q)), c: m2(cost(o, inTok(q), 90)) }) : '' };
    $('pm').onchange = () => { st.pm = $('pm').value; save(); upd() }; $('pq').oninput = upd;
    $('pq').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('pf').requestSubmit() } };
    $('pf').onsubmit = send; const c = $('chat'); c.scrollTop = c.scrollHeight },
  toldirish() { const ta = $('ta'); ta.oninput = () => { const v = +ta.value.replace(/\D/g, ''); if (ta.value.trim()) amt = v; document.querySelectorAll('[data-amt]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.amt === amt && !ta.value.trim()))); topCalc() }; topCalc() },
  sozlamalar() {
    $('sf').onsubmit = e => { e.preventDefault(); const n = $('sn').value.trim(), m = $('se').value.trim(); $('sfo').textContent = '';
      if (!n || n.length > 60) { $('sfe').textContent = S().s_ename; return $('sn').focus() }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)) { $('sfe').textContent = S().s_eemail; return $('se').focus() }
      $('sfe').textContent = ''; st.user = { name: n, email: m }; save(); $('sfo').textContent = S().s_saved };
    $('sl').onchange = e => { R.setLang(e.target.value); store.set('rg-lang', R.lang) };
    $('sth').onchange = e => { document.documentElement.dataset.theme = e.target.value; store.set('rg-theme', e.target.value); R.paint() };
    document.querySelectorAll('[data-n]').forEach(c => c.onchange = () => { st.notif[c.dataset.n] = c.checked; save() });
  },
};
const inTok = q => 12 + est(chat.filter(m => m.r !== 'e').map(m => m.t).join(' ') + ' ' + q);
function topCalc() {
  const okA = amt >= MIN_TOP && amt <= MAX_TOP, b = okA ? bonus(amt) : 0;
  $('te').textContent = okA ? '' : tr('tp_min', { a: whole(MIN_TOP), b: whole(MAX_TOP) });
  $('t1').textContent = okA ? whole(amt) : '—'; $('t2').textContent = okA ? (b ? `+${whole(b)} (${bonusPct(amt)}%)` : '0') : '—'; $('t3').textContent = okA ? whole(amt + b) : '—';
  const msg = tr('tp_msgt', { a: whole(amt), e: st.user.email, i: pid }); $('tm').value = msg;
  const tg = $('ttg'); if (C.TELEGRAM_USERNAME) { tg.href = `https://t.me/${encodeURIComponent(C.TELEGRAM_USERNAME.replace(/^@/, ''))}?text=${encodeURIComponent(msg)}`; tg.toggleAttribute('aria-disabled', !okA); tg.style.pointerEvents = okA ? '' : 'none'; tg.style.opacity = okA ? '' : '.5' }
  $('tdemo').disabled = !okA;
}
async function send(e) {
  e.preventDefault(); if (busy) return;
  const q = $('pq').value.trim(); if (!q) return $('pq').focus();
  const o = TEXT.find(x => x.k === $('pm').value) || TEXT[0], key = st.keys.find(k => k.id === $('pk')?.value && k.s === 'a');
  if (!key) { $('pest').textContent = S().pg_nokey; return }
  const i = inTok(q), tpl = ['pg_r1', 'pg_r2', 'pg_r3'][st.reqs.length % 3], reply = tr(tpl, { m: o.n, q: q.length > 80 ? q.slice(0, 77) + '…' : q });
  const out = est(reply), c = cost(o, i, out);
  chat.push({ r: 'u', t: q }); $('pq').value = ''; $('pest').textContent = '';
  if (c > st.bal) {
    st.reqs.unshift({ t: Date.now(), m: o.k, i: 0, o: 0, c: 0, s: 402, k: key.id }); key.l = Date.now(); save();
    chat.push({ r: 'e', t: tr('pg_402', { c: m2(c), b: m2(st.bal) }) }); return render(false, true);
  }
  /* narx soʻrov boshida yechiladi va yoziladi: sahifa yopilsa ham hisob toʻgʻri qoladi */
  st.bal = r2(st.bal - c); st.reqs.unshift({ t: Date.now(), m: o.k, i, o: out, c, s: 200, k: key.id }); st.reqs = st.reqs.slice(0, 500); key.l = Date.now(); save();
  const m = { r: 'a', m: o.k, t: reply, shown: '', live: true }; chat.push(m); busy = true; render(false, true); $('pq').focus();
  const words = reply.split(/(\s+)/), fast = matchMedia('(prefers-reduced-motion:reduce)').matches;
  for (let w = 0; w < words.length; w++) { m.shown += words[w]; const el = document.querySelector('#chat .msg.live .tx'); if (el) { el.textContent = m.shown; const ch = $('chat'); ch.scrollTop = ch.scrollHeight } if (!fast && words[w].trim()) await new Promise(r => setTimeout(r, 26)) }
  m.live = false; m.shown = null; m.meta = tr('pg_meta', { i: num(i), o: num(out), c: m2(c) }); busy = false;
  if (cur === 'sinov' && !$('app').hidden) { const draft = $('pq').value; render(false, true); $('pq').value = draft; $('pq').focus() }
}

/* ---- bosishlar ---- */
$('view').addEventListener('click', async e => {
  const t = e.target.closest('[data-act],[data-revoke],[data-tab],[data-amt]'); if (!t) return; const d = t.dataset;
  if (d.amt) { amt = +d.amt; $('ta').value = ''; document.querySelectorAll('[data-amt]').forEach(b => b.setAttribute('aria-pressed', String(b === t))); return topCalc() }
  if (d.tab) { tab = d.tab; document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-pressed', String(b === t))); $('dcode').textContent = docCode(tab, 'claude-sonnet-5.6'); return }
  if (d.revoke) { const k = st.keys.find(x => x.id === d.revoke); if (!k || k.s !== 'a') return;
    if (await ask(S().k_ask_h, tr('k_ask', { n: k.n }), S().k_ask_ok, S().no)) { k.s = 'r'; k.r = Date.now(); save(); render(false, true) } return }
  switch (d.act) {
    case 'copyk': return fresh && copy(fresh.key, t);
    case 'donek': fresh = null; render(false, true); return $('kn')?.focus();
    case 'clear': if (!busy) { chat = []; render(false, true) } return;
    case 'copyc': return copy($('dcode').textContent, t);
    case 'copym': return copy($('tm').value, t);
    case 'demo': { if (amt < MIN_TOP || amt > MAX_TOP) return; const b = bonus(amt); st.bal = r2(st.bal + amt + b); st.tops.unshift({ t: Date.now(), a: amt, b, id: pid }); save(); pid = newPid(); render(false, true); return toast(tr('tp_ok', { a: whole(amt + b) })) }
    case 'reset': if (await ask(S().s_reset_ask, S().s_reset_p, S().yes, S().no)) { st = seed(); save(); store.set(GONE, ''); chat = []; fresh = null; render(false, true); toast(S().s_reset_ok) } return;
    case 'del': if (await ask(S().s_del_ask, S().s_del_p, S().yes, S().no)) { try { localStorage.removeItem(DB) } catch {} store.set(GONE, '1'); st = null; chat = []; fresh = null; render(true, true) } return;
    case 'new': store.set(GONE, ''); st = seed(); save(); location.hash = '#/kabinet'; return render(true);
  }
});
$('view').addEventListener('submit', async e => {
  if (e.target.id !== 'kf') return; e.preventDefault();
  const n = $('kn').value.trim(); if (!n || n.length > 40) { $('ke').textContent = S().k_err; return $('kn').focus() }
  const key = 'rsd-' + randStr(40), id = 'k' + randStr(8).toLowerCase();
  st.keys.unshift({ id, n, mask: 'rsd-…' + key.slice(-4), h: await sha(key), c: Date.now(), l: null, s: 'a' }); save();
  fresh = { id, key }; render(false, true); document.querySelector('[data-act=copyk]')?.focus();
});

route();
})();
