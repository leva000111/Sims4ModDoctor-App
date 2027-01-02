/* Проверка папки Mods прямо в браузере. Собирается tools/mod_checker.py из tools/mod_checker.src.js.
   Файлы никуда не отправляются: скрипт не делает ни одного сетевого запроса с их именами или содержимым,
   в Метрику уходит только факт запуска проверки. Показываем лишь то, что видно по самим файлам; совпадение
   со списком сломанных модов определяется по имени файла, и на странице это сказано прямо. */
(function (root) {
"use strict";
var SHOW = 25, CHUNK = 8 * 1024 * 1024, PAR = 24;
var ARCH = /\.(zip|rar|7z)$/i, PART = /\.(crdownload|part|partial|download|opdownload|tmp|!ut)$|\.(package|ts4script)\.new$/i;
var TRAY = /\.(trayitem|blueprint|bpi|householdbinary|hhi|sgi|room|rmi)$/i, S3 = /\.(sims3pack|sims2pack|s3comp|s2pack)$/i;

function fill(s, v) { return s.replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }); }
function norm(s) { return s.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, ""); }
function base(p) { return p.split("/").pop(); }
function depth(p) { return p.split("/").length - 1; }
function ext(p) { var m = /\.(package|ts4script)$/i.exec(p); return m ? m[1].toLowerCase() : ""; }

/* Какая папка выбрана. files: [{path, file}], path — внутри выбранной папки, без её имени. Недоступный файл —
   file: null, папка — путь со «/» на конце (bad, если не открылась): так соседние с Mods папки отсекаются одинаково.
   Глубину можно судить, только если точно знаем, где корень Mods. */
function locate(files, name) {
  var has = function (rx) { return files.some(function (f) { return rx.test(f.path); }); };
  if (/^mods$/i.test(name) || has(/^resource\.cfg$/i)) return { files: files, known: true };
  var rx = [/^mods\//i, /^[^/]*sims 4\/mods\//i].find(has);
  if (rx) return { known: true, files: files.filter(function (f) { return rx.test(f.path); })
    .map(function (f) { return { path: f.path.replace(rx, ""), file: f.file, bad: f.bad }; }) };
  return { files: files, known: false };
}

/* Глубина .package, как в программе: не меньше стандартных пяти папок; больше — если уровни в Resource.cfg идут подряд. */
function cfgDepth(text) {
  var got = {}, d = 0;
  text.split(/\r?\n/).forEach(function (l) { var m = /^\s*PackedFile\s+(\S+\.package)\s*$/i.exec(l); if (m) got[m[1].split(/[\\/]/).length - 1] = 1; });
  while (got[d]) d++;
  return Math.max(5, d - 1);
}

async function bytes(file, a, b) { return new Uint8Array(await file.slice(a, b).arrayBuffer()); }

/* "" — ошибок в строении не видно; иначе причина: empty | cut | bad | old */
async function checkPackage(file) {
  if (!file.size) return "empty";
  var u = await bytes(file, 0, 96);
  if (String.fromCharCode(u[0], u[1], u[2], u[3]) !== "DBPF") return "bad";
  if (u.length < 96) return "cut";
  var d = new DataView(u.buffer);
  var major = d.getUint32(4, true), minor = d.getUint32(8, true);
  if (major !== 2 || minor !== 1) return "old";
  var count = d.getUint32(36, true), size = d.getUint32(44, true);
  var pos = d.getUint32(64, true) + d.getUint32(68, true) * 4294967296 || d.getUint32(40, true);
  if (count && (count * 16 > size || pos < 96 || pos + size > file.size)) return "cut";
  return "";
}
async function checkScript(file) {
  if (!file.size) return "empty";
  var h = await bytes(file, 0, 4);
  if (h[0] !== 0x50 || h[1] !== 0x4b) return "bad";
  return (await zipEnd(file)) ? "" : "cut";
}
async function zipEnd(file) {
  var from = Math.max(0, file.size - 65557), t = await bytes(file, from, file.size);
  for (var i = t.length - 22; i >= 0; i--)
    if (t[i] === 0x50 && t[i + 1] === 0x4b && t[i + 2] === 5 && t[i + 3] === 6) return new DataView(t.buffer, i, 22);
  return null;
}
/* Старый скрипт-мод в .zip игра читает как есть, распаковывать его нельзя (правило программы). */
async function zipScript(f) {
  if (!/\.zip$/i.test(f.path) || depth(f.path) > 1) return false;
  var end = await zipEnd(f.file); if (!end) return false;
  var size = end.getUint32(12, true), pos = end.getUint32(16, true), u = await bytes(f.file, pos, pos + size), names = [];
  for (var i = 0; i + 46 <= u.length && u[i] === 0x50 && u[i + 1] === 0x4b && u[i + 2] === 1 && u[i + 3] === 2;) {
    var v = new DataView(u.buffer, i, 46), n = v.getUint16(28, true);
    names.push(new TextDecoder().decode(u.subarray(i + 46, i + 46 + n)));
    i += 46 + n + v.getUint16(30, true) + v.getUint16(32, true);
  }
  return names.some(function (x) { return /\.pyc$/i.test(x); }) &&
    !names.some(function (x) { return /\.(package|ts4script|zip|rar|7z|trayitem)$/i.test(x); });
}
/* Одинаковые .package с непохожими именами — часто общая деталь двух модов, программа их не трогает. */
function core(p) {
  return norm(base(p).replace(/\.\w+$/, "").toLowerCase().replace(/\(\s*\d+\s*\)|копия|copy/g, " ")).replace(/\d+/g, "");
}
function related(a, b) { a = core(a); b = core(b); return !a || !b || a.indexOf(b) >= 0 || b.indexOf(a) >= 0; }

async function digest(file) {
  var parts = [];
  for (var p = 0; p < file.size; p += CHUNK)
    parts.push(new Uint8Array(await crypto.subtle.digest("SHA-256", await file.slice(p, p + CHUNK).arrayBuffer())));
  return parts.map(function (u) { return Array.from(u, function (x) { return x.toString(16).padStart(2, "0"); }).join(""); }).join("");
}
async function pool(items, fn, tick) {
  var i = 0, done = 0;
  async function run() { while (i < items.length) { var x = items[i++]; await fn(x); done++; if (tick) tick(done, items.length); } }
  await Promise.all(Array.from({ length: Math.min(PAR, items.length) }, run));
}

function listed(path, rows) {
  var n = norm(base(path).replace(/\.\w+$/, ""));
  return rows.find(function (r) { return r.match.some(function (m) {
    return m.split("+").every(function (x) { return x[0] === "^" ? n.indexOf(x.slice(1)) === 0 : n.indexOf(x) >= 0; }); }); });
}

async function check(all, name, data, tick) {
  var loc = locate(all, name), files = loc.files, out = { known: loc.known, groups: {} }, unread = new Set();
  var g = function (k, x) { (out.groups[k] = out.groups[k] || []).push(x); };
  files = files.filter(function (f) { return !/(^|\/)(__MACOSX\/|\._)/.test(f.path); });
  out.dirs = files.filter(function (f) { return f.bad; }).map(function (f) { return f.path || "Mods/"; }).sort();
  files = files.filter(function (f) { return f.path && !/\/$/.test(f.path); });
  var mods = files.filter(function (f) { return ext(f.path); });

  var cfg = files.find(function (f) { return /^resource\.cfg$/i.test(f.path); }), pd = -1;
  if (loc.known && cfg) { try { pd = cfgDepth(await cfg.file.text()); } catch (e) { unread.add(cfg.path); } }

  var good = [];
  await pool(mods, async function (f) {
    try {
      var why = await (ext(f.path) === "package" ? checkPackage : checkScript)(f.file);
      if (why) g("damaged", { path: f.path, why: why }); else good.push(f);
    } catch (e) { unread.add(f.path); }
  }, function (d, n) { tick && tick("read", d, n); });

  mods.forEach(function (f) {
    if (loc.known && ext(f.path) === "ts4script" && depth(f.path) > 1) g("deep", { path: f.path });
    if (pd >= 0 && ext(f.path) === "package" && depth(f.path) > pd) g("deepPackage", { path: f.path });
    var b = listed(f.path, data.broken), u = !b && listed(f.path, data.updated);
    if (b) g("listed", { path: f.path, mod: b });
    if (u && f.file && f.file.lastModified < Date.parse(u.date)) g("update", { path: f.path, mod: u, mtime: f.file.lastModified });
  });
  for (var f of files) {
    var why = ARCH.test(f.path) ? "arch" : PART.test(f.path) ? "part" : TRAY.test(f.path) ? "tray" : S3.test(f.path) ? "s3" : "";
    if (why === "arch") { try { if (await zipScript(f)) why = ""; } catch (e) { unread.add(f.path); continue; } }
    if (why) g("other", { path: f.path, why: why });
  }

  var bySize = new Map();
  good.forEach(function (f) { var k = ext(f.path) + f.file.size; bySize.has(k) ? bySize.get(k).push(f) : bySize.set(k, [f]); });
  var same = [].concat.apply([], Array.from(bySize.values()).filter(function (a) { return a.length > 1; }));
  var byHash = new Map();
  await pool(same, async function (f) {
    try { var k = ext(f.path) + await digest(f.file); byHash.has(k) ? byHash.get(k).push(f.path) : byHash.set(k, [f.path]); }
    catch (e) { unread.add(f.path); }
  }, function (d, n) { tick && tick("compare", d, n); });
  var twin = new Map();
  byHash.forEach(function (a) { if (a.length > 1) { a.sort(); a.forEach(function (p) { twin.set(p, a[0]); }); g("dupes", { paths: a, shared: ext(a[0]) === "package" && !a.every(function (p) { return related(a[0], p); }) }); } });

  var byName = new Map();
  good.filter(function (f) { return ext(f.path) === "ts4script" && !unread.has(f.path); }).forEach(function (f) {
    var k = base(f.path).toLowerCase(); byName.has(k) ? byName.get(k).push(f.path) : byName.set(k, [f.path]); });
  byName.forEach(function (a) {
    var kinds = new Set(a.map(function (p) { return twin.get(p) || p; }));
    if (kinds.size > 1) g("versions", { paths: a.sort() });
  });
  /* Проверенным считаем только мод, который удалось прочитать до конца. */
  var read = mods.filter(function (f) { return !unread.has(f.path); });
  out.packages = read.filter(function (f) { return ext(f.path) === "package"; }).length;
  out.scripts = read.length - out.packages;
  out.unread = Array.from(unread).sort();
  /* Непрочитанный .zip может быть старым скрипт-модом, поэтому с ним папка не «без модов». */
  var maybe = mods.length || out.unread.some(function (p) { return /\.zip$/i.test(p); });
  out.status = !maybe && !out.dirs.length ? "empty" : !out.unread.length && !out.dirs.length ? "full" : read.length ? "partial" : "none";
  Object.keys(out.groups).forEach(function (k) {
    out.groups[k].sort(function (x, y) { var a = x.path || x.paths[0], b = y.path || y.paths[0]; return a < b ? -1 : a > b ? 1 : 0; }); });
  return out;
}

if (typeof module === "object" && module.exports) {
  module.exports = { check: check, locate: locate, cfgDepth: cfgDepth, checkPackage: checkPackage, checkScript: checkScript, norm: norm };
  return;
}

/* ---------- страница ---------- */
var $ = function (id) { return document.getElementById(id); };
var box = $("mc"); if (!box) return;
var T = JSON.parse($("mc-t").textContent), DATA = JSON.parse($("mc-d").textContent), out = $("mc-out"), busy = false;
var ORDER = ["listed", "damaged", "deep", "deepPackage", "dupes", "versions", "update", "other"];
var HOT = { listed: 1, damaged: 1, deep: 1 };

function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
function day(x) { return new Date(x).toLocaleDateString(document.documentElement.lang, { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }); }
function say(text, cls) { out.replaceChildren(el("p", cls || "mc-note", text)); }
function row(k, x) {
  if (x.paths) return x.paths.join("\n") + (x.shared ? "\n→ " + T.shared : "");
  var s = x.path;
  if (k === "listed") s += "\n→ " + x.mod.name + " (" + x.mod.by + "): " + x.mod.why;
  if (k === "update") s += "\n→ " + fill(T.u_row, { m: x.mod.name + " (" + x.mod.by + ")", d: day(Date.parse(x.mod.date)), f: day(x.mtime) });
  if (x.why) s += "\n→ " + T["y_" + x.why];
  return s;
}
function show(r) {
  var frag = document.createDocumentFragment(), text = [];
  var n = ORDER.reduce(function (a, k) { return a + (r.groups[k] || []).length; }, 0);
  if (r.status === "empty" && !(r.known && n)) return say(T.nomods, "mc-warn");
  var sum = fill(T.sum, { p: r.packages, s: r.scripts });
  var head = n ? fill(T.h_found, { n: n }) : { full: T.h_clean, partial: T.h_partial, none: T.h_none }[r.status];
  frag.append(el("h2", "", head), el("p", "mc-note", sum)); text.push(head, sum);
  var warn = function (s) { frag.append(el("p", "mc-warn", s)); text.push(s); };
  if (r.status === "none") warn(T.none);
  else if (!n) { if (r.status === "partial") warn(T.partial); else frag.append(el("p", "", T.clean)); }
  if (r.unread.length) warn(fill(T.unread, { n: r.unread.length }));
  if (r.dirs.length) warn(fill(T.unread_dirs, { n: r.dirs.length }));
  if (!r.known) warn(T.unknown);
  ORDER.forEach(function (k) {
    var items = r.groups[k]; if (!items) return;
    var c = el("section", "mc-card" + (HOT[k] ? " hot" : ""));
    c.append(el("h3", "", T["h_" + k] + ": " + items.length), el("p", "", T["p_" + k]));
    var ul = el("ul", "mc-list"), rows = items.map(function (x) { return row(k, x); });
    rows.slice(0, SHOW).forEach(function (s) { ul.append(el("li", "", s)); });
    c.append(ul);
    if (rows.length > SHOW) {
      var b = el("button", "btn sm mc-ghost", fill(T.more, { n: rows.length - SHOW })); b.type = "button";
      b.onclick = function () { rows.slice(SHOW).forEach(function (s) { ul.append(el("li", "", s)); }); b.remove(); };
      c.append(b);
    }
    frag.append(c);
    text.push("", T["h_" + k] + ": " + items.length, rows.join("\n"));
  });
  if (r.unread.length) text.push("", fill(T.unread, { n: r.unread.length }), r.unread.join("\n"));
  if (r.dirs.length) text.push("", fill(T.unread_dirs, { n: r.dirs.length }), r.dirs.join("\n"));
  if (n || r.status !== "full") {
    var w = el("div", "mc-row"), cp = el("button", "btn sm mc-ghost", T.copy), ok = el("span", "mc-ok"); cp.type = "button"; ok.setAttribute("role", "status");
    cp.onclick = function () { navigator.clipboard.writeText(text.join("\n")).then(function () { ok.textContent = T.copied; }, function () { ok.textContent = T.nocopy; }); };
    w.append(cp, ok); frag.append(w);
  }
  frag.append(el("p", "mc-note", T.limits));
  out.replaceChildren(frag); $("mc-next").hidden = false;
  out.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth", block: "start" });
}

/* Обход папки. Что не открылось, остаётся в списке с пометкой, чтобы не пропасть из результата молча. */
function add(acc, path, file) {
  acc.push({ path: path, file: file });
  if (++acc.n % 200 === 0) say(fill(T.listing, { n: acc.n }));
}
async function sub(acc, path, walk) {
  var d = { path: path, file: null, bad: false }; acc.push(d);
  try { await walk(); } catch (e) { d.bad = true; }
}
async function walkHandle(dir, pre, acc) {
  for await (var h of dir.values()) {
    var p = pre + h.name;
    if (h.kind === "directory") await sub(acc, p + "/", walkHandle.bind(null, h, p + "/", acc));
    else { var f = null; try { f = await h.getFile(); } catch (e) { /* недоступен */ } add(acc, p, f); }
  }
}
function entryFiles(dir) {
  return new Promise(function (res, rej) {
    var rd = dir.createReader(), all = [];
    (function next() { rd.readEntries(function (a) { if (!a.length) return res(all); all = all.concat(a); next(); }, rej); })();
  });
}
async function walkEntry(dir, pre, acc) {
  var list = await entryFiles(dir);
  for (var e of list) {
    var p = pre + e.name;
    if (e.isDirectory) await sub(acc, p + "/", walkEntry.bind(null, e, p + "/", acc));
    else { var f = null; try { f = await new Promise(e.file.bind(e)); } catch (x) { /* недоступен */ } add(acc, p, f); }
  }
}
async function run(name, collect) {
  if (busy) return; busy = true; $("mc-next").hidden = true;
  try {
    say(fill(T.listing, { n: 0 }));
    var acc = []; acc.n = 0;
    await collect(acc);
    var last = 0;
    var r = await check(acc, name, DATA, function (k, d, n) {
      var now = Date.now(); if (now - last > 120) { last = now; say(fill(T[k], { d: d, n: n })); } });
    show(r);
    try { if (window.ym && r.packages + r.scripts) window.ym(+box.dataset.ym, "reachGoal", "mod_check"); } catch (e) { /* счётчик заблокирован */ }
  } catch (e) { say(T.fail, "mc-warn"); }
  finally { busy = false; }
}

var input = $("mc-dir");
$("mc-pick").onclick = async function () {
  if (busy) return;
  if (!window.showDirectoryPicker) return input.click();
  var h;
  try { h = await window.showDirectoryPicker({ id: "sims4mods", mode: "read" }); }
  catch (e) { if (e.name !== "AbortError") input.click(); return; }
  run(h.name, function (acc) { return walkHandle(h, "", acc); });
};
input.onchange = function () {
  var list = Array.from(input.files); if (!list.length) return;
  var name = list[0].webkitRelativePath.split("/")[0];
  run(name, async function (acc) { list.forEach(function (f) { acc.push({ path: f.webkitRelativePath.split("/").slice(1).join("/"), file: f }); }); });
  input.value = "";
};
var drop = $("mc-drop");
["dragenter", "dragover"].forEach(function (t) { drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.add("over"); }); });
["dragleave", "drop"].forEach(function (t) { drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.remove("over"); }); });
drop.addEventListener("drop", function (e) {
  var it = e.dataTransfer.items && e.dataTransfer.items[0], d = it && it.webkitGetAsEntry && it.webkitGetAsEntry();
  if (!d || !d.isDirectory) return busy || say(T.folder, "mc-warn");
  run(d.name, function (acc) { return walkEntry(d, "", acc); });
});
if (/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || !("webkitdirectory" in input)) $("mc-phone").hidden = false;
})(typeof window === "undefined" ? this : window);
