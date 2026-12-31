/* Проверка файла ошибки Sims 4 прямо в браузере. Собирается tools/log_reader.py из tools/log_reader.src.js.
   Разбор перенесён из программы (moddoctor/logs.py, errinfo.py, errcodes.py); правила подставляет сборка.
   Файл никуда не отправляется: разбор не делает ни одного сетевого запроса. «Поделиться» отдаёт только показанный
   игроку текст (shareText) и только по нажатию; в Метрику уходит лишь способ, без текста и имени мода. */
(function (root) {
"use strict";
var DATA = {"rules":[{"id":"memory","exc":["^MemoryError\\b"],"text":[],"mod":"any","lib":false,"warn":true},{"id":"recursion","exc":["^RecursionError\\b","maximum recursion depth"],"text":[],"mod":"any","lib":false,"warn":true},{"id":"file_locked","exc":["^PermissionError\\b","WinError (5|32|33)\\b","Permission denied","being used by another process","Access is denied"],"text":[],"mod":"any","lib":false,"warn":true},{"id":"file_missing","exc":["^FileNotFoundError\\b","No such file or directory","WinError (2|3)\\b"],"text":[],"mod":"any","lib":false,"warn":true},{"id":"os_error","exc":["^(OSError|IOError|WindowsError)\\b"],"text":[],"mod":"any","lib":false,"warn":true},{"id":"encoding","exc":["^Unicode(De|En)codeError\\b","codec can'?t (de|en)code","invalid (start|continuation) byte","^UnicodeError\\b"],"text":[],"mod":"any","lib":false,"warn":true},{"id":"import_library","exc":["^(ModuleNotFoundError|ImportError)\\b"],"text":[],"mod":"any","lib":true,"warn":true},{"id":"import_generic","exc":["^(ModuleNotFoundError|ImportError)\\b","cannot import name","No module named"],"text":[],"mod":"any","lib":false,"warn":true},{"id":"pack_safe","exc":["^UnavailablePackSafeResource"],"text":[],"mod":"any","lib":false,"warn":false},{"id":"missing_pack","exc":[],"text":["\\b(expansion|game|stuff)\\s+pack\\b.{0,60}\\b(missing|not installed|required|unavailable)","\\b(missing|requires?|not installed|unavailable)\\b.{0,40}\\b(expansion|game|stuff)\\s+pack\\b","\\bpacks?\\s+(is |are )?(not installed|missing|unavailable|not owned)","\\b(EP|GP|SP|FP)\\d\\d\\b.{0,40}\\b(missing|not installed|unavailable|required)","\\bentitlement\\b.{0,40}\\b(missing|not|failed)"],"mod":"any","lib":false,"warn":true},{"id":"tuning","exc":[],"text":["Failed to load tuning","Error (while )?parsing (tuning|xml)","Error parsing\\b","Tuning instance\\b.{0,200}\\bnot found","\\bnot found in tuning\\b","Unable to (load|find|resolve) (tuning|resource|instance)","\\binvalid tuning\\b","TuningLoadError|TunableTypeError|InvalidTuning"],"mod":"any","lib":false,"warn":false},{"id":"attr_module","exc":["^AttributeError: (module|type object) '[^']+' has no attribute"],"text":[],"mod":"yes","lib":false,"warn":true},{"id":"attr_none","exc":["^AttributeError: 'NoneType' object has no attribute"],"text":[],"mod":"yes","lib":false,"warn":true},{"id":"attr_object","exc":["^AttributeError\\b"],"text":[],"mod":"yes","lib":false,"warn":true},{"id":"type_args","exc":["^TypeError: .*takes (from )?\\d+ (to \\d+ )?positional arguments? but \\d+","^TypeError: .*missing \\d+ required (positional|keyword-only) arguments?","^TypeError: .*got an unexpected keyword argument","^TypeError: .*got multiple values for","^TypeError: .*takes no (keyword )?arguments"],"text":[],"mod":"yes","lib":false,"warn":true},{"id":"key_error","exc":["^KeyError\\b"],"text":[],"mod":"yes","lib":false,"warn":true},{"id":"index_error","exc":["^IndexError\\b"],"text":[],"mod":"yes","lib":false,"warn":true},{"id":"value_error","exc":["^ValueError\\b"],"text":[],"mod":"yes","lib":false,"warn":true},{"id":"zone_load","exc":[],"text":["zone[ _-]?spin[ _-]?up","Error during zone load","(error|exception)s? (while|during) (loading|travel(l?ing)?|zone)","Exception while .{0,80}zone","\\bzone load(ing)? (error|failed)"],"mod":"no","lib":false,"warn":true},{"id":"game_only","exc":[],"text":[],"mod":"no","lib":false,"warn":false},{"id":"mod_generic","exc":[],"text":[],"mod":"yes","lib":false,"warn":true}],"uiRules":[{"id":"ui_game","exc":[],"text":[],"mod":"no","lib":false,"warn":false},{"id":"ui_mod","exc":[],"text":[],"mod":"yes","lib":false,"warn":true}],"libs":[{"name":"Sims 4 Community Library (S4CL)","modules":["sims4communitylib"],"files":["sims4communitylib*"]},{"name":"Lot 51 Core Library","modules":["lot51_core"],"files":["lot51_core*"]},{"name":"XML Injector","modules":["xml_injector","xmlinjector"],"files":["xmlinjector*","xml_injector*"]},{"name":"Better Exceptions","modules":["tmex","betterexceptions","tmex_betterexceptions","better_exceptions"],"files":["betterexceptions*","better_exceptions*","tmex_betterexceptions*"]},{"name":"MC Command Center (основной файл mc_cmd_center)","modules":["mc_cmd_center","mc_utils","deaderpool","mc_bills","mc_cmd_center_cmd","mc_cmd_center_dlg","mc_cmd_center_tuning","mc_cmd_version","mc_dialogs","mc_file_io","mc_injections","mc_logging","mc_occult_utils","mc_settings","mc_shared_alarms","mc_shared_utils","mc_story_actions","mc_workaround"],"files":["mc_cmd_center*"]},{"name":"TurboLib (от TURBODRIVER)","modules":["turbolib","turbolib2"],"files":["turbolib*"]},{"name":"WickedWhims","modules":["wickedwhims"],"files":["wickedwhims","turbodriver_wickedwhims_scripts"]},{"name":"Lumpinou Toolbox","modules":["lumpinou_toolbox","lumpinou_core"],"files":["lumpinou_toolbox*","lumpinou_core*"]},{"name":"Basemental","modules":["basemental"],"files":["basemental","basementaldrugs","basemental_drugs"]}],"windows":["pie[_ ]?menu","ui_dialog_picker|\\bpicker","ui_dialog_notification|\\bnotification","ui_dialog","\\bcas\\b|create[ _]?a[ _]?sim","build[_ ]?buy|buildbuy","\\bgallery\\b","loading[_ ]?screen","scaleform|actionscript|\\.swf\\b|\\bgfx\\b"],"contexts":["zone[ _-]?spin[ _-]?up|zone load|during zone|loading (the )?zone|\\btravel","\\b(save|saving)[ _]?(game|slot|file)?\\b.{0,30}\\b(error|fail|exception)|error (while )?saving"],"harmless":["UnavailablePackSafeResourceError"],"codes":{"0xc000007b":"error-0xc000007b","0xc0000005":"error-0xc0000005","0xc0000142":"error-0xc0000142","0xc0000135":"","0xc0000409":"","0xc0000374":"","0xe06d7363":"","0x887a0006":"error-0x887a0006","0x887a0005":"error-0x887a0006","123":"error-102-123","109":"","110":"error-110","532":"","800":"error-801","801":"error-801","102":"error-102-123","125":"error-102-123","127":"error-102-123","129":"error-102-123","131":"error-102-123","122":"","111":"","132":"","135":"error-135","13":"error-13","21":"error-21-22","22":"error-21-22","12":"","135dec40":"error-135dec40","de4ee14f":"error-de4ee14f","ed35e0ea":"","error on our end":"error-on-our-end"}};

var MAX_READ = 6000000;                 // как MAX_LOG_READ программы: свежие отчёты дописываются в конец
var TB = "Traceback (most recent call last)";
var GENERIC = set("utils util common helpers helper core lib data config main base tools settings tuning scripts script mod mods");
var GAME_SEGMENTS = set("core simulation server shared base lib python t: ingame gameplay scripts sims4 encodings importlib collections unittest site-packages");
var GAME_ROOTS = set("core server simulation shared");
var LOAD_FUNCS = set("load_from_xml load_data_into_class_instances _load_tunable load_etree_node _load_definition_and_tuning feed _load_node");
var MCCC_PARTS = set("mc_career mc_cas mc_cheats mc_cleaner mc_clubs mc_control mc_dresser mc_gedcom mc_occult mc_population mc_pregnancy mc_tuner mc_woohoo");

function set(s) { var o = Object.create(null); s.split(" ").forEach(function (x) { o[x] = 1; }); return o; }
function fill(s, v) { return s.replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }); }
function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
function all(rx, s) { var out = [], m; rx.lastIndex = 0; while ((m = rx.exec(s))) { out.push(m); if (m[0] === "") rx.lastIndex++; } return out; }
function lines(s) { return s.split(/\r\n|[\n\r\v\f\x1c-\x1e\x85\u2028\u2029]/); }
function count(s, x) { return s.split(x).length - 1; }
function base(p) { return p.split(/[\\/]/).pop(); }
var NAMED = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0" };
function unesc(s) {
  return s.replace(/&(?:#(\d{1,7});?|#[xX]([0-9a-fA-F]{1,6});?|(amp|lt|gt|quot|apos|nbsp);)/g, function (m, d, h, n) {
    if (n) return NAMED[n];
    var c = d ? parseInt(d, 10) : parseInt(h, 16);
    if (c === 13) return "\r";
    return c > 0 && c < 0x110000 && !(c >= 0xd800 && c < 0xe000) ? String.fromCodePoint(c) : "\ufffd";
  });
}
function htmlText(raw) {
  return unesc(raw.replace(/<br\s*\/?>|<\/(p|div|tr|li|pre|h\d|table)>/gi, "\n").replace(/<[^>]+>/g, ""));
}

/* ---------- чтение ---------- */
function decode(bytes, start) {
  // bytes — прочитанный кусок, start.bom — первые два байта всего файла, start.cut — начало файла отрезано
  var b0 = start.bom[0], b1 = start.bom[1], bom16 = (b0 === 255 && b1 === 254) || (b0 === 254 && b1 === 255);
  var odd = 0, even = 0, n = Math.min(400, bytes.length);
  for (var i = 0; i < n; i++) if (bytes[i] === 0) { if (i % 2) odd++; else even++; }
  var enc = bom16 || (odd > 100 && even * 5 < n / 2) ? (b0 === 254 && b1 === 255 ? "utf-16be" : "utf-16le") : "utf-8";
  var text = new TextDecoder(enc).decode(bytes).replace(/^\ufeff/, "").replace(/\0/g, "");
  if (start.cut) {
    var k = text.indexOf("<report>");
    if (k < 0) k = text.indexOf(TB);
    if (k < 0) k = text.indexOf("\n") + 1;
    text = text.slice(Math.max(0, k));
  }
  return text;
}
function looksBinary(bytes) {
  var h = String.fromCharCode.apply(null, bytes.subarray(0, 8));
  if (/^(DBPF|PK\x03\x04|MZ|Rar!|7z\xbc|%PDF|\x89PNG|\xff\xd8\xff|GIF8|RIFF)/.test(h)) return true;
  if ((bytes[0] === 255 && bytes[1] === 254) || (bytes[0] === 254 && bytes[1] === 255)) return false;
  var bad = 0, n = Math.min(2000, bytes.length);
  for (var i = 0; i < n; i++) if (bytes[i] < 9 && bytes[i] > 0) bad++;
  return n > 0 && bad * 20 > n;
}

/* ---------- отчёты ---------- */
var TIME_RE = /(?:createtime>|Exception\s*Date|Scan\s*Date|Date\/Time|Time\s*of\s*Exception|Exception\s*Time)[^0-9]{0,60}?(\d{4})-(\d\d)-(\d\d)[ T](\d\d):(\d\d)(?::(\d\d))?/i;
var GAME_VER = /(?:Game\s*Version|buildsignature>)[^0-9]{0,80}?(1\.\d{2,3}\.\d{1,4}\.\d{3,5})/i;
function reportTime(t, mt) {
  var m = TIME_RE.exec(t);
  if (!m) return mt;
  var d = new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)).getTime();
  return isNaN(d) ? mt : d;
}
function gameVersion(t) { var m = GAME_VER.exec(t); return m ? m[1] : ""; }

var MCCC_HEAD = /MC Command Center Last Exception\s+([A-Z][a-z]{2})\s+(\d{1,2})\s*-\s*(\d\d):(\d\d):(\d\d)\s+Summary/gi;
var MCCC_FRAME = /^\s*File '([^']+)', line (\d+), in ([\w<>.]+)/gm;
var MCCC_EXC = /\(([A-Za-z_][\w.]*(?:Error|Exception|Warning|Exit|Interrupt))(?::\s*([\s\S]*?))?\)\s*,?\s*$/;
var MCCC_HOOK = /\b(?:target|original|target_function|original_function)\s*:\s*<function Logger\.exception\b/;
var MON = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
function mcccWhen(h, mt) {
  var mon = MON.indexOf(h[1].toLowerCase()), y = new Date(mt).getFullYear();
  if (mon < 0) return mt;
  for (var k = 0; k < 2; k++) {
    var t = new Date(y - k, mon, +h[2], +h[3], +h[4], +h[5]).getTime();
    if (t <= mt + 2 * 864e5) return t;
  }
  return mt;
}
function mcccReports(raw, mt) {
  var heads = all(MCCC_HEAD, raw), ver = heads.length ? gameVersion(raw) : "";
  return heads.map(function (h, i) {
    var block = htmlText(raw.slice(h.index + h[0].length, i + 1 < heads.length ? heads[i + 1].index : raw.length));
    var mm = /Error message:\s*([\s\S]*?)(?:,\s*CategoryID:[^\n]*|\n\s*Pretty Error CallStack|\n\s*Full Error CallStack|$)/.exec(block);
    var message = (mm ? mm[1] : "").trim();
    var k = block.indexOf("Full Error CallStack"), stack = k >= 0 ? block.slice(k) : "", frames = [];
    var marks = all(MCCC_FRAME, stack);
    for (var j = 0; j < marks.length; j++) {
      var chunk = stack.slice(marks[j].index + marks[j][0].length, j + 1 < marks.length ? marks[j + 1].index : stack.length);
      if (MCCC_HOOK.test(chunk)) break;          // дальше — уже запись ошибки в журнал
      frames.push('  File "' + marks[j][1] + '", line ' + marks[j][2] + ", in " + marks[j][3]);
    }
    if (frames.length > 110) frames = frames.slice(0, 10).concat(frames.slice(-100));
    var em = MCCC_EXC.exec(message), type = em ? em[1].split(".").pop() : "";
    var msg = em ? (em[2] || "").replace(/\s+/g, " ").trim() : "";
    var headText = em ? message.slice(0, em.index).trim() : message;
    if (em && !msg) msg = headText.replace(/^\[[\w.\-]+\]\s*/, "").replace(/\s+/g, " ").trim().slice(0, 300);
    var text = headText + "\n";
    if (frames.length || type) {
      text += TB + ":\n" + frames.map(function (f) { return f + "\n"; }).join("");
      text += (type ? type + ": " + msg : message ? lines(message).pop() : "") + "\n";
    }
    return { text: text, when: mcccWhen(h, mt), version: ver };
  });
}
function reports(raw, isHtml, mt) {
  var r = mcccReports(raw, mt);
  if (r.length) return r;
  var out = all(/<report>([\s\S]*?)<\/report>/gi, raw).map(function (m) {
    var d = /<desyncdata>([\s\S]*?)<\/desyncdata>/i.exec(m[1]);
    return { text: d ? unesc(d[1]) : htmlText(m[1]), when: reportTime(m[1], mt), version: gameVersion(m[1]) };
  });
  if (!out.length) out.push({ text: isHtml ? htmlText(raw) : unesc(raw), when: reportTime(raw, mt), version: gameVersion(raw) });
  return out;
}

/* ---------- трассировки ---------- */
var CHAINED = /During handling of the above exception|The above exception was the direct cause/i;
var EXC_LINE = /^\s*((?:[A-Za-z_]\w*\.)*(?:[A-Za-z_]\w*(?:Error|Exception|Exit|Interrupt|Warning|Iteration)|Exception|Warning))(?::\s*(.*))?$/;
function parseExc(line) {
  if (!line || /^\s*File /.test(line)) return null;
  var m = EXC_LINE.exec(line.replace(/\s+$/, ""));
  if (!m) return null;
  return [m[1].split(".").pop(), (m[2] || "").trim().replace(/rtim=\d+$/, "").trim()];
}
function traces(text) {
  var parts = text.split(TB), out = [], chained = false;
  for (var i = 1; i < parts.length; i++) {
    var seg = parts[i].slice(0, 20000), tail = CHAINED.test(seg.slice(-300));
    if (!chained) {
      var ls = [], exc = null, seen = false, src = lines(seg.split(CHAINED)[0]);
      for (var j = 0; j < src.length; j++) {
        ls.push(src[j]);
        if (/File "([^"]+)"/.test(src[j])) { seen = true; continue; }
        var p = parseExc(src[j]);
        if (p && (seen || !/^[ \t]/.test(src[j]))) { exc = p; break; }
      }
      var block = ls.join("\n");
      var fr = all(/File "([^"]+)"(?:, line (\d+))?(?:, in ([\w<>.]+))?/g, block);
      out.push({ frames: fr.map(function (m) { return m[1]; }), lines: fr.map(function (m) { return m[2] || ""; }),
        funcs: fr.map(function (m) { return m[3] || ""; }), type: exc ? exc[0] : "", msg: exc ? exc[1] : "", block: block });
    }
    chained = tail;
  }
  return { header: parts[0].slice(0, 3000), list: out };
}
function isGame(segs) {
  function has(x) { return segs.indexOf(x) >= 0; }
  return segs.length > 0 && (segs[0] === "t:" || (has("ingame") && has("gameplay")) || (has("game") && has("bin") && has("python")) ||
    (has("data") && has("simulation")) || (segs[0] in GAME_ROOTS && segs.length >= 2 && /\.pyc?$/.test(segs[segs.length - 1])));
}
function segsOf(p) { return p.split(/[\\/]/).filter(Boolean); }

/* ---------- кому принадлежит кадр ---------- */
function libByModule(m) {
  var top = String(m || "").trim().replace(/^['"]+|['"]+$/g, "").split(".")[0].toLowerCase().replace(/-/g, "_");
  return DATA.libs.filter(function (l) { return l.modules.indexOf(top) >= 0; })[0] || null;
}
function stem(n) { return base(n).toLowerCase().replace(/\.ts4script$/, "").replace(/\.package$/, "").trim().replace(/[\s\-]+/g, "_"); }
function libByFile(n) {
  var st = stem(n);
  return DATA.libs.filter(function (l) {
    return l.files.some(function (f) {
      if (f.slice(-1) !== "*") return st === f;
      f = f.slice(0, -1);
      return st === f || (st.indexOf(f) === 0 && "_.-0123456789 vV".indexOf(st[f.length]) >= 0);
    });
  })[0] || null;
}
function looksCore(n) {
  var st = stem(n);
  if (/(?<![a-z])(?:not|non|no)[\s_\-]*required(?![a-z])|(?<![a-z])optional(?![a-z])/i.test(st)) return false;
  return /core[\s_\-]?lib|core[\s_\-]?(?:required|base)|[_\-\s(]required(?![a-z])|corelibrary/i.test(st);
}
function libOf(inner, name) {
  var top = inner.split("/")[0].replace(/\.pyc$/, "").replace(/\.py$/, "");
  return libByModule(top) || (top.toLowerCase() in MCCC_PARTS ? libByModule("mc_cmd_center") : null) || libByFile(name);
}
function owner(path) {
  var low = path.toLowerCase().replace(/[-_]/g, "");
  if (low.indexOf("betterexceptions") >= 0 || low.indexOf("moddoctorstats") >= 0 || low.indexOf("moddoctorautotest") >= 0) return null;
  var raw = segsOf(path), segs = raw.map(function (s) { return s.toLowerCase(); }), mi = segs.lastIndexOf("mods");
  for (var i = 0; i < segs.length; i++) {
    if (/\.ts4script$/.test(segs[i])) {
      var inner = raw.slice(i + 1).join("/");
      return { name: raw[i], where: inner, lib: libOf(inner, raw[i]) };
    }
  }
  var k = segs.indexOf("masked");
  if (k > 0 && segs[k - 1] === "sims") return { name: "WickedWhims", where: raw.slice(-2).join("/"), lib: libByModule("wickedwhims") };
  if (isGame(segs)) return null;
  if (!/\.pyc?$/.test(segs[segs.length - 1] || "")) return null;
  if (mi >= 0 && mi + 1 < segs.length) return { name: raw[mi + 1], where: raw.slice(mi + 2).join("/"), lib: libByModule(raw[mi + 1]) };
  // программа здесь ищет мод по модулям установленных скриптов; в браузере их нет — называем сам скрипт и помечаем догадкой
  var s = raw.filter(function (x) { return x !== "." && x !== ".."; }), sl = s.map(function (x) { return x.toLowerCase(); });
  if (!s.length || isGame(sl)) return null;
  for (i = 0; i < s.length; i++) {
    var l = libByModule(s[i].replace(/\.pyc?$/i, ""));
    if (l) return { name: l.name, where: s.slice(-2).join("/"), lib: l, guess: true };
  }
  for (i = s.length - 1; i >= 0; i--) {
    var top = sl[i].replace(/\.pyc?$/, "");
    if (top.length > 2 && !(top in GENERIC) && !(top in GAME_SEGMENTS) && top !== "__init__" && !/:$/.test(top))
      return { name: s[i], where: s.slice(-2).join("/"), lib: null, guess: true };
  }
  return null;
}
var WRAP = /(?:^|_)(?:wrapper|wrapped|wrap|inject|injected|injection|detour|hooked)(?:_|$)/i;
function isWrapper(where, func, next) {
  if (WRAP.test(func || "")) return true;
  if (!/inject|hook|wrap|detour/.test((where || "").toLowerCase())) return false;
  var f = (func || "").toLowerCase(), nf = (next || "").replace(/^_+/, "").toLowerCase();
  return nf.length >= 6 && f.indexOf(nf) >= 0 && nf !== f.replace(/^_+/, "");
}

/* ---------- объяснение ---------- */
function hit(pats, s) { return pats.some(function (p) { return new RegExp(p, "im").test(s); }); }
function classify(type, msg, text, hasMod, ui) {
  var sig = type ? type + ": " + msg : "", mm = /(?:No module named|from|module) '([\w.]+)'/.exec(msg || "");
  var module = mm ? mm[1] : "", lib = module ? libByModule(module) : null, id = "";
  for (var i = 0; i < DATA.rules.length && !id; i++) {
    var r = DATA.rules[i];
    if ((r.mod === "yes" && !hasMod) || (r.mod === "no" && hasMod) || (r.lib && !lib) || (!r.exc.length && !r.text.length)) continue;
    if ((sig && hit(r.exc, sig)) || (r.text.length && hit(r.text, text + "\n" + sig))) id = r.id;
  }
  if (!id) id = ui ? (hasMod ? "ui_mod" : "ui_game") : hasMod ? "mod_generic" : "game_only";
  // «занят другой программой» Windows называет прямо; остальное — просто отказ в доступе, причина неизвестна
  if (id === "file_locked" && !LOCKED.test(sig)) id = "file_access";
  var ctx = [];
  DATA.contexts.forEach(function (p, i) { if (new RegExp(p, "i").test(text || "") && !(id === "zone_load" && i === 0)) ctx.push(i); });
  return { id: id, lib: DATA.ruleById[id].lib && lib ? lib.name : "", module: module, ctx: ctx };
}
var LOCKED = /WinError (?:32|33)\b|being used by another process|another process has locked/i;
function uiWindow(text) {
  for (var i = 0; i < DATA.windows.length; i++) if (new RegExp(DATA.windows[i], "i").test(text)) return i;
  return -1;
}
function tuningIn(msg) {
  return uniq(all(/(?<![\w.])([A-Za-z][A-Za-z0-9]*(?:[:_][A-Za-z0-9]+){2,})(?![\w(.])/g, msg || "").map(function (m) { return m[1]; })
    .filter(function (s) { return s.length >= 10 && /[A-Z]/.test(s); })).slice(0, 4);
}
function tuningCtx(text) {
  var rx = /Instance:\s*\d+\s*\(([^()\s]{4,160})\)|\btuning (?:for|of)\s+([A-Za-z][\w:.\-]{3,160}[\w])|\btuning (?:for|of)\s+<class '(?:[\w]+\.)*?instances\.([\w:\-]{4,160})'>/g;
  return uniq(all(rx, (text || "").slice(0, 3000)).map(function (m) { return (m[1] || m[2] || m[3] || "").replace(/^\.+|\.+$/g, ""); })
    .filter(function (s) { return s.length >= 6; })).slice(0, 4);
}
function normMsg(m) {
  return String(m || "").toLowerCase().replace(/0x[0-9a-f]+/g, "#").replace(/<[^<>]{0,200}>/g, "<>").replace(/\d+/g, "#").replace(/\s+/g, " ").trim().slice(0, 300);
}
function plain(n) { return n.replace(/\s*\(.*\)$/, ""); }

/* ---------- Better Exceptions ---------- */
var TD_PATH = /<td>\s*(\\[^<]+?\.(?:package|ts4script))/i;
function beReport(raw) {
  var out = { cause: null, bad: [], risky: [], when: 0, version: gameVersion(raw) };
  function name(p) { return base(unesc(p).trim()); }
  function isBE(n) { return n.toLowerCase().replace(/[-_ ]/g, "").indexOf("betterexceptions") >= 0; }
  if (/patch day/i.test(raw)) {
    var k = raw.indexOf("badmods");
    out.risky = uniq(all(new RegExp(TD_PATH.source, "gi"), k >= 0 ? raw.slice(k) : raw).map(function (m) { return name(m[1]); })).filter(function (n) { return !isBE(n); });
    return out;
  }
  var m = /Possible Cause[\s\S]*?Confidence:[\s\S]*?(\d+)%[\s\S]*?<td>([\s\S]*?)<\/td>/i.exec(raw);
  if (m) {
    var n = name(m[2].replace(/<[^>]+>/g, "")), r = /<td>Reason<\/td>\s*<td>([\s\S]*?)<\/td>/.exec(raw);
    if (n && !isBE(n)) out.cause = { name: n, conf: +m[1], reason: r ? unesc(r[1].replace(/<[^>]+>|\s+/g, " ")).trim().slice(0, 300) : "" };
  }
  var parts = raw.split(/<div class=['"]sectionHeader['"]>([\s\S]*?)<\/div>/i);
  for (var i = 1; i < parts.length - 1; i += 2) {
    if (!/invalid|broken|outdated|bad|corrupt|missing|incompatible/i.test(parts[i].replace(/<[^>]+>/g, ""))) continue;
    all(/<tr>([\s\S]*?)<\/tr>/g, parts[i + 1]).forEach(function (row) {
      var pm = TD_PATH.exec(row[1]);
      if (pm && row[1].indexOf("deeper than 1 folder") < 0 && !isBE(name(pm[1]))) out.bad.push(name(pm[1]));
    });
  }
  out.bad = uniq(out.bad);
  return out;
}

/* ---------- какой это отчёт ---------- */
// Имя файла говорит это прямо. У вставленного текста (и переименованного файла) имени нет — смотрим содержимое:
// "ui" — ошибка окна, "game" — обычная, "" — по тексту не определить
var HOOK = /ui[\s_\-]?cheats|uicheats/i;
function reportKind(low, raw) {
  if (low.indexOf("lastuiexception") === 0) return "ui";
  if (/^(?:lastexception|mc_lastexception|lastcrash|be[-_ ])/.test(low) || /MC Command Center Last Exception/i.test(raw)) return "game";
  if (/lastUIException/i.test(raw) || /\bError #\d{4}\b/.test(raw) || /^\s*at [\w.$]+(?:::[\w.$]+)?\/[\w.$:<>]+\(\)/m.test(raw)) return "ui";
  var hooked = raw.split(TB).slice(1).some(function (s) {
    var f = all(/File ["'](?:&quot;)?([^"'&]+)/g, s.replace(/&quot;/g, '"')).map(function (m) { return m[1]; });
    return f.some(function (p) { return HOOK.test(p); }) && f.some(function (p) { return /(?:^|[\\/])server[\\/]ui[\\/]/i.test(p); });
  });
  return hooked ? "ui" : "";
}

/* ---------- коды ошибок ---------- */
function codes(text, strict) {
  var TAIL = "[0-9a-fx]{2,16}(?::[0-9a-fx]{2,16})*", out = [], known = DATA.codes, m;
  text = strict ? text.slice(-400000) : text.slice(-20000);
  function add(b, t) {
    b = b.toLowerCase(); if (/^\d+$/.test(b)) b = String(+b);
    t = (t || "").toLowerCase(); if (/^x+$/.test(t)) t = "";
    if (!out.some(function (o) { return o[0] === b && (o[1] === t || !t || !o[1]); })) out.push([b, t]);
  }
  all(new RegExp("(?<![0-9a-z])(135dec40|de4ee14f|ed35e0ea)(?:\\s*:\\s*(" + TAIL + "))?(?![0-9a-z])", "gi"), text).forEach(function (m) { add(m[1], m[2]); });
  // «данные игры отсутствуют или повреждены»: 85262c58:29f00e76:00000000:184e6e3d, с двоеточиями или слитно
  all(/(?<![0-9a-z])(85262c58)((?::?[0-9a-f]{8}){0,3})(?![0-9a-z])/gi, text).forEach(function (m) { add(m[1], (m[2].match(/[0-9a-f]{8}/gi) || []).join(":")); });
  if (/error\s+on\s+our\s+end/i.test(text)) add("error on our end");
  var whole = /^\s*0x[0-9a-f]{4,8}\s*$/i.test(text);
  all(/(?<![0-9a-z])0x([0-9a-f]{4,8})(?![0-9a-z])/gi, text).forEach(function (m) {
    var h = m[1].toLowerCase();
    if (("0x" + h) in known || (!strict && (whole || (h.length === 8 && "c8e".indexOf(h[0]) >= 0)))) add("0x" + h);
  });
  all(/(?<![0-9a-z])(c0{3}[0-9a-f]{4}|e06d7363)(?![0-9a-z])/gi, text).forEach(function (m) { add("0x" + m[1]); });
  all(new RegExp("(?<![0-9a-zа-яё_])(?<!exit )(?<!exit_)(error\\s*code|код\\s*ошибки|error|code|ошибк[аиу]|код)\\s*[:#№=\\-]?\\s*(\\d{1,4})(?:\\s*[:\\-]\\s*(" + TAIL + "))?(?![0-9a-z])", "gi"), text).forEach(function (m) {
    var explicit = /^(error\s*code|код\s*ошибки)$/i.test(m[1]) && +m[2] > 0;
    var short = String(+m[2]) in known && (/^(code|код)$/i.test(m[1]) || /^\s*(?:ошибк[аиу]|error)\s*[:#№=\-]?\s*\d{1,2}\s*$/i.test(text));
    if (m[3] || m[2].length >= 3 || explicit || short) add(m[2], m[3]);
  });
  all(/(?<![0-9a-z:.])(\d{2,4}):([0-9a-fx]{4,16}(?::[0-9a-fx]{2,16})*)(?![0-9a-z:.])/gi, text).forEach(function (m) { if (String(+m[1]) in known) add(m[1], m[2]); });
  if (!out.length && (m = new RegExp("^\\s*(?:error\\s*code|код(?:\\s*ошибки)?)?\\s*[:#]?\\s*(\\d{1,4})(?:\\s*[:\\-]\\s*(" + TAIL + "))?\\s*$", "i").exec(text))) add(m[1], m[2]);
  if (strict) out = out.filter(function (o) { return o[0] !== "error on our end" && !(/^\d+$/.test(o[0]) && !o[1] && (!(o[0] in known) || o[0].length < 3)); });
  return out.slice(0, 12).map(function (o) { return { code: o[0] + (o[1] ? ":" + o[1] : ""), slug: known[o[0]] || "" }; });
}

/* ---------- главное ---------- */
function analyze(raw, name, mtime, pasted) {
  var low = base(name || "").toLowerCase(), kind = reportKind(low, raw), isUi = kind === "ui", isCrash = low.indexOf("lastcrash") === 0;
  var res = { groups: [], harmless: null, be: null, codes: [], crash: isCrash, errors: 0, kind: "ok" };
  if (!raw.trim()) { res.kind = "empty"; return res; }
  var isHtml = /\.html?$/.test(low) || (!name && /<(html|table|td|br|div)\b/i.test(raw));
  if ((/^be[-_ ]/.test(low) && isHtml) || (/better\s*exceptions/i.test(raw) && /Possible Cause[\s\S]{0,4000}?Confidence:/i.test(raw))) {
    res.be = beReport(raw); res.be.when = reportTime(raw, mtime);
  }
  var groups = Object.create(null), order = [], harmless = [];
  function add(exp, type, line, cul, others, conf, via, rep, hasMod, o) {
    var key = [isUi, exp.id, type, cul ? cul.name : o.pkg || (o.tk ? "~" + o.tk : "")].join("\u0001"), g = groups[key];
    if (!g) {
      g = groups[key] = { ui: isUi, id: exp.id, exp: exp, type: type, name: cul ? cul.name : o.pkg || "", guess: !!(cul && cul.guess), count: 0, last: 0,
        line: "", where: "", versions: [], others: [], conf: "", via: "", isLib: "", sigs: [], wrappers: [], tnames: [], hasMod: hasMod, win: -1, libBug: false, callers: 0 };
      order.push(g);
    }
    g.count++;
    if (rep.when >= g.last) { g.last = rep.when; g.line = line; g.where = cul ? cul.where : ""; }
    if (rep.version) g.versions = uniq(g.versions.concat(rep.version));
    g.others = uniq(g.others.concat(others));
    var rank = { high: 3, medium: 2, low: 1, "": 0 };
    if (rank[conf] > rank[g.conf]) g.conf = conf;
    g.via = g.via || via; g.isLib = g.isLib || o.inLib || "";
    if (o.sig) g.sigs = uniq(g.sigs.concat(o.sig));
    if (g.win < 0 && o.win >= 0) g.win = o.win;
    return g;
  }
  var skip = res.be && (res.be.risky.length || res.be.cause || raw.indexOf(TB) < 0);
  if (!skip) reports(raw, isHtml, mtime).forEach(function (rep) {
    var t = traces(rep.text);
    if (!t.list.length) {
      if (isCrash) return;
      var e0 = classify("", "", t.header, false, false);
      if (e0.id === "game_only") return;
      var pm = /([\p{L}\p{N}_\-\[\]()'.&+]{3,120}\.package)(?![\p{L}\p{N}_])/iu.exec(t.header.slice(0, 1500));
      var pkg = pm ? pm[1].replace(/^[\[\]()'":]+/, "") : "";
      var first = lines(t.header).map(function (x) { return x.trim(); }).filter(Boolean)[0] || "";
      add(e0, "", first.slice(0, 240), null, [], pkg ? "low" : "", "", rep, false, { pkg: pkg }).tnames = tuningCtx(t.header);
      return;
    }
    t.list.forEach(function (tr) {
      if (DATA.harmless.indexOf(tr.type) >= 0) {
        harmless.push({ when: rep.when, head: t.header.trim(), names: uniq(tuningCtx(t.header).concat(tuningIn(tr.msg))) });
        return;
      }
      var own = tr.frames.map(owner), n = own.length, kd = -1, wraps = [];
      var game = tr.frames.map(function (f, i) { return !own[i] && isGame(segsOf(f.toLowerCase())); });
      var pairs = [];
      own.forEach(function (o, i) { if (o) { kd = i; pairs.push([o, tr.lines[i]]); } });
      var after = game.slice(kd + 1);
      if (kd >= 0 && after.some(Boolean) && (
          isWrapper(own[kd].where, tr.funcs[kd], tr.funcs[kd + 1]) ||
          (kd > 0 && own[kd - 1] && own[kd - 1].name === own[kd].name && WRAP.test(tr.funcs[kd - 1] || "")) ||
          (game[n - 1] && tr.funcs.slice(kd + 1).some(function (f) { return f in LOAD_FUNCS; })))) {
        wraps = pairs.map(function (p) { return p[0].lib ? plain(p[0].lib.name) : p[0].name; });
        pairs = [];
      }
      if (isUi && pairs.length) {
        var hooks = pairs.filter(function (p) { return HOOK.test(p[0].name); });
        if (hooks.length) {
          wraps = wraps.concat(hooks.map(function (p) { return p[0].name; }));
          pairs = pairs.filter(function (p) { return hooks.indexOf(p) < 0; });
        }
      }
      // тип отчёта неизвестен: UI Cheats мог лишь передать чужую ошибку окна — обвиняем его в последнюю очередь
      var unsure = false;
      if (!kind && pairs.some(function (p) { return HOOK.test(p[0].name); })) {
        var rest = pairs.filter(function (p) { return !HOOK.test(p[0].name); });
        unsure = !rest.length;
        pairs = pairs.filter(function (p) { return HOOK.test(p[0].name); }).concat(rest);
      }
      var owners = pairs.map(function (p) { return p[0]; }), cul = owners[owners.length - 1] || null, via = "", inLib = "", sig = "";
      if (cul && cul.lib) {
        var users = owners.filter(function (o) { return !o.lib; });
        if (users.length) {
          sig = [cul.lib.name, cul.where.toLowerCase(), pairs[pairs.length - 1][1], tr.type, normMsg(tr.msg)].join("\u0001");
          via = plain(cul.lib.name); cul = users[users.length - 1];
        } else inLib = plain(cul.lib.name);
      } else if (cul && looksCore(cul.name)) inLib = cul.name;
      var names = uniq(owners.map(function (o) { return o.name; }));
      var others = cul ? names.filter(function (x) { return x !== cul.name; }) : [];
      var conf = !cul ? "" : unsure ? "low" : names.length === 1 && !via && !cul.guess ? "high" : "medium";
      var ctx = t.header + "\n" + tr.block, exp = classify(tr.type, tr.msg, ctx, owners.length > 0, isUi);
      var tn = uniq(tuningIn(tr.msg).concat(tuningCtx(t.header)));
      var g = add(exp, tr.type, (tr.type ? tr.type + ": " + tr.msg : "").slice(0, 240), cul, others, conf, via, rep, owners.length > 0,
        { inLib: inLib, sig: sig, tk: cul ? "" : tn[0] || normMsg(tr.msg).slice(0, 80), win: isUi ? uiWindow(ctx) : -1 });
      if (!owners.length) g.wrappers = uniq(g.wrappers.concat(wraps));
      if (n && isGame(segsOf(tr.frames[n - 1].toLowerCase()))) g.tnames = uniq(g.tnames.concat(tn));
    });
  });
  // одна и та же ошибка с разными правилами — одна карточка
  var by = Object.create(null), list = [];
  order.forEach(function (g) {
    if (!g.type) { list.push(g); return; }
    var pe = parseExc(g.line), shape = normMsg(pe ? pe[1] : g.line);
    if (!g.name) shape = shape.replace(/^'[^']+' object/, "'…' object");
    var k = [g.type, g.name, shape].join("\u0001"), m = by[k];
    if (!m) { by[k] = g; list.push(g); return; }
    var keep = m, drop = g;
    if (g.id === "tuning" || (m.id !== "tuning" && g.count > m.count)) { keep = g; drop = m; list[list.indexOf(m)] = g; by[k] = g; }
    keep.count += drop.count; keep.last = Math.max(keep.last, drop.last);
    ["versions", "others", "wrappers", "tnames", "sigs"].forEach(function (f) { keep[f] = uniq(keep[f].concat(drop[f])); });
  });
  // одну ошибку внутри библиотеки вызывают разные моды — дело в библиотеке
  var callers = Object.create(null);
  list.forEach(function (g) { g.sigs.forEach(function (s) { callers[s] = uniq((callers[s] || []).concat(g.name)); }); });
  list.forEach(function (g) {
    if (g.via) { g.callers = Math.max.apply(null, g.sigs.map(function (s) { return callers[s].length; }).concat(1)); g.libBug = g.callers >= 2; }
    g.warn = DATA.ruleById[g.id].warn && !(g.id === "missing_pack" && !g.hasMod);
    res.errors += g.count;
  });
  list.sort(function (a, b) { return (b.warn - a.warn) || (b.count - a.count) || (b.last - a.last); });
  res.groups = list;
  if (harmless.length) {
    var ev = 0, hn = [];
    for (var i = 0; i < harmless.length; i++) {
      var h = harmless[i], nx = harmless[i + 1];
      if (nx && nx.when - h.when >= 0 && nx.when - h.when <= 30000 && /Error occurred within the tag named '([^']+)'/i.test(h.head) && /Exception while finalizing tuning/i.test(nx.head)) { hn = hn.concat(nx.names); i++; }
      hn = hn.concat(h.names); ev++;
    }
    res.harmless = { count: ev, names: uniq(hn) };
  }
  res.codes = codes(raw, !pasted || raw.indexOf(TB) >= 0 || /<report>/i.test(raw));
  var be = res.be && (res.be.cause || res.be.bad.length || res.be.risky.length);
  if (!list.length && !res.harmless && !be && !res.codes.length) {
    var known = isCrash || res.be || /<report>|MC Command Center Last Exception/i.test(raw) || raw.indexOf(TB) >= 0;
    res.kind = isCrash ? "crash" : known ? "unclear" : "foreign";
  }
  return res;
}

/* ---------- «Поделиться» ---------- */
// только имя файла мода: без пути, управляющих и невидимых символов, не длиннее 60 знаков. Папка (в ней может быть
// имя пользователя Windows) или что-то непонятное — "", тогда делимся общим текстом
function modName(n) {
  n = base(String(n || "")).replace(/[\p{C}\p{Zl}\p{Zp}<>:"|?*]/gu, " ").replace(/\s+/g, " ").trim();
  if (n === "WickedWhims" || DATA.libs.some(function (l) { return l.name === n; })) return plain(n);
  var m = /^(.*[\p{L}\p{N}].*)(\.(?:ts4script|package|pyc?))$/iu.exec(n);
  if (!m) return "";
  var a = Array.from(m[1]), max = 60 - m[2].length;
  return (a.length > max ? a.slice(0, max - 1).join("").trim() + "…" : m[1]) + m[2];
}
// файл не открылся — это не вина мода, даже если в ошибке назван только он
function sure(g) { return /^file_(?:access|locked)$/.test(g.id) ? "low" : g.conf; }
function shareText(res, T) {
  // первая карточка с названным модом; совет — тот же, что на странице, но без вставок из файла
  var g = res && res.groups.filter(function (x) { return x.name; })[0], be = res && res.be && res.be.cause;
  var m = "", head = "", todo = "";
  if (be) { m = modName(be.name); head = T.v_med; todo = T.todo + " " + T.a_upd; }
  else if (g && g.libBug) { m = modName(g.via) || plain(g.via); head = T.v_lib; todo = fill(T.w_libbug, { lib: m, n: g.callers }); }
  else if (g) {
    m = modName(g.name);
    head = g.isLib ? T.v_lib : sure(g) === "high" ? T.v_high : sure(g) === "medium" ? T.v_med : T.v_low;
    var tip = T.rules[g.id][2].replace(/\{lib\}/g, function () { return plain(g.exp.lib); });
    todo = g.isLib ? fill(T.w_lib, { m: m }) : T.todo + " " + (/\{\w+\}/.test(tip) ? T.a_upd : tip);
  }
  return m ? fill(T.s_line, { h: head, m: m }) + "\n" + todo : T.s_gen;
}

var core = { analyze: analyze, shareText: shareText, modName: modName, decode: decode, looksBinary: looksBinary, MAX_READ: MAX_READ, codes: codes, setData: function (d) { DATA = d; prep(); } };
function prep() { DATA.ruleById = {}; DATA.rules.concat(DATA.uiRules).forEach(function (r) { DATA.ruleById[r.id] = r; }); DATA.ruleById.file_access = DATA.ruleById.file_locked; }
if (DATA) prep();
if (typeof module !== "undefined" && module.exports) { module.exports = core; return; }

/* ---------- страница ---------- */
var box = document.getElementById("lr");
if (!box) return;
var T = JSON.parse(document.getElementById("lr-t").textContent);
var out = document.getElementById("lr-out"), file = document.getElementById("lr-file"), area = document.getElementById("lr-text"), drop = document.getElementById("lr-drop");
var LANG = document.documentElement.lang, run = 0;

// всё, что пришло из файла, попадает на страницу только через textContent
function el(tag, cls, text) { var x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; }
function para(p, s) { if (s) p.appendChild(el("p", "", s)); }
function short(a, n) { return a.slice(0, n).join(", ") + (a.length > n ? " +" + (a.length - n) : ""); }
function when(ms) { return new Date(ms).toLocaleString(LANG, { dateStyle: "medium", timeStyle: "short" }); }
function details(p, rows) {
  var d = el("details"), dl = el("ul");
  d.appendChild(el("summary", "", T.det));
  rows.forEach(function (r) { if (r[1]) { var li = el("li"); li.appendChild(el("b", "", r[0] + ": ")); li.appendChild(el("span", "", r[1])); dl.appendChild(li); } });
  if (dl.children.length) { d.appendChild(dl); p.appendChild(d); }
}
function card(g) {
  var c = el("div", "lr-card" + (g.name && g.hasMod && g.warn ? " hot" : "")), r = T.rules[g.id];
  var v = { lib: plain(g.exp.lib), module: g.exp.module || "?", m: g.name, o: short(g.others, 3), t: short(g.tnames, 2), n: g.callers };
  var head = !g.name ? T.v_none : g.isLib ? T.v_lib : g.libBug ? T.v_lib : sure(g) === "high" ? T.v_high : sure(g) === "medium" ? T.v_med : T.v_low;
  c.appendChild(el("div", "lr-tag", head));
  c.appendChild(el("h3", "", g.libBug ? g.via : g.name || r[0]));
  if (g.name) c.appendChild(el("p", "lr-sub", r[0]));
  // «модов в ней нет» спорило бы с абзацем про моды-перехватчики ниже
  if (!(g.id === "game_only" && g.wrappers.length)) para(c, fill(r[1], v));
  if (g.name) {
    if (g.isLib) para(c, fill(T.w_lib, v));
    else if (g.libBug) para(c, fill(T.w_libbug, { lib: g.via, n: g.callers }));
    else if (g.via) para(c, fill(T.w_via, { lib: g.via, m: g.name }));
    else if (sure(g) === "low") para(c, T.w_low);
    else if (g.others.length) para(c, fill(T.w_med, v));
    else if (!g.guess) para(c, T.w_high);
    if (g.guess && !g.isLib) para(c, fill(T.w_guess, v));
  } else if (g.wrappers.length) para(c, fill(T.w_wrap, { o: short(g.wrappers, 3) }));
  if (g.tnames.length) para(c, fill(T.w_tn, v));
  g.exp.ctx.forEach(function (i) { para(c, T.ctx[i]); });
  if (g.win >= 0) para(c, fill(T.win, { w: T.windows[g.win] }));
  var p = el("p"); p.appendChild(el("b", "", T.todo + " ")); p.appendChild(el("span", "", fill(r[2], v))); c.appendChild(p);
  details(c, [[T.d_exc, g.line], [T.d_where, g.where], [T.d_count, g.count > 1 ? String(g.count) : ""], [T.d_when, g.last ? when(g.last) : ""], [T.d_ver, g.versions.join(", ")]]);
  return c;
}
var EA = ["https://www.ea.com/games/the-sims/the-sims-4/news/update-12-16-2026",
  "https://forums.ea.com/idea/the-sims-4-bug-reports-en/pcmac-game-data-missing-or-damaged-85262c58---corrupt-marketplace-data/13908494"];
function note(text, cls) { out.appendChild(el("p", cls || "lr-note", text)); }
function list(title, names) {
  var c = el("div", "lr-card"), ul = el("ul");
  c.appendChild(el("h3", "", title));
  names.slice(0, 40).forEach(function (n) { ul.appendChild(el("li", "", n)); });
  c.appendChild(ul); if (names.length > 40) para(c, "+" + (names.length - 40));
  out.appendChild(c);
}
// карточка «Поделиться»: до проверки — сама страница, после — вывод. Без нажатия ничего не уходит
var sbox = document.getElementById("lr-share"), say = document.getElementById("lr-say"), said = document.getElementById("lr-ok"), body = "";
var LINK = document.querySelector("link[rel=canonical]").href + "?utm_source=share&utm_medium=crash-reader";
function share(res) {
  body = shareText(res, T);
  document.getElementById("lr-sh").textContent = body === T.s_gen ? T.s_page : T.s_res;
  say.textContent = body + "\n" + T.s_own + " " + LINK; said.textContent = ""; sbox.hidden = false;
  sbox.open = !!res && res.kind === "ok";
}
function shared(how) { if (typeof window.ym === "function") window.ym(+sbox.dataset.ym, "reachGoal", "share", { how: how }); }
function open(url) { window.open(url, "_blank", "noopener,noreferrer"); }
sbox.addEventListener("click", function (e) {
  var b = e.target.closest("button[data-how]"), how = b && b.dataset.how, text = say.textContent;
  if (!b) return;
  said.textContent = "";
  if (how === "system") navigator.share({ text: text }).then(function () { shared(how); }, function () {});
  else if (how === "telegram") { open("https://t.me/share/url?url=" + encodeURIComponent(LINK) + "&text=" + encodeURIComponent(body)); shared(how); }
  else if (how === "whatsapp") { open("https://wa.me/?text=" + encodeURIComponent(text)); shared(how); }
  else Promise.resolve().then(function () { return navigator.clipboard.writeText(text); }).then(function () { said.textContent = T.s_ok; shared(how); }, function () {
    getSelection().selectAllChildren(say); said.textContent = T.s_bad;
  });
});
if (navigator.share) sbox.querySelector("[data-how=system]").hidden = false;

function show(res, name, cut) {
  out.textContent = "";
  out.appendChild(el("h2", "", T.h_res + (name ? ": " + name : "")));
  if (res.crash) note(T.e_crash, "lr-warn");
  if (cut) note(T.n_cut);
  if (res.kind === "empty" || res.kind === "binary" || res.kind === "foreign" || res.kind === "unclear") note(T["e_" + res.kind], "lr-warn");
  var newest = Math.max.apply(null, res.groups.map(function (g) { return g.last; }).concat(res.be ? res.be.when : 0));
  if (newest && Date.now() - newest > 30 * 864e5) note(T.n_old);
  if (res.be) {
    if (res.be.cause) {
      var c = el("div", "lr-card hot");
      c.appendChild(el("div", "lr-tag", fill(T.be_cause, { n: res.be.cause.conf })));
      c.appendChild(el("h3", "", res.be.cause.name)); para(c, res.be.cause.reason); para(c, T.a_upd); out.appendChild(c);
    }
    if (res.be.bad.length) list(T.be_bad, res.be.bad);
    if (res.be.risky.length) list(T.be_risky, res.be.risky);
  }
  res.groups.slice(0, 8).forEach(function (g) { out.appendChild(card(g)); });
  if (res.groups.length > 8) note(fill(T.more, { n: res.groups.length - 8 }));
  if (res.harmless) {
    var h = el("div", "lr-card"), r = T.rules.pack_safe;
    h.appendChild(el("h3", "", r[0])); para(h, r[1]); para(h, r[2]);
    if (res.harmless.names.length) para(h, short(res.harmless.names, 6));
    out.appendChild(h);
  }
  var market = res.codes.filter(function (x) { return /^85262c58/.test(x.code); })[0], others = res.codes.filter(function (x) { return !/^85262c58/.test(x.code); });
  if (market) {
    var mk = el("div", "lr-card hot");
    mk.appendChild(el("h3", "", market.code)); para(mk, T.mk[0]);
    var what = el("p"); what.appendChild(el("b", "", T.todo + " ")); what.appendChild(el("span", "", T.mk[1])); mk.appendChild(what);
    para(mk, T.mk[2]);
    EA.forEach(function (u, i) { var p = el("p"), a = el("a", "", T.mk[3 + i]); a.href = u; a.target = "_blank"; a.rel = "noopener noreferrer"; p.appendChild(a); mk.appendChild(p); });
    out.appendChild(mk);
  }
  if (others.length) {
    var k = el("div", "lr-card"); k.appendChild(el("h3", "", T.codes));
    others.forEach(function (x) { var p = el("p"), a = el("a", "", x.code); a.href = "../" + (x.slug || "error-codes") + "/"; p.appendChild(a); k.appendChild(p); });
    out.appendChild(k);
  }
  document.getElementById("lr-next").hidden = false;
  share(res);
  out.scrollIntoView({ behavior: "smooth", block: "start" });
}
function work(fn) {
  var id = ++run;
  out.textContent = ""; sbox.hidden = true; note(T.busy);
  setTimeout(function () {
    if (id !== run) return;
    try { fn(id); } catch (e) { out.textContent = ""; note(T.e_read, "lr-warn"); share(null); }
  }, 30);
}
function readFile(f) {
  if (!f) return;
  work(function (id) {
    var start = Math.max(0, f.size - MAX_READ); start += start % 2;
    Promise.all([f.slice(0, 2).arrayBuffer(), f.slice(start).arrayBuffer()]).then(function (a) {
      if (id !== run) return;
      var bom = new Uint8Array(a[0]), bytes = new Uint8Array(a[1]);
      if (!start && bytes.length && looksBinary(bytes)) return show({ kind: "binary", groups: [], codes: [] }, f.name, false);
      show(analyze(decode(bytes, { bom: bom, cut: start > 0 }), f.name, f.lastModified || Date.now(), false), f.name, start > 0);
    }).catch(function () { if (id === run) { out.textContent = ""; note(T.e_read, "lr-warn"); share(null); } });
  });
}
file.addEventListener("change", function () { readFile(file.files[0]); file.value = ""; });
document.getElementById("lr-go").addEventListener("click", function () {
  var t = area.value; work(function () { show(analyze(t.slice(-MAX_READ), "", Date.now(), true), "", t.length > MAX_READ); });
});
document.getElementById("lr-clear").addEventListener("click", function () { run++; area.value = ""; out.textContent = ""; document.getElementById("lr-next").hidden = true; share(null); });
["dragenter", "dragover"].forEach(function (n) { document.addEventListener(n, function (e) { e.preventDefault(); drop.classList.add("over"); }); });
document.addEventListener("dragleave", function (e) { if (!e.relatedTarget) drop.classList.remove("over"); });
document.addEventListener("drop", function (e) {
  e.preventDefault(); drop.classList.remove("over");
  var d = e.dataTransfer; if (!d) return;
  if (d.files && d.files.length) readFile(d.files[0]);
});
share(null);
box.classList.add("ready");
})(typeof window !== "undefined" ? window : this);
