#!/usr/bin/env node
// ดึงพจนานุกรม zh/en ที่ปลั๊กอิน client ของเอนจิ้นลงทะเบียนจริง โดยรันบันเดิลใน vm
// ผลลัพธ์ใช้เป็น "ต้นทาง" ให้ tools/check-coverage.mjs เทียบกับคําแปลไทย
//   node tools/extract-engine-source.mjs [<node_modules>] [<out.json>]
// ค่าเริ่มต้น: หาเอนจิ้นจาก env ของ DSH แล้วเขียน tools/engine-source.json (ไม่มีใน git)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

function findEngine() {
  const cands = [];
  if (process.env.DSH_HOME) cands.push(path.resolve(process.env.DSH_HOME, '..', '..', 'engine', 'node_modules'));
  if (process.env.DSH_INSTALL_DIR) cands.push(path.resolve(process.env.DSH_INSTALL_DIR, '..', '..', 'node_modules'));
  return cands.find((p) => fs.existsSync(p)) || cands[0];
}

const root = process.argv[2] || findEngine();
const outFile = process.argv[3] || path.join(path.dirname(fileURLToPath(import.meta.url)), 'engine-source.json');
const loose = [];
process.on('uncaughtException', (e) => loose.push(String(e && e.message)));
process.on('unhandledRejection', (e) => loose.push(String((e && e.message) || e)));
if (!root || !outFile) { console.error('usage: extract-locale.mjs <node_modules> <out.json>'); process.exit(2); }

function listPackages(nm) {
  const out = [];
  for (const name of fs.readdirSync(nm)) {
    if (name.startsWith('.')) continue;
    const p = path.join(nm, name);
    let st; try { st = fs.statSync(p); } catch { continue; }
    if (!st.isDirectory()) continue;
    if (name.startsWith('@')) {
      for (const sub of fs.readdirSync(p)) {
        const q = path.join(p, sub);
        try { if (fs.statSync(q).isDirectory()) out.push(q); } catch {}
      }
    } else out.push(p);
  }
  return out;
}

let ownNames = [];
let sharedAny = null;
function anything() {
  if (sharedAny) return sharedAny;
  const f = function () { return sharedAny || anything(); };
  const special = (p) => {
    if (p === Symbol.toPrimitive) return () => '';
    if (p === 'then') return undefined;
    if (p === Symbol.iterator) return function* () {};
    if (p === 'toString') return () => '';
    if (p === 'inspect' || p === Symbol.for('nodejs.util.inspect.custom')) return () => '';
    return undefined;
  };
  const self = new Proxy(f, {
    get(t, p) {
      const s = special(p);
      if (s !== undefined || p === 'then') return s;
      if (p === Symbol.iterator) return function* () {};
      return self;
    },
    apply() { return self; },
    construct() { return self; },
    has() { return true; },
    set() { return true; },
    defineProperty() { return true; },
    deleteProperty() { return true; },
    ownKeys() { return ownNames; },
    getOwnPropertyDescriptor(t, p) {
      if (Object.prototype.hasOwnProperty.call(t, p)) return Reflect.getOwnPropertyDescriptor(t, p);
      const s = special(p);
      return { value: p === 'then' ? undefined : (s !== undefined ? s : self), enumerable: true, configurable: true, writable: true };
    },
  });
  sharedAny = self;
  return self;
}

function extract(pkgDir) {
  const pjPath = path.join(pkgDir, 'package.json');
  if (!fs.existsSync(pjPath)) return null;
  let pj; try { pj = JSON.parse(fs.readFileSync(pjPath, 'utf8')); } catch { return null; }
  const dsh = pj.dsh || {};
  // entry ของ client
  const candidates = [];
  if (dsh.client) candidates.push(typeof dsh.client === 'string' ? dsh.client : (dsh.client.default || dsh.client.entry));
  candidates.push('./lib/client.js', 'lib/client.js');
  let entry = null;
  for (const c of candidates) {
    if (!c) continue;
    const p = path.join(pkgDir, c);
    if (fs.existsSync(p)) { entry = p; break; }
  }
  if (!entry) return null;

  const src = fs.readFileSync(entry, 'utf8');
  const mapSets = [];
  class RecordingMap extends Map {
    set(k, v) {
      if (typeof k === 'string' && v && typeof v === 'object' && !Array.isArray(v)) mapSets.push({ k, v });
      return super.set(k, v);
    }
  }
  // ชื่อพร็อพเพอร์ตี้ที่โค้ดอ้างถึงในไฟล์นี้ ใช้ให้ proxy ตอบ ownKeys ได้ (จำเป็นมาก
  // เพราะบันเดิลใช้ __toESM ที่คัดลอก own enumerable properties — ถ้าไม่มี ownKeys จะได้ undefined)
  const found = [...src.matchAll(/[.\[]\s*[`'"]([A-Za-z_$][\w$]*)[`'"]|\.([A-Za-z_$][\w$]*)/g)].map((m) => m[1] || m[2]);
  ownNames = [...new Set([...found, 'length', 'name', 'prototype'])];
  const regs = [];
  const langs = [];
  const errors = [];
  const sandbox = {
    window: new Proxy({ __ModuleLoader__: { load: (e) => regs.push(e) } }, {
      get(t, p) { return p in t ? t[p] : anything(); },
      has() { return true; },
    }),
    document: anything(),
    Map: RecordingMap,
    console: { log() {}, warn() {}, error() {}, info() {}, debug() {} },
    module: { exports: {} },
    setTimeout: (fn) => { try { fn(); } catch {} return 0; },
    clearTimeout() {}, setInterval() { return 0; }, clearInterval() {},
    queueMicrotask: (fn) => { try { fn(); } catch {} },
    TextEncoder, TextDecoder,
    TransformStream: class { constructor() {} },
    ReadableStream: class { constructor() {} },
    WritableStream: class { constructor() {} },
    navigator: { language: 'en-US', languages: ['en-US'] },
    AbortController: class { constructor() { this.signal = {}; } abort() {} },
    EventSource: class { constructor() {} close() {} addEventListener() {} },
    crypto: { getRandomValues: (a) => a, randomUUID: () => '00000000-0000-4000-8000-000000000000' },
    MutationObserver: class { observe() {} disconnect() {} },
    ResizeObserver: class { observe() {} disconnect() {} },
    IntersectionObserver: class { observe() {} disconnect() {} },
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    requestAnimationFrame: (fn) => { try { fn(0); } catch {} return 0; },
    cancelAnimationFrame() {},
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
    CustomEvent: class { constructor(t, o) { this.type = t; Object.assign(this, o); } },
    DOMException: class extends Error {},
    Blob: class {}, File: class {}, FileReader: class { readAsText() {} },
    Image: class { constructor() {} },
    location: { href: 'http://127.0.0.1/', origin: 'http://127.0.0.1', protocol: 'http:', host: '127.0.0.1', search: '' },
    URL, URLSearchParams,
    performance: { now: () => Date.now() },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  };
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  try {
    vm.runInContext(src, sandbox, { filename: entry, timeout: 20000 });
  } catch (e) {
    errors.push('load: ' + e.message);
  }
  if (!regs.length) return { pkg: pj.name, entry, ns: null, errors: errors.concat('no __ModuleLoader__.load') };

  const ctx = new Proxy({}, {
    get(t, prop) {
      if (prop === 'locale') {
        return {
          addLanguage: (l) => { langs.push(l); return () => {}; },
          register: (ns, dicts) => { regs.__dicts = regs.__dicts || []; regs.__dicts.push({ ns, locales: Object.keys(dicts || {}), dicts }); return () => {}; },
          setLocale: () => {},
          getLocale: () => 'en',
          bind: () => (key) => key,
          subscribe: () => () => {},
          unsubscribe: () => {},
          translate: (ns, key) => key,
          getSnapshot: () => ({ active: 'en', languages: [] }),
          snapshot: { active: 'en', languages: [] },
          on: () => () => {},
        };
      }
      if (prop === 'inject') {
        const fn = (deps, cb) => {
          if (typeof deps === 'function') { try { deps(ctx); } catch (e) { errors.push('inject: ' + e.message); } return () => {}; }
          if (typeof cb === 'function') { try { cb(ctx); } catch (e) { errors.push('inject: ' + e.message); } }
          return () => {};
        };
        return fn;
      }
      if (prop === 'effect') return (fn) => { try { fn(); } catch (e) { errors.push('effect: ' + e.message); } return () => {}; };
      if (prop === 'on' || prop === 'once' || prop === 'before' || prop === 'after') return () => () => {};
      if (prop === 'name') return undefined;
      if (prop === 'get' || prop === 'set' || prop === 'provide') return () => anything();
      if (prop === 'getSnapshot') return () => ({ active: 'en', languages: [] });
      return anything();
    },
    has() { return true; },
  });

  try {
    const entryObj = regs[0];
    const req = new Proxy(function () { return anything(); }, {
      get(t, p) {
        if (p === 'asset') return () => '';
        if (p === 'then') return undefined;
        return anything();
      },
      apply() { return anything(); },
    });
    const mod = entryObj.factory ? entryObj.factory(req) : undefined;
    if (mod && typeof mod.apply === 'function') mod.apply(ctx);
  } catch (e) {
    errors.push('apply: ' + String(e.message) + ' @ ' + String(e.stack || '').split('\n')[1]);
  }
  // dsh-client-locale สร้าง LocaleRuntime เองแล้วเก็บพจนานุกรมใน Map — ดึงจากตรงนั้น
  const isMap = (v) => Object.prototype.toString.call(v) === '[object Map]';
  const toPlain = (v) => {
    if (!isMap(v)) return v;
    const o = {};
    for (const [a, b] of v) o[String(a)] = toPlain(b);
    return o;
  };
  for (const { k, v } of mapSets) {
    if (!/^[a-zA-Z][\w.-]*$/.test(k)) continue;
    if (!isMap(v)) continue;
    const dicts = {};
    for (const [loc, d] of v) if (typeof loc === 'string' && d && typeof d === 'object') dicts[loc] = toPlain(d);
    if (!Object.keys(dicts).length) continue;
    regs.__dicts = regs.__dicts || [];
    regs.__dicts.push({ ns: k, locales: Object.keys(dicts), dicts });
  }
  return { pkg: pj.name, entry, id: regs[0] && regs[0].id, langs, dicts: regs.__dicts || [], errors };
}

const result = { root, packages: [], namespaces: {} };
const pkgs = listPackages(root);
for (const dir of pkgs) {
  let r = null;
  try { r = extract(dir); } catch (e) { r = { pkg: dir, errors: ['fatal: ' + e.message] }; }
  if (!r) continue;
  result.packages.push({ pkg: r.pkg, entry: r.entry, langs: (r.langs || []).map((l) => l && l.id), nsCount: (r.dicts || []).length, errors: r.errors || [] });
  for (const d of r.dicts || []) {
    const src = d.dicts || {};
    for (const loc of Object.keys(src)) {
      const dict = src[loc];
      if (!dict || typeof dict !== 'object') continue;
      const ns = result.namespaces[d.ns] || (result.namespaces[d.ns] = { _pkgs: [] });
      if (!ns._pkgs.includes(r.pkg)) ns._pkgs.push(r.pkg);
      ns[loc] = Object.assign(ns[loc] || {}, dict);
    }
  }
}
fs.writeFileSync(outFile, JSON.stringify(result, null, 1));
const nsCount = Object.keys(result.namespaces).length;
const withEn = Object.values(result.namespaces).filter((n) => n.en).length;
const withZh = Object.values(result.namespaces).filter((n) => n.zh).length;
console.log(`packages scanned: ${pkgs.length}`);
console.log(`bundles with dicts: ${result.packages.filter((p) => p.nsCount).length}`);
console.log(`namespaces: ${nsCount} · มี en: ${withEn} · มี zh: ${withZh}`);
const errs = result.packages.filter((p) => p.errors.length);
console.log(`มี error: ${errs.length}`);
for (const e of errs.slice(0, 10)) console.log('  ' + e.pkg + ' :: ' + e.errors[0]);
