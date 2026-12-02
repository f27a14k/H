function stripPolite(str) {
  var s = str.trim(), tails = ["เลยนะครับ", "เลยครับ", "นะครับ", "นะคะ", "ครับ", "ค่ะ", "นะ", "จ๊ะ", "จ้า"], chg = true;
  while (chg) {
    chg = false;
    for (var i = 0; i < tails.length; i++) {
      var t = tails[i];
      if (s.length > t.length + 3 && s.substring(s.length - t.length) === t) { s = s.substring(0, s.length - t.length).trim(); chg = true; }
    }
  }
  return s;
}

function isThaiChar(c) { return (c >= 3585 && c <= 3630) || (c >= 3632 && c <= 3642) || (c >= 3648 && c <= 3662); }
function isAlphaNum(c) { return (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122); }

function tokenize(text) {
  var out = [], i = 0, n = text.length;
  while (i < n) {
    var c = text.charCodeAt(i);
    if (!isThaiChar(c) && !isAlphaNum(c)) { i++; continue; }
    var best = "";
    for (var d = 0; d < DICT.length; d++) {
      var w = DICT[d];
      if (text.substr(i, w.length) === w && w.length > best.length) best = w;
    }
    if (best.length > 0) { out.push(best); i += best.length; }
    else {
      var chunk = "";
      while (i < n && chunk.length < 4) {
        var cc = text.charCodeAt(i);
        if (!isThaiChar(cc) && !isAlphaNum(cc)) break;
        chunk += text.charAt(i); i++;
      }
      if (chunk.length > 0) out.push(chunk);
    }
  }
  return out;
}

var STOP_W = {"การ":1,"ความ":1,"ที่":1,"ซึ่ง":1,"และ":1,"หรือ":1,"ใน":1,"ของ":1,"ได้":1,"ให้":1,"ไป":1,"มา":1,"เป็น":1,"อยู่":1,"คือ":1,"ช่วย":1,"ขอ":1,"อยาก":1,"จะ":1,"ทำ":1,"มี":1,"ไม่":1,"เรา":1,"ผม":1,"คุณ":1,"มัน":1,"นี้":1,"นั้น":1,"อย่าง":1,"มาก":1,"ขึ้น":1,"ลง":1,"กับ":1,"แต่":1,"ต่อ":1,"เพื่อ":1,"เพราะ":1,"ช่วยให้":1,"ทำให้":1};

function extractKeywords(text) {
  var toks = tokenize(text), res = [];
  for (var i = 0; i < toks.length; i++) {
    var t = toks[i].toLowerCase();
    if (t.length >= 2 && !STOP_W[t]) res.push(t);
  }
  return res;
}

function expandSynonyms(kwList) {
  var expanded = kwList.slice(0);
  for (var i = 0; i < kwList.length; i++) {
    var w = kwList[i];
    for (var g = 0; g < SYN_GROUPS.length; g++) {
      var grp = SYN_GROUPS[g], found = false;
      for (var k = 0; k < grp.length; k++) { if (w.indexOf(grp[k]) !== -1 || grp[k].indexOf(w) !== -1) found = true; }
      if (found) { for (var m = 0; m < grp.length; m++) { if (expanded.indexOf(grp[m]) === -1) expanded.push(grp[m]); } }
    }
  }
  return expanded;
}

function learnNewWords(text) {
  var toks = tokenize(text);
  for (var i = 0; i < toks.length; i++) { if (toks[i].length >= 3 && DICT.indexOf(toks[i]) === -1) DICT.push(toks[i]); }
}

function detectDialogueAct(text) {
  var lower = text.toLowerCase(), qW = ["ไหม", "มั้ย", "หรือเปล่า", "ยังไง", "อย่างไร", "ทำไม", "อะไร", "ที่ไหน", "เมื่อไหร่", "ใคร", "ดี", "?", "หรอ", "เหรอ"];
  for (var i = 0; i < qW.length; i++) { if (lower.indexOf(qW[i]) !== -1) return "QUESTION"; }
  var vW = ["เครียด", "กังวล", "ท้อ", "เหนื่อย", "กลัว", "ปวดหัว", "กดดัน", "หมดไฟ", "เบื่อ", "ง่วง", "หิว", "ขี้เกียจ", "รถติด", "ฝนตก", "เงินหมด"];
  for (var j = 0; j < vW.length; j++) { if (lower.indexOf(vW[j]) !== -1) return "VENT"; }
  return text.length <= 16 ? "SHORT_ACK" : "CHAT";
}

function buildBridge(act) {
  if (act === "VENT") return ["เข้าใจความรู้สึกเลย ", "โห เอาจริงนะ ", "ฟังแล้วเห็นภาพเลย "][Math.floor(Math.random() * 3)];
  if (act === "SHORT_ACK") return ["จริงเลย ", "เนอะ ใช่ไหมล่ะ ", "ฮ่าๆ เห็นด้วยสุดๆ "][Math.floor(Math.random() * 3)];
  if (act === "QUESTION" && app.botCtx.length > 0) return ["พูดถึงเรื่องนี้ ", "ถ้าเอาตามมุมเรานะ ", "เรื่องนี้บอกเลยว่า "][Math.floor(Math.random() * 3)];
  return "";
}

function buildFollowUpQuestion(act) {
  if (!app.askBack) return "";
  if (act === "SHORT_ACK") return [" แล้วฝั่งคุณล่ะเป็นเหมือนกันไหมครับ?", " ปกติคุณเจอแบบนี้บ่อยไหมครับ?", " คุณมีวิธีแก้ยังไงบ้างครับ?"][Math.floor(Math.random() * 3)];
  if (act === "VENT") return [" วันนี้เจอเรื่องหนักมาใช่ไหมครับ?", " อยากเล่าเพิ่มอีกไหมครับ เราฟังอยู่นะ"][Math.floor(Math.random() * 2)];
  return "";
}

function pickEnding(rlhfScore, isVent) {
  var pool = isVent ? ["นะครับ", "เสมอนะครับ", "ทีละก้าวนะครับ", "ได้เลยนะครับ"] : (rlhfScore >= 1.0 ? ["ได้จริงครับ", "เลยทีเดียวครับ", "ชัดเจนยิ่งขึ้นครับ", "อย่างแน่นอนครับ"] : ["ครับ", "เลยครับ", "ครับผม", "เหมือนกันครับ"]);
  var tag = isVent ? "Pool:Empathy" : (rlhfScore >= 1.0 ? "Pool:HighWeight" : "Pool:Norm"), chosen = pool[0];
  for (var a = 0; a < 5; a++) { var cand = pool[Math.floor(Math.random() * pool.length)]; if (cand !== app.lastEnd) { chosen = cand; break; } }
  app.lastEnd = chosen; return { word: chosen, tag: tag };
}

function replaceAllStr(str, find, rep) {
  var res = "", i = 0;
  while (i < str.length) { if (str.substr(i, find.length) === find) { res += rep; i += find.length; } else { res += str.charAt(i); i++; } }
  return res;
}

function evalSafe(expr) {
  for (var i = 0; i < expr.length; i++) { if ("0123456789+-*/().".indexOf(expr.charAt(i)) === -1) return null; }
  try { var r = (new Function("return (" + expr + ");"))(); if (typeof r === "number" && isFinite(r)) return r; } catch (e) {}
  return null;
}

function tryMath(text) {
  var s = ""; for (var i = 0; i < text.length; i++) { if (text.charAt(i) !== " ") s += text.charAt(i).toLowerCase(); }
  var eqIdx = s.indexOf("=");
  if (eqIdx > 0 && s.indexOf("x") !== -1) {
    var lhs = s.substring(0, eqIdx), rhs = parseFloat(s.substring(eqIdx + 1));
    if (!isNaN(rhs)) {
      var v0 = evalSafe(replaceAllStr(lhs, "x", "(0)")), v1 = evalSafe(replaceAllStr(lhs, "x", "(1)"));
      if (v0 !== null && v1 !== null && (v1 - v0) !== 0) return "คำตอบของสมการ " + text + " คือ x = " + (Math.round(((rhs - v0) / (v1 - v0)) * 10000) / 10000) + " ครับ";
    }
  }
  for (var j = 0; j < s.length; j++) { if ("+-*/".indexOf(s.charAt(j)) !== -1) { var val = evalSafe(s); if (val !== null) return "ผลลัพธ์ของ " + text + " เท่ากับ " + (Math.round(val * 10000) / 10000) + " ครับ"; } }
  return null;
}
