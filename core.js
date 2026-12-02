var taps = 0, tapT = null;
function tapHeader() {
  taps++;
  if (tapT) clearTimeout(tapT);
  tapT = setTimeout(function() { taps = 0; }, 800);
  if (taps >= 3) { taps = 0; setXray(!app.xray); }
}

function setXray(show) {
  app.xray = show;
  document.getElementById("topRightArea").style.display = show ? "block" : "none";
  document.getElementById("topControls").style.display = show ? "block" : "none";
  document.getElementById("bottomTools").style.display = show ? "block" : "none";
  var d1 = document.getElementsByClassName("xray-detail");
  for (var i = 0; i < d1.length; i++) d1[i].style.display = show ? "block" : "none";
  var d2 = document.getElementsByClassName("rlhf-row");
  for (var j = 0; j < d2.length; j++) d2[j].style.display = show ? "flex" : "none";
  if (show) {
    document.getElementById("inName").value = app.id.name;
    document.getElementById("inRole").value = app.id.role;
    document.getElementById("inCreator").value = app.id.creator;
  }
  var box = document.getElementById("chatScroll");
  if (box) box.scrollTop = box.scrollHeight;
}

function refreshTopUI() {
  document.getElementById("uiBotName").textContent = app.id.name;
  document.getElementById("uiBotRole").textContent = app.id.role + " (แตะ 3 ครั้งหรือกด ⚙️)";
  document.getElementById("uiMemBadge").textContent = app.mem.length + "/" + app.maxMem + " ช่อง";
  document.getElementById("valLen").textContent = "Lv." + app.lenLv;
  document.getElementById("valBias").textContent = app.bias + "%";
  document.getElementById("valFocus").textContent = app.focus + "%";
  var bm = document.getElementById("btnMode");
  if (bm) bm.textContent = "โหมด: " + (app.wordMode ? "แต่งคำ Trigram" : "ดึงความจำตรง");
}

function saveStorage() {
  try {
    localStorage.setItem("minigpt_v17_0_data", JSON.stringify({
      id: app.id, mem: app.mem, wMem: app.wMem, wRlhf: app.wRlhf, wSelf: app.wSelf
    }));
  } catch (e) {}
  refreshTopUI();
}

function loadStorage() {
  var ok = false;
  try {
    var dStr = localStorage.getItem("minigpt_v17_dict");
    if (dStr) {
      var dArr = JSON.parse(dStr);
      if (dArr && dArr.length > 0) DICT = dArr;
    }
    var s = localStorage.getItem("minigpt_v17_0_data");
    if (s) {
      var p = JSON.parse(s);
      if (p && p.mem && p.mem.length > 0) {
        app.id = p.id || app.id;
        app.mem = p.mem;
        app.wMem = p.wMem || {};
        app.wRlhf = p.wRlhf || {};
        app.wSelf = p.wSelf || {};
        ok = true;
      }
    }
  } catch (e) {}
  if (!ok) {
    app.mem = [];
    for (var i = 0; i < BASE_MEM.length; i++) {
      app.mem.push({ text: stripPolite(BASE_MEM[i]), isUser: false });
    }
  }
  refreshTopUI();
}

function addMemoryItem(rawText, isUserFact) {
  var clean = stripPolite(rawText.trim());
  if (clean.length <= 2) return false;
  if (app.mem.length >= app.maxMem) {
    var removed = false;
    for (var i = 0; i < app.mem.length; i++) {
      if (!app.mem[i].isUser) {
        app.mem.splice(i, 1);
        removed = true;
        break;
      }
    }
    if (!removed) app.mem.shift();
  }
  app.mem.push({ text: clean, isUser: !!isUserFact });
  learnNewWords(clean);
  return true;
}

function rateMem(memKey, delta) {
  if (!memKey) return;
  app.wMem[memKey] = (app.wMem[memKey] || 0) + delta;
  saveStorage();
  addBotMsg("ปรับคะแนนเวทความจำเรียบร้อย (" + (delta > 0 ? "+" + delta : delta) + ")", "RLHF Feedback", "[Weight Updated]", [], "");
}

function addUserMsg(text) {
  var sc = document.getElementById("chatScroll");
  var row = document.createElement("div");
  row.className = "msg-row user";
  var b = document.createElement("div");
  b.className = "bubble";
  b.textContent = text;
  row.appendChild(b);
  sc.appendChild(row);
  sc.scrollTop = sc.scrollHeight;
}

function addBotMsg(text, line1, line2, pairs, memKey) {
  var sc = document.getElementById("chatScroll");
  var row = document.createElement("div");
  row.className = "msg-row bot";
  var b = document.createElement("div");
  b.className = "bubble";
  b.textContent = text;
  row.appendChild(b);

  var det = document.createElement("div");
  det.className = "xray-detail";
  det.style.display = app.xray ? "block" : "none";
  det.textContent = line1 + " | " + line2;
  row.appendChild(det);

  if (memKey) {
    var rRow = document.createElement("div");
    rRow.className = "rlhf-row";
    rRow.style.display = app.xray ? "flex" : "none";
    var bUp = document.createElement("button");
    bUp.className = "rlhf-btn";
    bUp.textContent = "👍 ชอบคำตอบนี้";
    bUp.onclick = function() { rateMem(memKey, 2); };
    var bDn = document.createElement("button");
    bDn.className = "rlhf-btn";
    bDn.textContent = "👎 ไม่ตรงประเด็น";
    bDn.onclick = function() { rateMem(memKey, -2); };
    rRow.appendChild(bUp);
    rRow.appendChild(bDn);
    row.appendChild(rRow);
  }

  sc.appendChild(row);
  sc.scrollTop = sc.scrollHeight;
}

function runConversationalLoop(input) {
  var text = input.trim(), lower = text.toLowerCase();
  if (lower.indexOf("เปิดห้องเครื่อง") !== -1) {
    setXray(true);
    return { text: "เปิดแผงควบคุมเบื้องหลังเรียบร้อยครับ", line1: "คำสั่งระบบ", line2: "[Open X-Ray]", pairs: [], memKey: "" };
  }
  if (lower.indexOf("ปิดห้องเครื่อง") !== -1) {
    setXray(false);
    return { text: "ซ่อนแผงควบคุมเบื้องหลังเรียบร้อยครับ", line1: "คำสั่งระบบ", line2: "[Hide X-Ray]", pairs: [], memKey: "" };
  }

  var teachIdx = text.indexOf("ฟังนะ");
  if (teachIdx !== -1) {
    var factRaw = text.substring(teachIdx + 5).trim();
    if (addMemoryItem(factRaw, true)) {
      saveStorage();
      return {
        text: "รับทราบครับ จำเรื่องนี้ลงช่องที่ " + app.mem.length + "/" + app.maxMem + " เรียบร้อยครับ",
        line1: "เรียนรู้สด [USER]", line2: "[Memory #" + app.mem.length + "]", pairs: [], memKey: ""
      };
    }
  }

  var gr = ["สวัสดี", "หวัดดี", "ดีครับ", "ดีค่ะ", "ทักทาย", "hello", "hi"];
  for (var g = 0; g < gr.length; g++) {
    if (lower.indexOf(gr[g]) === 0) {
      return {
        text: "สวัสดีครับ วันนี้เป็นไงบ้างครับ มีเรื่องอะไรอยากคุยกับ " + app.id.name + " ไหมครับ?",
        line1: "ทักทาย", line2: "[Greeting]", pairs: [], memKey: ""
      };
    }
  }

  var mAns = tryMath(text);
  if (mAns) {
    return { text: mAns, line1: "Math Solver", line2: "[Math Engine]", pairs: [], memKey: "" };
  }

  var act = detectDialogueAct(text), isVent = (act === "VENT");
  var rawKw = extractKeywords(text);
  if (rawKw.length > 0) app.userCtx = rawKw.slice(0, 3);
  var userSem = expandSynonyms(app.userCtx), botSem = expandSynonyms(app.botCtx);
  refreshTopUI();

  var scored = [];
  for (var m = 0; m < app.mem.length; m++) {
    var mObj = app.mem[m], mText = mObj.text, mLow = mText.toLowerCase(), sc = 0;
    for (var k = 0; k < userSem.length; k++) {
      if (mLow.indexOf(userSem[k]) !== -1) sc += (app.userCtx.indexOf(userSem[k]) !== -1 ? 5 : 3);
    }
    if (sc > 0) {
      for (var b = 0; b < botSem.length; b++) {
        if (mLow.indexOf(botSem[b]) !== -1) sc += 1;
      }
      if (mObj.isUser) sc += 5;
      sc += (app.wMem[mText] || 0) * (app.bias / 50);
    }
    if (app.recent.indexOf(mText) !== -1) sc -= 6;
    scored.push({ idx: m, obj: mObj, text: mText, score: sc });
  }
  scored.sort(function(x, y) { return y.score - x.score; });

  if (scored.length === 0 || scored[0].score <= 0) {
    var fb = FALLBACK_REPLIES[Math.floor(Math.random() * FALLBACK_REPLIES.length)];
    return { text: fb, line1: "เจตนา: " + act + " | ไม่พบข้อมูล", line2: "[Fallback]", pairs: [], memKey: "" };
  }

  var pk = scored[0];
  var baseReply = app.wordMode ? generateTrigramSentence(app.userCtx, pk.text, app.lenLv) : pk.text;
  var bridgeStr = buildBridge(act);
  var endO = pickEnding(app.wMem[pk.text] || 0, isVent, baseReply);
  var askStr = buildFollowUpQuestion(act, baseReply.length);

  app.recent.push(pk.text);
  if (app.recent.length > 4) app.recent.shift();
  app.botCtx = extractKeywords(pk.text).slice(0, 3);
  if (app.auto) {
    app.wSelf[pk.text] = (app.wSelf[pk.text] || 0) + 1;
  }
  refreshTopUI();

  var tagType = pk.obj.isUser ? "ความจำผู้ใช้" : "ความจำระบบ";
  return {
    text: bridgeStr + baseReply + endO.word + askStr,
    line1: "เจตนา: " + act + " | คะแนน: " + (Math.round(pk.score * 10) / 10),
    line2: "[ช่อง#" + (pk.idx + 1) + " (" + tagType + ") | " + endO.tag + "]",
    pairs: [],
    memKey: pk.text
  };
}

function handleSend() {
  var inp = document.getElementById("txtInput");
  if (!inp) return;
  var val = inp.value.trim();
  if (!val) return;
  inp.value = "";
  addUserMsg(val);
  var res = runConversationalLoop(val);
  if (!res) {
    res = { text: "รับทราบครับ มีเรื่องไหนอยากคุยต่อบอกได้เลยนะครับ", line1: "ระบบสำรอง", line2: "[Safe Return]", pairs: [], memKey: "" };
  }
  addBotMsg(res.text, res.line1, res.line2, res.pairs, res.memKey);
}

function toggleAuto() {
  app.auto = !app.auto;
  var b = document.getElementById("btnAuto");
  b.textContent = "Auto-Tune: " + (app.auto ? "ON" : "OFF");
  b.className = "pill-btn" + (app.auto ? " on" : "");
}

function toggleAsk() {
  app.askBack = !app.askBack;
  var b = document.getElementById("btnAsk");
  b.textContent = "ถามกลับชวนคุย: " + (app.askBack ? "ON" : "OFF");
  b.className = "pill-btn" + (app.askBack ? " on" : "");
}

function toggleGenMode() {
  app.wordMode = !app.wordMode;
  refreshTopUI();
}

function resetTopic() {
  app.userCtx = [];
  app.botCtx = [];
  app.recent = [];
  refreshTopUI();
}

function showBox(id) {
  hideBoxes();
  document.getElementById(id).style.display = "block";
  if (id === "boxMem") {
    var h = "";
    for (var i = 0; i < app.mem.length; i++) {
      var tag = app.mem[i].isUser ? "<span style='color:#38bdf8'>[ผู้ใช้]</span> " : "";
      h += "<div><b>#" + (i + 1) + "</b> " + tag + app.mem[i].text + "</div>";
    }
    document.getElementById("listMem").innerHTML = h || "ว่างเปล่า (0/" + app.maxMem + ")";
  } else if (id === "boxWeight") {
    var wh = "", mKeys = Object.keys(app.wMem);
    for (var m = 0; m < mKeys.length; m++) {
      var mk = mKeys[m], mv = app.wMem[mk];
      if (mv !== 0) wh += "<div><b>[ความจำ]</b> " + mk.substring(0, 28) + "... : " + (mv > 0 ? "+" + mv : mv) + "</div>";
    }
    var sKeys = Object.keys(app.wSelf);
    for (var s = 0; s < sKeys.length; s++) {
      var sk = sKeys[s], sv = app.wSelf[sk];
      if (sv > 0) wh += "<div><b>[Self-Tune]</b> " + sk.substring(0, 28) + "... : +" + sv + "</div>";
    }
    document.getElementById("listWeight").innerHTML = wh || "ยังไม่มีคะแนนเวท";
  }
}

function hideBoxes() {
  var l = ["boxId", "boxMulti", "boxMem", "boxWeight", "boxJson"];
  for (var i = 0; i < l.length; i++) {
    var el = document.getElementById(l[i]);
    if (el) el.style.display = "none";
  }
}

function saveId() {
  app.id.name = document.getElementById("inName").value.trim() || "Mini-GPT V17.0";
  app.id.role = document.getElementById("inRole").value.trim() || "เพื่อนคู่คิดสนทนาโต้ตอบอัจฉริยะ";
  app.id.creator = document.getElementById("inCreator").value.trim() || "คุณ";
  saveStorage();
  hideBoxes();
  addBotMsg("อัปเดตตัวตนใหม่เรียบร้อยครับ ผมชื่อ " + app.id.name, "ตั้งค่าตัวตน", "[Identity Updated]", [], "");
}

function saveMulti() {
  var raw = document.getElementById("inMulti").value.trim();
  if (!raw) return;
  var lines = raw.split("\n"), cnt = 0;
  for (var i = 0; i < lines.length; i++) {
    if (addMemoryItem(lines[i], true)) cnt++;
  }
  saveStorage();
  document.getElementById("inMulti").value = "";
  hideBoxes();
  addBotMsg("บันทึกความรู้ใหม่ " + cnt + " ช่องเรียบร้อยครับ (ทั้งหมด " + app.mem.length + "/" + app.maxMem + ")", "ป้อนความรู้หลายบรรทัด [USER]", "[Memory +" + cnt + "]", [], "");
}

function wipeBrain() {
  app.mem = [];
  app.wMem = {};
  app.wRlhf = {};
  app.wSelf = {};
  saveStorage();
  addBotMsg("ล้างข้อมูลในสมองทั้งหมดเหลือ 0/" + app.maxMem + " ช่องเรียบร้อยครับ", "ล้างสมอง", "[Memory Wiped]", [], "");
}

function restoreDefault() {
  app.mem = [];
  for (var i = 0; i < BASE_MEM.length; i++) {
    app.mem.push({ text: stripPolite(BASE_MEM[i]), isUser: false });
  }
  app.wMem = {};
  app.wRlhf = {};
  app.wSelf = {};
  saveStorage();
  showBox("boxMem");
}

function exportBrain() {
  showBox("boxJson");
  document.getElementById("inJson").value = JSON.stringify({
    id: app.id, mem: app.mem, wMem: app.wMem, wRlhf: app.wRlhf, wSelf: app.wSelf
  }, null, 2);
}

function importBrain() {
  var raw = document.getElementById("inJson").value.trim();
  if (!raw) return;
  try {
    var obj = JSON.parse(raw);
    if (obj && obj.mem && obj.mem.length >= 0) {
      if (obj.id) app.id = obj.id;
      app.mem = [];
      for (var i = 0; i < Math.min(obj.mem.length, app.maxMem); i++) {
        var item = obj.mem[i];
        if (typeof item === "string") addMemoryItem(item, true);
        else if (item && item.text) addMemoryItem(item.text, item.isUser);
      }
      app.wMem = obj.wMem || {};
      app.wRlhf = obj.wRlhf || {};
      app.wSelf = obj.wSelf || {};
      saveStorage();
      hideBoxes();
      addBotMsg("นำเข้าสมองสำเร็จ (" + app.mem.length + "/" + app.maxMem + " ช่อง) พร้อมใช้งานครับ", "นำเข้า JSON", "[JSON Imported]", [], "");
    }
  } catch (e) {
    alert("รูปแบบ JSON ไม่ถูกต้องครับ");
  }
}

var txtEl = document.getElementById("txtInput");
if (txtEl) {
  txtEl.addEventListener("keydown", function(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSend();
    }
  });
}

loadStorage();
addBotMsg("สวัสดีครับ ผมคือ Mini-GPT V17.0 พร้อมคุยโต้ตอบและเรียนรู้ข้อมูลใหม่จากคุณแล้วครับ", "ระบบ V17.0 พร้อมใช้งาน | สอดคล้อง: 100%", "[128 Slots + Smart Priority + Math]", [], "");
