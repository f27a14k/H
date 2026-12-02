// ==========================================
// Mini-GPT V17.0 - ไฟล์ที่ 2: ประมวลผลภาษาและคณิตศาสตร์ (nlp.js)
// ==========================================

function stripPolite(str) {
  var s = str.trim();
  var tails = ["เลยนะครับ", "เลยครับ", "นะครับ", "นะคะ", "ครับ", "ค่ะ", "นะ", "จ๊ะ", "จ้า"];
  var chg = true;
  while (chg) {
    chg = false;
    for (var i = 0; i < tails.length; i++) {
      var t = tails[i];
      if (s.length > t.length + 3 && s.substring(s.length - t.length) === t) {
        s = s.substring(0, s.length - t.length).trim();
        chg = true;
      }
    }
  }
  return s;
}

function isThaiChar(c) { return (c >= 3585 && c <= 3630) || (c >= 3632 && c <= 3642) || (c >= 3648 && c <= 3662); }
function isAlphaNum(c) { return (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122); }

function matchDictAt(text, pos) {
  var best = "";
  for (var d = 0; d < DICT.length; d++) {
    var w = DICT[d];
    if (text.substr(pos, w.length) === w && w.length > best.length) {
      best = w;
    }
  }
  return best;
}

function tokenize(text) {
  var out = [], i = 0, n = text.length;
  while (i < n) {
    var c = text.charCodeAt(i);
    if (!isThaiChar(c) && !isAlphaNum(c)) { i++; continue; }
    
    var best = matchDictAt(text, i);
    if (best.length > 0) {
      out.push(best);
      i += best.length;
    } else {
      var chunk = "";
      while (i < n) {
        var cc = text.charCodeAt(i);
        if (!isThaiChar(cc) && !isAlphaNum(cc)) break;
        if (chunk.length > 0 && matchDictAt(text, i).length > 0) break;
        chunk += text.charAt(i);
        i++;
        if (chunk.length >= 12) break;
      }
      if (chunk.length > 0) out.push(chunk);
    }
  }
  return out;
}

var STOP_W = {"การ":1,"ความ":1,"ที่":1,"ซึ่ง":1,"และ":1,"หรือ":1,"ใน":1,"ของ":1,"ได้":1,"ให้":1,"ไป":1,"มา":1,"เป็น":1,"อยู่":1,"คือ":1,"ช่วย":1,"ขอ":1,"อยาก":1,"จะ":1,"ทำ":1,"มี":1,"ไม่":1,"เรา":1,"ผม":1,"คุณ":1,"มัน":1,"นี้":1,"นั้น":1,"อย่าง":1,"มาก":1,"ขึ้น":1,"ลง":1,"กับ":1,"แต่":1,"ต่อ":1,"เพื่อ":1,"เพราะ":1,"ช่วยให้":1,"ทำให้":1,"ฟังนะ":1};

function extractKeywords(text) {
  var toks = tokenize(text), res = [];
  for (var i = 0; i < toks.length; i++) {
    var t = toks[i].toLowerCase();
    if (t.length >= 2 && !STOP_W[t] && res.indexOf(t) === -1) res.push(t);
  }
  return res;
}

function expandSynonyms(kwList) {
  var expanded = kwList.slice(0);
  for (var i = 0; i < kwList.length; i++) {
    var w = kwList[i];
    for (var g = 0; g < SYN_GROUPS.length; g++) {
      var grp = SYN_GROUPS[g], found = false;
      for (var k = 0; k < grp.length; k++) {
        if (w.indexOf(grp[k]) !== -1 || grp[k].indexOf(w) !== -1) found = true;
      }
      if (found) {
        for (var m = 0; m < grp.length; m++) {
          if (expanded.indexOf(grp[m]) === -1) expanded.push(grp[m]);
        }
      }
    }
  }
  return expanded;
}

function learnNewWords(text) {
  var toks = tokenize(text), added = false;
  for (var i = 0; i < toks.length; i++) {
    var w = toks[i];
    if (w.length >= 3 && !STOP_W[w] && DICT.indexOf(w) === -1) {
      DICT.push(w);
      added = true;
    }
  }
  if (added) {
    try { localStorage.setItem("minigpt_v17_dict", JSON.stringify(DICT)); } catch (e) {}
  }
}

function detectDialogueAct(text) {
  var lower = text.toLowerCase();
  var qW = ["ไหม", "มั้ย", "หรือเปล่า", "ยังไง", "อย่างไร", "ทำไม", "อะไร", "ที่ไหน", "เมื่อไหร่", "ใคร", "ดี", "?", "หรอ", "เหรอ", "เท่าไหร่", "กี่"];
  for (var i = 0; i < qW.length; i++) { if (lower.indexOf(qW[i]) !== -1) return "QUESTION"; }
  var vW = ["เครียด", "กังวล", "ท้อ", "เหนื่อย", "กลัว", "ปวดหัว", "กดดัน", "หมดไฟ", "เบื่อ", "ง่วง", "หิว", "ขี้เกียจ", "รถติด", "ฝนตก", "เงินหมด", "เซ็ง", "เหงา"];
  for (var j = 0; j < vW.length; j++) { if (lower.indexOf(vW[j]) !== -1) return "VENT"; }
  return text.length <= 14 ? "SHORT_ACK" : "CHAT";
}

function buildBridge(act) {
  if (act === "VENT") return ["เข้าใจความรู้สึกเลยครับ ", "โห เอาจริงนะ ", "ฟังแล้วเห็นภาพเลยครับ "][Math.floor(Math.random() * 3)];
  if (act === "SHORT_ACK") return ["จริงเลยครับ ", "เนอะ ใช่ไหมล่ะ ", "เห็นด้วยสุดๆ เลยครับ "][Math.floor(Math.random() * 3)];
  if (act === "QUESTION" && app.botCtx.length > 0) return ["พูดถึงเรื่องนี้ ", "ถ้าเอาตามข้อมูลที่มีนะ ", "เรื่องนี้บอกเลยว่า "][Math.floor(Math.random() * 3)];
  return "";
}

function buildFollowUpQuestion(act, coreLen) {
  if (!app.askBack || coreLen > 75) return "";
  if (act === "SHORT_ACK") return [" แล้วฝั่งคุณล่ะเป็นเหมือนกันไหมครับ?", " ปกติคุณเจอแบบนี้บ่อยไหมครับ?"][Math.floor(Math.random() * 2)];
  if (act === "VENT") return [" วันนี้เจอเรื่องหนักมาใช่ไหมครับ?", " อยากเล่าเพิ่มอีกไหมครับ ผมฟังอยู่นะ"][Math.floor(Math.random() * 2)];
  return "";
}

function pickEnding(rlhfScore, isVent, coreText) {
  var last3 = coreText.slice(-4);
  if (last3.indexOf("ครับ") !== -1 || last3.indexOf("นะคะ") !== -1) return { word: "", tag: "Pool:NaturalEnd" };
  var pool = isVent ? [" นะครับ", " เสมอนะครับ", " ทีละก้าวนะครับ"] : (rlhfScore >= 1.0 ? [" ได้จริงครับ", " ชัดเจนเลยครับ", " อย่างแน่นอนครับ"] : [" ครับ", " เลยครับ", " ครับผม"]);
  var tag = isVent ? "Pool:Empathy" : (rlhfScore >= 1.0 ? "Pool:HighWeight" : "Pool:Norm");
  var chosen = pool[0];
  for (var a = 0; a < 5; a++) {
    var cand = pool[Math.floor(Math.random() * pool.length)];
    if (cand !== app.lastEnd) { chosen = cand; break; }
  }
  app.lastEnd = chosen;
  return { word: chosen, tag: tag };
}

function replaceAllStr(str, find, rep) {
  var res = "", i = 0;
  while (i < str.length) {
    if (str.substr(i, find.length) === find) { res += rep; i += find.length; }
    else { res += str.charAt(i); i++; }
  }
  return res;
}

function evalSafe(expr) {
  if (!expr || expr.length < 3) return null;
  for (var i = 0; i < expr.length; i++) {
    if ("0123456789+-*/().".indexOf(expr.charAt(i)) === -1) return null;
  }
  try {
    var r = (new Function("return (" + expr + ");"))();
    if (typeof r === "number" && isFinite(r)) return r;
  } catch (e) {}
  return null;
}

function tryMath(text) {
  var clean = replaceAllStr(text.toLowerCase(), " ", "");
  var eqIdx = clean.indexOf("=");
  if (eqIdx > 0 && clean.indexOf("x") !== -1) {
    var lhs = clean.substring(0, eqIdx), rhs = parseFloat(clean.substring(eqIdx + 1));
    if (!isNaN(rhs)) {
      var v0 = evalSafe(replaceAllStr(lhs, "x", "(0)")), v1 = evalSafe(replaceAllStr(lhs, "x", "(1)"));
      if (v0 !== null && v1 !== null && (v1 - v0) !== 0) {
        return "คำตอบของสมการ " + text + " คือ x = " + (Math.round(((rhs - v0) / (v1 - v0)) * 10000) / 10000) + " ครับ";
      }
    }
  }
  var match = text.match(/[\d\(\)\.\s]+[\+\-\*\/][\d\(\)\.\s\+\-\*\/]+/);
  if (match) {
    var expr = replaceAllStr(match[0], " ", "");
    var val = evalSafe(expr);
    if (val !== null) {
      return "ผลลัพธ์ของ " + expr + " เท่ากับ " + (Math.round(val * 10000) / 10000) + " ครับ";
    }
  }
  return null;
}
// --- จบไฟล์ nlp.js สมบูรณ์ ---
            
