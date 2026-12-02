function replaceAllStr(str, find, rep) {
  return str.split(find).join(rep);
}

function stripPolite(str) {
  var s = str.trim();
  var tails = ["นะครับ", "นะคะ", "ครับ", "ค่ะ", "คะ", "จ้า", "นะ"];
  for (var i = 0; i < tails.length; i++) {
    if (s.length > tails[i].length + 2 && s.slice(-tails[i].length) === tails[i]) {
      s = s.slice(0, -tails[i].length).trim();
    }
  }
  return s;
}

function tokenize(text) {
  var clean = text.toLowerCase().replace(/[^\u0E00-\u0E7Fa-z0-9\s]/g, " ");
  var parts = clean.split(/\s+/);
  var tokens = [];
  for (var p = 0; p < parts.length; p++) {
    var chunk = parts[p];
    if (!chunk) continue;
    if (/^[a-z0-9]+$/.test(chunk)) {
      if (chunk.length >= 2) tokens.push(chunk);
      continue;
    }
    var i = 0;
    while (i < chunk.length) {
      var matched = "";
      for (var d = 0; d < DICT.length; d++) {
        var w = DICT[d].toLowerCase();
        if (w.length > matched.length && chunk.indexOf(w, i) === i) {
          matched = w;
        }
      }
      if (matched) {
        tokens.push(matched);
        i += matched.length;
      } else {
        if (i + 2 <= chunk.length) {
          tokens.push(chunk.slice(i, i + 2));
        }
        i += 2;
      }
    }
  }
  return tokens;
}

function extractKeywords(text) {
  var toks = tokenize(text);
  var kws = [];
  for (var i = 0; i < toks.length; i++) {
    var t = toks[i];
    if (t.length >= 2 && STOP_WORDS.indexOf(t) === -1 && kws.indexOf(t) === -1) {
      kws.push(t);
    }
  }
  return kws;
}

function learnNewWords(text) {
  var raw = text.replace(/[^\u0E00-\u0E7F\s]/g, " ").split(/\s+/);
  var added = false;
  for (var i = 0; i < raw.length; i++) {
    var w = raw[i].trim();
    if (w.length >= 3 && w.length <= 10 && STOP_WORDS.indexOf(w) === -1 && DICT.indexOf(w) === -1) {
      DICT.push(w);
      added = true;
    }
  }
  if (added) {
    try { localStorage.setItem("minigpt_v17_dict", JSON.stringify(DICT)); } catch (e) {}
  }
}

function expandSynonyms(kws) {
  var out = kws.slice();
  for (var i = 0; i < kws.length; i++) {
    var k = kws[i];
    for (var g = 0; g < SYN_GROUPS.length; g++) {
      var grp = SYN_GROUPS[g];
      var hit = false;
      for (var j = 0; j < grp.length; j++) {
        if (grp[j].indexOf(k) !== -1 || k.indexOf(grp[j]) !== -1) { hit = true; break; }
      }
      if (hit) {
        for (var m = 0; m < grp.length; m++) {
          if (out.indexOf(grp[m]) === -1) out.push(grp[m]);
        }
      }
    }
  }
  return out;
}

function detectDialogueAct(text) {
  if (text.indexOf("?") !== -1 || /(ไหม|มั้ย|หรอ|เหรอ|อะไร|ทำไม|ยังไง|เท่าไหร่|ที่ไหน|เมื่อไหร่)/.test(text)) return "ASK";
  if (/(เหนื่อย|เครียด|ท้อ|ปวดหัว|เบื่อ|เซ็ง|แย่|หงุดหงิด|ไม่ไหว|บ่น)/.test(text)) return "VENT";
  if (/(ช่วย|ทำ|สร้าง|แก้|สอน|บอก|เปิด|ปิด)/.test(text)) return "CMD";
  return "CHAT";
}

function buildBridge(act) {
  if (act === "VENT") return "เข้าใจเลยครับ ";
  if (act === "ASK") return "จากข้อมูลที่มี ";
  return "";
}

function pickEnding(wVal, isVent, baseText) {
  if (/[?!ครับค่ะ]$/.test(baseText.trim())) return { word: "", tag: "End:Natural" };
  if (isVent) return { word: " นะครับ", tag: "End:Empathetic" };
  if (wVal > 0) return { word: " ครับผม", tag: "End:Boosted" };
  return { word: " ครับ", tag: "End:Standard" };
}

function buildFollowUpQuestion(act, len) {
  if (!app.askBack || len > 75) return "";
  if (act === "VENT") return " อยากเล่าส่วนไหนเพิ่มเติมไหมครับ?";
  if (act === "ASK") return " ตรงกับที่กำลังหาอยู่ไหมครับ?";
  return " คุณคิดเห็นยังไงบ้างครับ?";
}

function tryMath(text) {
  var m = text.match(/[\d\(\)\.\s]+[\+\-\*\/][\d\(\)\.\s\+\-\*\/]+/);
  if (!m) return null;
  var expr = m[0].replace(/\s+/g, "");
  if (/[^0-9\+\-\*\/\(\)\.]/.test(expr) || expr.length < 3) return null;
  try {
    var val = Function("return (" + expr + ")")();
    if (typeof val === "number" && isFinite(val)) {
      var cleanVal = Math.round(val * 10000) / 10000;
      return "ผลลัพธ์ของ " + expr + " คือ " + cleanVal + " ครับ";
    }
  } catch (e) {}
  return null;
}

function generateTrigramSentence(seedKws, topMemText, lenLv) {
  var words = tokenize(topMemText);
  if (words.length < 4) return topMemText;
  var limit = lenLv === 1 ? 6 : (lenLv === 2 ? 12 : 20);
  var out = words.slice(0, Math.min(limit, words.length));
  return out.join("");
  }
  
