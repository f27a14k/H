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
  for (var j = 0; j < d2.length; j++) d2[j].style.display = show ? "block" : "none";
  if (show) {
    document.getElementById("inName").value = app.id.name;
    document.getElementById("inRole").value = app.id.role;
    document.getElementById("inCreator").value = app.id.creator;
  }
  var box = document.getElementById("chatScroll");
  if (box) box.scrollTop = box.scrollHeight;
}
function saveStorage() {
  try { localStorage.setItem("minigpt_v17_0_data", JSON.stringify({ id: app.id, mem: app.mem, wMem: app.wMem, wRlhf: app.wRlhf, wSelf: app.wSelf })); } catch (e) {}
  refreshTopUI();
}

function saveStorage() {
  try { localStorage.setItem("minigpt_v17_0_data", JSON.stringify({ id: app.id, mem: app.mem, wMem: app.wMem, wRlhf: app.wRlhf, wSelf: app.wSelf })); } catch (e) {}
  refreshTopUI();
}
function loadStorage() {
  var ok = false;
  try {
    var dStr = localStorage.getItem("minigpt_v17_dict"); if (dStr) { var dArr = JSON.parse(dStr); if (dArr && dArr.length > 0) DICT = dArr; }
    var s = localStorage.getItem("minigpt_v17_0_data");
    if (s) { var p = JSON.parse(s); if (p && p.mem && p.mem.length > 0) { app.id = p.id || app.id; app.mem = p.mem; app.wMem = p.wMem || {}; app.wRlhf = p.wRlhf || {}; app.wSelf = p.wSelf || {}; ok = true; } }
  } catch (e) {}
  if (!ok) { app.mem = []; for (var i = 0; i < BASE_MEM.length; i++) app.mem.push({ text: stripPolite(BASE_MEM[i]), isUser: false }); }
  refreshTopUI();
}
function addMemoryItem(rawText, isUserFact) {
  var clean = stripPolite(rawText.trim()); if (clean.length <= 2) return false;
  if (app.mem.length >= app.maxMem) {
    var removed = false;
    for (var i = 0; i < app.mem.length; i++) { if (!app.mem[i].isUser) { app.mem.splice(i, 1); removed = true; break; } }
    if (!removed) app.mem.shift();
  }
  app.mem.push({ text: clean, isUser: !!isUserFact }); learnNewWords(clean); return true;
}
function refreshTopUI() {
  document.getElementById("memCountBadge").innerHTML = "ความจำ " + app.mem.length + "/" + app.maxMem;
  document.getElementById("btnTopic").innerHTML = "บริบท: คุณ[" + (app.userCtx.slice(0, 2).join(",") || "-") + "]+บอท[" + (app.botCtx.slice(0, 2).join(",") || "-") + "]";
  var bMode = document.getElementById("btnMode");
  if (bMode) { bMode.textContent = "โหมดคิด: " + (app.wordMode ? "แต่งทีละคำ" : "ดึงความจำตรง"); bMode.className = "pill-btn" + (app.wordMode ? " on" : ""); }
  }
function runConversationalLoop(input) {
  var text = input.trim(), lower = text.toLowerCase();
  if (lower.indexOf("เปิดห้องเครื่อง") !== -1) { setXray(true); return { text: "เปิดแผงควบคุมเบื้องหลังเรียบร้อยครับ", line1: "คำสั่งระบบ", line2: "[Open X-Ray]", pairs: [], memKey: "" }; }
  if (lower.indexOf("ปิดห้องเครื่อง") !== -1) { setXray(false); return { text: "ซ่อนแผงควบคุมเบื้องหลังเรียบร้อยครับ", line1: "คำสั่งระบบ", line2: "[Hide X-Ray]", pairs: [], memKey: "" }; }
  var teachIdx = text.indexOf("ฟังนะ");
  if (teachIdx !== -1) {
    var factRaw = text.substring(teachIdx + 5).trim();
    if (addMemoryItem(factRaw, true)) {
      saveStorage(); var warn = app.mem.length >= Math.floor(app.maxMem * 0.9) ? " (ความจำใกล้เต็มแล้วนะครับ)" : "";
      return { text: "รับทราบครับ จำเรื่องนี้ลงช่องที่ " + app.mem.length + "/" + app.maxMem + " เรียบร้อยครับ" + warn, line1: "เรียนรู้สด [USER]", line2: "[Memory #" + app.mem.length + "]", pairs: [], memKey: "" };
    }
  }
  var nPref = ["ผมชื่อ", "ฉันชื่อ", "เราชื่อ", "ชื่อ"];
  for (var np = 0; np < nPref.length; np++) {
    if (text.indexOf(nPref[np]) === 0) { var uN = stripPolite(text.substring(nPref[np].length).trim()); if (uN.length > 0 && uN.length < 20) { app.user = uN; return { text: "ยินดีที่ได้รู้จักครับคุณ" + app.user + " มีเรื่องไหนอยากคุยเล่นหรือให้ช่วยบอกได้เลยนะครับ", line1: "บันทึกชื่อผู้สนทนา", line2: "[User: " + app.user + "]", pairs: [], memKey: "" }; } }
  }
  var gr = ["สวัสดี", "หวัดดี", "ดีครับ", "ดีค่ะ", "ทักทาย", "hello", "hi"];
  for (var g = 0; g < gr.length; g++) { if (lower.indexOf(gr[g]) === 0) return { text: "สวัสดีครับ" + (app.user ? "คุณ" + app.user : "") + " วันนี้เป็นไงบ้างครับ มีเรื่องอะไรอยากคุยกับ " + app.id.name + " ไหมครับ?", line1: "Social Greeting", line2: "[Smart Router]", pairs: [], memKey: "" }; }
  var mAns = tryMath(text); if (mAns) return { text: mAns, line1: "Math Solver", line2: "[Math Engine]", pairs: [], memKey: "" };
  var act = detectDialogueAct(text), isVent = (act === "VENT");
  if (app.auto) {
    app.lenLv = isVent ? 2 : (act === "SHORT_ACK" ? 1 : 2); app.focus = isVent ? 80 : (act === "SHORT_ACK" ? 75 : 65);
    document.getElementById("sldLen").value = app.lenLv; document.getElementById("sldFocus").value = app.focus;
    document.getElementById("valLen").innerHTML = "Lv." + app.lenLv; document.getElementById("valFocus").innerHTML = app.focus + "%";
      }
  function runConversationalLoop(input) {
  var text = input.trim(), lower = text.toLowerCase();
  if (lower.indexOf("เปิดห้องเครื่อง") !== -1) { setXray(true); return { text: "เปิดแผงควบคุมเบื้องหลังเรียบร้อยครับ", line1: "คำสั่งระบบ", line2: "[Open X-Ray]", pairs: [], memKey: "" }; }
  if (lower.indexOf("ปิดห้องเครื่อง") !== -1) { setXray(false); return { text: "ซ่อนแผงควบคุมเบื้องหลังเรียบร้อยครับ", line1: "คำสั่งระบบ", line2: "[Hide X-Ray]", pairs: [], memKey: "" }; }
  var teachIdx = text.indexOf("ฟังนะ");
  if (teachIdx !== -1) {
    var factRaw = text.substring(teachIdx + 5).trim();
    if (addMemoryItem(factRaw, true)) {
      saveStorage(); var warn = app.mem.length >= Math.floor(app.maxMem * 0.9) ? " (ความจำใกล้เต็มแล้วนะครับ)" : "";
      return { text: "รับทราบครับ จำเรื่องนี้ลงช่องที่ " + app.mem.length + "/" + app.maxMem + " เรียบร้อยครับ" + warn, line1: "เรียนรู้สด [USER]", line2: "[Memory #" + app.mem.length + "]", pairs: [], memKey: "" };
    }
  }
  var nPref = ["ผมชื่อ", "ฉันชื่อ", "เราชื่อ", "ชื่อ"];
  for (var np = 0; np < nPref.length; np++) {
    if (text.indexOf(nPref[np]) === 0) { var uN = stripPolite(text.substring(nPref[np].length).trim()); if (uN.length > 0 && uN.length < 20) { app.user = uN; return { text: "ยินดีที่ได้รู้จักครับคุณ" + app.user + " มีเรื่องไหนอยากคุยเล่นหรือให้ช่วยบอกได้เลยนะครับ", line1: "บันทึกชื่อผู้สนทนา", line2: "[User: " + app.user + "]", pairs: [], memKey: "" }; } }
  }
  var gr = ["สวัสดี", "หวัดดี", "ดีครับ", "ดีค่ะ", "ทักทาย", "hello", "hi"];
  for (var g = 0; g < gr.length; g++) { if (lower.indexOf(gr[g]) === 0) return { text: "สวัสดีครับ" + (app.user ? "คุณ" + app.user : "") + " วันนี้เป็นไงบ้างครับ มีเรื่องอะไรอยากคุยกับ " + app.id.name + " ไหมครับ?", line1: "Social Greeting", line2: "[Smart Router]", pairs: [], memKey: "" }; }
  var mAns = tryMath(text); if (mAns) return { text: mAns, line1: "Math Solver", line2: "[Math Engine]", pairs: [], memKey: "" };
  var act = detectDialogueAct(text), isVent = (act === "VENT");
  if (app.auto) {
    app.lenLv = isVent ? 2 : (act === "SHORT_ACK" ? 1 : 2); app.focus = isVent ? 80 : (act === "SHORT_ACK" ? 75 : 65);
    document.getElementById("sldLen").value = app.lenLv; document.getElementById("sldFocus").value = app.focus;
    document.getElementById("valLen").innerHTML = "Lv." + app.lenLv; document.getElementById("valFocus").innerHTML = app.focus + "%";
  }
      var rawKw = extractKeywords(text); if (rawKw.length > 0) app.userCtx = rawKw.slice(0, 3);
  var userSem = expandSynonyms(app.userCtx), botSem = expandSynonyms(app.botCtx); refreshTopUI();
  var scored = [];
  for (var m = 0; m < app.mem.length; m++) {
    var mObj = app.mem[m], mText = mObj.text, mLow = mText.toLowerCase(), sc = 0;
    for (var k = 0; k < userSem.length; k++) { if (mLow.indexOf(userSem[k]) !== -1) sc += (app.userCtx.indexOf(userSem[k]) !== -1 ? 5 : 3); }
    if (sc > 0) {
      for (var b = 0; b < botSem.length; b++) { if (mLow.indexOf(botSem[b]) !== -1) sc += 1; }
      if (mObj.isUser) sc += 5;
      sc += (app.wMem[mText] || 0) * (app.bias / 50);
    }
    if (app.recent.indexOf(mText) !== -1) sc -= 6;
    scored.push({ idx: m, obj: mObj, text: mText, score: sc });
  }
  scored.sort(function(x, y) { return y.score - x.score; });
  if (scored.length === 0 || scored[0].score <= 0) {
    var fb = FALLBACK_REPLIES[Math.floor(Math.random() * FALLBACK_REPLIES.length)];
    return { text: fb, line1: "เจตนา: " + act + " | ไม่พบข้อมูลที่ตรงกัน", line2: "[Fallback Response]", pairs: [], memKey: "" };
  }
  var top3 = scored.slice(0, 3), bridgeStr = buildBridge(act);
  if (!app.wordMode) {
    var pk = top3[0], endO = pickEnding(app.wMem[pk.text] || 0, isVent, pk.text), askStr = buildFollowUpQuestion(act, pk.text.length);
    app.recent.push(pk.text); if (app.recent.length > 4) app.recent.shift();
    app.botCtx = extractKeywords(pk.text).slice(0, 3); refreshTopUI();
    var tagType = pk.obj.isUser ? "ความจำผู้ใช้" : "ความจำระบบ";
    return { text: bridgeStr + pk.text + endO.word + askStr, line1: "เจตนา: " + act + " | คะแนน: " + Math.round(pk.score * 10) / 10, line2: "[ช่อง#" + (pk.idx + 1) + " (" + tagType + ") | " + endO.tag + "]", pairs: [], memKey: pk.text };
}
      var subStat = {}, subTri = {};
  for (var tIdx = 0; tIdx < top3.length; tIdx++) {
    if (top3[tIdx].score <= 0) continue;
    var toks = tokenize(top3[tIdx].text);
    for (var ti = 0; ti < toks.length - 1; ti++) {
      var p2 = toks[ti] + "|" + toks[ti + 1]; subStat[p2] = (subStat[p2] || 0) + 1;
      if (ti < toks.length - 2) { var p3 = toks[ti] + "|" + toks[ti + 1] + "|" + toks[ti + 2]; subTri[p3] = (subTri[p3] || 0) + 1; }
    }
  }
  var allP = Object.keys(subStat), allT = Object.keys(subTri), wB = app.bias / 100, wF = app.focus / 100, bestC = null, bestTot = -999;
  for (var c = 0; c < 4; c++) {
    var seed = userSem.length > 0 ? userSem[c % userSem.length] : "", sPair = "";
    for (var p = 0; p < allP.length; p++) { if (seed && allP[p].indexOf(seed) !== -1) { sPair = allP[p]; break; } }
    if (!sPair && allP.length > 0) sPair = allP[c % allP.length]; if (!sPair) break;
    var sp = sPair.split("|"), chain = [sp[0], sp[1]], usedP = [sPair], s1 = subStat[sPair] || 1, s2 = app.wRlhf[sPair] || 0, s3 = app.wSelf[sPair] || 0;
    var maxS = app.lenLv === 1 ? 6 : (app.lenLv === 2 ? 11 : 15);
    for (var st = 0; st < maxS; st++) {
      var pW = chain[chain.length - 2], cW = chain[chain.length - 1], opts = [];
      for (var t = 0; t < allT.length; t++) {
        var tp = allT[t].split("|");
        if (tp[0] === pW && tp[1] === cW && tp[2] !== cW) {
          var n3 = tp[2], pr3 = cW + "|" + n3, f1 = (subTri[allT[t]] || 1) * 1.5, f2 = app.wRlhf[pr3] || 0, f3 = app.wSelf[pr3] || 0;
          opts.push({ pair: pr3, word: n3, score: (f1 * 0.4) + ((f2 + f3 * 0.5) * wB * 1.2) + (Math.random() * 0.5), s1: f1, s2: f2, s3: f3 });
        }
      }
      if (opts.length === 0) {
        for (var q = 0; q < allP.length; q++) {
          var pt = allP[q].split("|");
          if (pt[0] === cW && pt[1] !== cW) { var n2 = pt[1], pr2 = allP[q], g1 = subStat[pr2] || 1, g2 = app.wRlhf[pr2] || 0, g3 = app.wSelf[pr2] || 0; opts.push({ pair: pr2, word: n2, score: (g1 * 0.35) + ((g2 + g3 * 0.5) * wB * 1.2) + (Math.random() * 0.5), s1: g1, s2: g2, s3: g3 }); }
        }
      }
      if (opts.length === 0) break;
      opts.sort(function(x, y) { return y.score - x.score; });
      var pkW = opts[0]; if (chain.length >= 3 && chain[chain.length - 2] === pkW.word) break;
      chain.push(pkW.word); usedP.push(pkW.pair); s1 += pkW.s1; s2 += pkW.s2; s3 += pkW.s3;
    }
    var dang = {"และ":1,"หรือ":1,"ที่":1,"ซึ่ง":1,"ใน":1,"ของ":1,"กับ":1,"แต่":1,"เพื่อ":1,"เพราะ":1,"ช่วยให้":1,"ทำให้":1,"คือ":1,"อย่าง":1,"ว่า":1};
    while (chain.length > 3 && dang[chain[chain.length - 1]]) chain.pop();
    var totD = (s1 * 0.35) + ((s2 + s3 * 0.5) * wB) + (top3[0].score * wF * 0.2);
    if (totD > bestTot) { bestTot = totD; bestC = { words: chain, pairs: usedP, s1: Math.round(s1 * 3.5) / 10, s2: Math.round(s2 * wB * 10) / 10, s3: Math.round(s3 * 5) / 10, avgR: usedP.length > 0 ? s2 / usedP.length : 0 }; }
  }
  var coreS = top3[0].text, uPairs = [], meta2 = "[Top-3 ช่อง#" + (top3[0].idx + 1) + "]", rVal = 0;
  if (bestC && bestC.words.length >= 4) { coreS = bestC.words.join(""); uPairs = bestC.pairs; rVal = bestC.avgR; meta2 = "[Top-3 Trigram | Stat:" + bestC.s1 + " User:" + bestC.s2 + " Self:" + bestC.s3 + "]"; }
  var align = Math.min(98, Math.max(78, 80 + (app.userCtx.length * 4))), sTag = "";
  if (align >= 90 && uPairs.length > 0) {
    for (var si = 0; si < uPairs.length; si++) app.wSelf[uPairs[si]] = Math.min(2.0, Math.round(((app.wSelf[uPairs[si]] || 0) + 0.2) * 10) / 10);
    sTag = " | [Self-RLHF +0.2]"; saveStorage();
  }
  var endI = pickEnding(rVal, isVent, coreS), askStr2 = buildFollowUpQuestion(act, coreS.length);
  app.recent.push(top3[0].text); if (app.recent.length > 4) app.recent.shift();
  app.botCtx = extractKeywords(coreS).slice(0, 3); refreshTopUI();
  return { text: bridgeStr + coreS + endI.word + askStr2, line1: "เจตนา: " + act + " | สอดคล้อง: " + align + "%" + sTag, line2: meta2 + " | " + endI.tag, pairs: uPairs, memKey: top3[0].text };
        }
                function handleSend() {
  var inp = document.getElementById("txtInput"), val = inp.value.trim(); if (!val) return;
  inp.value = ""; addUserMsg(val); var res = runConversationalLoop(val); addBotMsg(res.text, res.line1, res.line2, res.pairs, res.memKey);
}
function addUserMsg(txt) {
  var box = document.getElementById("chatScroll"), row = document.createElement("div"); row.className = "row-msg";
  var b = document.createElement("div"); b.className = "bubble-user"; b.textContent = txt; row.appendChild(b); box.appendChild(row); box.scrollTop = box.scrollHeight;
}
function addBotMsg(txt, line1, line2, pairs, memKey) {
  var box = document.getElementById("chatScroll"), row = document.createElement("div"); row.className = "row-msg";
  var grp = document.createElement("div"); grp.className = "bot-group";
  var b = document.createElement("div"); b.className = "bubble-bot"; b.textContent = txt; grp.appendChild(b);
  var x = document.createElement("div"); x.className = "xray-detail"; x.style.display = app.xray ? "block" : "none"; x.innerHTML = (line1 || "") + "<br>" + (line2 || ""); grp.appendChild(x);
  if ((pairs && pairs.length > 0) || memKey) {
    var rRow = document.createElement("div"); rRow.className = "rlhf-row"; rRow.style.display = app.xray ? "block" : "none";
    var btnUp = document.createElement("button"); btnUp.className = "btn-rate"; btnUp.textContent = "👍 ดีมาก (+1)"; btnUp.onclick = function() { applyRlhf(pairs, memKey, 1.0, btnUp); };
    var btnDn = document.createElement("button"); btnDn.className = "btn-rate"; btnDn.textContent = "👎 ปรับปรุง (-1)"; btnDn.onclick = function() { applyRlhf(pairs, memKey, -1.0, btnDn); };
    rRow.appendChild(btnUp); rRow.appendChild(btnDn); grp.appendChild(rRow);
  }
  row.appendChild(grp); box.appendChild(row); box.scrollTop = box.scrollHeight;
}
function applyRlhf(pairs, memKey, d, btn) {
  if (pairs && pairs.length > 0) { for (var i = 0; i < pairs.length; i++) app.wRlhf[pairs[i]] = Math.max(-5.0, Math.min(5.0, Math.round(((app.wRlhf[pairs[i]] || 0) + d) * 10) / 10)); }
  if (memKey) app.wMem[memKey] = Math.max(-5.0, Math.min(5.0, Math.round(((app.wMem[memKey] || 0) + d) * 10) / 10));
  saveStorage(); btn.textContent = (d > 0 ? "👍 บันทึก +1 เวทแล้ว" : "👎 ปรับลด -1 เวทแล้ว");
}
function onSlide() {
  app.auto = false; var b = document.getElementById("btnAuto"); b.textContent = "Auto-Tune: OFF"; b.className = "pill-btn";
  app.lenLv = parseInt(document.getElementById("sldLen").value, 10); app.bias = parseInt(document.getElementById("sldBias").value, 10); app.focus = parseInt(document.getElementById("sldFocus").value, 10);
  document.getElementById("valLen").innerHTML = "Lv." + app.lenLv; document.getElementById("valBias").innerHTML = app.bias + "%"; document.getElementById("valFocus").innerHTML = app.focus + "%";
}
function toggleAuto() { app.auto = !app.auto; var b = document.getElementById("btnAuto"); b.textContent = "Auto-Tune: " + (app.auto ? "ON" : "OFF"); b.className = "pill-btn" + (app.auto ? " on" : ""); }
function toggleAsk() { app.askBack = !app.askBack; var b = document.getElementById("btnAsk"); b.textContent = "ถามกลับชวนคุย: " + (app.askBack ? "ON" : "OFF"); b.className = "pill-btn" + (app.askBack ? " on" : ""); }
function toggleGenMode() { app.wordMode = !app.wordMode; refreshTopUI(); }
function resetTopic() { app.userCtx = []; app.botCtx = []; app.recent = []; refreshTopUI(); }
function showBox(id) {
  hideBoxes(); document.getElementById(id).style.display = "block";
  if (id === "boxMem") {
    var h = ""; for (var i = 0; i < app.mem.length; i++) { var tag = app.mem[i].isUser ? "<span style='color:#0284c7'>[ผู้ใช้]</span> " : ""; h += "<div><b>#" + (i + 1) + "</b> " + tag + app.mem[i].text + "</div>"; }
    document.getElementById("listMem").innerHTML = h || "ว่างเปล่า (0/" + app.maxMem + ")";
  } else if (id === "boxWeight") {
    var wh = "", mKeys = Object.keys(app.wMem);
    for (var m = 0; m < mKeys.length; m++) { var mk = mKeys[m], mv = app.wMem[mk]; if (mv !== 0) wh += "<div><b>[ความจำ]</b> " + mk.substring(0, 28) + "... : " + (mv > 0 ? "+" + mv : mv) + "</div>"; }
    var keys = Object.keys(app.wRlhf), sk = Object.keys(app.wSelf);
    for (var s = 0; s < sk.length; s++) { if (keys.indexOf(sk[s]) === -1) keys.push(sk[s]); }
    keys.sort(function(a, b) { return ((app.wRlhf[b] || 0) + (app.wSelf[b] || 0)) - ((app.wRlhf[a] || 0) + (app.wSelf[a] || 0)); });
    for (var j = 0; j < Math.min(keys.length, 15); j++) { var k = keys[j], uV = app.wRlhf[k] || 0, sV = app.wSelf[k] || 0; wh += "<div><b>" + replaceAllStr(k, "|", " -> ") + "</b> : User=" + (uV >= 0 ? "+" + uV : uV) + " | Self=+" + sV + "</div>"; }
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
  addBotMsg("บันทึกความรู้ใหม่ " + cnt + " ช่องเรียบร้อยครับ", "ป้อนความรู้หลายบรรทัด", "[Memory +" + cnt + "]", [], "");
}

function wipeBrain() {
  app.mem = []; app.wMem = {}; app.wRlhf = {}; app.wSelf = {};
  saveStorage();
  addBotMsg("ล้างข้อมูลในสมองทั้งหมดเรียบร้อยครับ", "ล้างสมอง", "[Memory Wiped]", [], "");
}

function restoreDefault() {
  app.mem = [];
  for (var i = 0; i < BASE_MEM.length; i++) app.mem.push({ text: stripPolite(BASE_MEM[i]), isUser: false });
  app.wMem = {}; app.wRlhf = {}; app.wSelf = {};
  saveStorage();
  showBox("boxMem");
}

function exportBrain() {
  showBox("boxJson");
  document.getElementById("inJson").value = JSON.stringify({ id: app.id, mem: app.mem, wMem: app.wMem, wRlhf: app.wRlhf, wSelf: app.wSelf }, null, 2);
}

function importBrain() {
  var raw = document.getElementById("inJson").value.trim();
  if (!raw) return;
  try {
    var obj = JSON.parse(raw);
    if (obj && obj.mem) {
      if (obj.id) app.id = obj.id;
      app.mem = [];
      for (var i = 0; i < Math.min(obj.mem.length, app.maxMem); i++) {
        var item = obj.mem[i];
        if (typeof item === "string") addMemoryItem(item, true);
        else if (item && item.text) addMemoryItem(item.text, item.isUser);
      }
      app.wMem = obj.wMem || {}; app.wRlhf = obj.wRlhf || {}; app.wSelf = obj.wSelf || {};
      saveStorage();
      hideBoxes();
      addBotMsg("นำเข้าสมองสำเร็จ (" + app.mem.length + "/" + app.maxMem + " ช่อง)", "นำเข้า JSON", "[JSON Imported]", [], "");
    }
  } catch (e) { alert("รูปแบบ JSON ไม่ถูกต้องครับ"); }
}

var txtEl = document.getElementById("txtInput");
if (txtEl) {
  txtEl.addEventListener("keydown", function(e) {
    if (e.key === "Enter") { e.preventDefault(); handleSend(); }
  });
}
}}
loadStorage();
addBotMsg("สวัสดีครับ ผมคือ Mini-GPT V17.0 พร้อมคุยโต้ตอบและเรียนรู้ข้อมูลใหม่จากคุณแล้วครับ", "ระบบ V17.0 พร้อมใช้งาน", "[128 Slots Ready]", [], "");
  
