"use strict";

const $ = sel => document.querySelector(sel);
const {stages, scripts, rewards, day, total} = Kana;
const panel = $("#panel");
const key = "kana.trip.v1";
const perPage = 6;
const icons = {
  speaker:'<path d="M3 9h4l5-4v14l-5-4H3Z" fill="currentColor"/><path d="M16 8q4 4 0 8M19 5q7 7 0 14"/>',
  crown:'<path d="m2 6 5.5 4L12 3l4.5 7L22 6l-3 12H5Z" fill="#ffcf3a" stroke="#ac5726"/><path d="M6 21h12" stroke="#ac5726"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-12 5 2 2 4-4"/>',
  book:'<path d="M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5Q17 3 12 6v15"/>',
  save:'<path d="M4 3h12l5 5v11q0 2-2 2H5q-2 0-2-2V5q0-2 1-2Z"/><path d="M8 3v6h8V3M7 21v-8h10v8"/>',
  star:'<path d="m12 2 3 6.4 7 1-5 5 .95 7L12 18l-6 3.4 1-7-5-5 7-1Z" fill="currentColor"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="3" fill="currentColor"/><path d="M8 11V7a4 4 0 1 1 8 0v4" stroke-width="2.8"/><path d="M12 15v2" stroke="var(--hole,white)"/>',
  flag:'<path d="M5 21V4M5 5c6-6 8 4 15-1v11c-7 5-9-5-15 1Z"/>',
  left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  yes:'<path d="m4 13 5 5L20 6"/>',
  clock:'<circle cx="12" cy="13" r="8.7"/><path d="M12 8v5l3 2M10 1h4"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4"/>',
  upload:'<path d="M12 15V3M7 8l5-5 5 5M3 15v4q0 2 2 2h14q2 0 2-2v-4"/>',
  coin:'<circle cx="12" cy="12" r="11" fill="#e08d16" stroke="none"/><circle cx="12" cy="11" r="9.5" fill="#ffbd27" stroke="#ffdc58"/><circle cx="12" cy="11" r="7.4" stroke="#ee9714" stroke-width="1.3"/><path fill="#fff3ae" stroke="none" d="m12 4.7 4.3 6.3-4.3 6.3-4.3-6.3Z"/>'
};
const icon = name => `<svg aria-hidden="true" class="icon ${name}" viewBox="0 0 24 24">${icons[name]}</svg>`;
const button = (action,label,cls="",extra="") => `<button class="${cls}" data-act="${action}" ${extra}>${label}</button>`;
const money = n => `<b class="money">${icon("coin")}+${n}</b>`;
const num = i => String(i+1).padStart(2,"0");
const seconds = ms => (Math.ceil(ms / 100) / 10).toFixed(1) + " s";
let toastTimer, memoryOnly = false, raw = null;
let save = Kana.fresh();
try {
  raw = localStorage.getItem(key);
  if (raw !== null) save = Kana.validate(JSON.parse(raw));
} catch { memoryOnly = true; }
let page = Math.floor(Math.min(stages.length-1,save.records.length)/perPage);
let run = null, pending = null, panelKind = "", selected = 0;
function toast(text) {
  const notice = $("#notice");
  (panel.open ? panel : document.body).append(notice);
  notice.textContent = text;
  notice.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => notice.classList.remove("visible"),3000);
}
function persist(importing=false) {
  try {
    if (memoryOnly && !importing) throw Error();
    raw = JSON.stringify(save);
    localStorage.setItem(key,raw);
    memoryOnly = false;
  } catch { memoryOnly = true; }
  drawMap();
}
function refresh() {
  if (memoryOnly) return;
  try {
    const next = localStorage.getItem(key);
    if (next !== raw) {
      save = next ? Kana.validate(JSON.parse(next)) : Kana.fresh();
      raw = next;
      drawMap();
    }
  } catch { memoryOnly = true; }
}
function clearRun() {
  if (run) {
    clearInterval(run.timer);
    clearTimeout(run.advance);
    run = null;
  }
}
function closePanel() {
  stopVoice();
  clearRun();
  pending = null;
  panelKind = "";
  if ($("#notice")) document.body.append($("#notice"));
  panel.close();
  panel.replaceChildren();
}
function show(kind,html,cls="") {
  stopVoice();
  if ($("#notice")) document.body.append($("#notice"));
  panelKind = kind;
  panel.className = kind+" "+cls;
  panel.innerHTML = button("close",icon("close"),"closeBtn",'aria-label="关闭"') + html;
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
  (panel.querySelector("[data-focus]") || panel).focus({preventScroll:true});
}
const checked = () => save.lastDay && save.lastDay >= day();
function toolbar() {
  $("#tools").innerHTML = `<div class="balance" title="Coin" aria-label="${save.coins} Coin">${icon("coin")}${save.coins.toLocaleString()}</div><i></i>` +
    button("book",icon("book")+"<span>五十音图</span>","","aria-label='五十音图'")+
    button("daily",icon("calendar")+"<span>"+(checked()?"已签到":"每日签到")+"</span>",checked()?"":"dot","aria-label='每日签到'")+
    button("save",icon("save")+"<span>存档</span>",memoryOnly?"dot":"","aria-label='存档'");
}
function stars(list = []) {
  return `<div class="stars">${[0,1,2].map(i=>`<span class="${list[i]?"lit":""}">${icon("star")}</span>`).join("")}</div>`;
}
const pages = ["平假名 · 上篇","平假名 · 下篇","片假名 · 上篇","片假名 · 下篇"];
const points = [[13,69],[27,57],[42,67],[57.5,58],[72,69],[87,57]];
function drawMap() {
  toolbar();
  $("#total").innerHTML = `${icon("star")}<b>${total(save)}</b><small>/ ${stages.length*3}</small><i></i>${icon("flag")}<b>${save.records.length}</b><small>/ ${stages.length}</small>`;
  $("#trail").innerHTML = `<svg class="path" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
    <defs><path id="road" d="M130 345 C180 346 193 285 270 285 S350 335 420 335 S500 290 575 290 S645 345 720 345 S797 285 870 285"/></defs>
    <use href="#road" stroke="#bd914f" stroke-opacity=".52" stroke-width="39"/>
    <use href="#road" stroke="#fff5c8" stroke-width="36"/>
    <use href="#road" stroke="#f7d18b" stroke-width="31"/>
    <use href="#road" stroke="#fff4bd" stroke-width="4" stroke-dasharray="6 13"/>
    </svg>` + points.map(([x,y],j)=>{
    const i = page * perPage+j, stage = stages[i], record = save.records[i];
    const active = i === save.records.length, locked = !record && !active;
    const label = `第 ${i+1} 关 ${stage.script} ${stage.title} ${locked?"未解锁":record?record.stars.filter(Boolean).length+" 星":"开始"}`;
    return button("level",`${active?'<img src="cat.svg" alt="">':""}
      <span class="disc">${stage.boss?icon("crown"):""}${i+1}${locked?`<em>${icon("lock")}</em>`:""}</span>${stars(record?.stars)}`,
      "node "+(active?"active":locked?"locked":"cleared")+(stage.boss?" boss":""),
      `data-id="${i}" style="--x:${x}%;--y:${y}%" aria-label="${label}" title="${label}"`);
  }).join("");
  $("#dock").innerHTML = button("prev",icon("left"),"",`aria-label="上一页" ${page?"":"disabled"}`)+
    `<div class="pages"><strong>${pages[page]}</strong><div>${pages.map((p,j)=>button("page","",j===page?"on":"",`data-id="${j}" aria-label="${p}"`)).join("")}</div></div>`+
    button("next",icon("right"),"",`aria-label="下一页" ${page<pages.length-1?"":"disabled"}`);
}
function changePage(n) {
  if (n<0 || n>=pages.length) return;
  page=n;
  drawMap();
}
function kanaGrid(cards,k) {
  return `<div class="kanaGrid" lang="ja">${cards.map(c=>`<div><b>${c[k]}</b><small>${c[2]}</small></div>`).join("")}</div>`;
}
let playing = null;
function stopVoice() {
  if (!playing) return;
  playing.pause();
  playing = null;
  panel.querySelector(".playing")?.classList.remove("playing");
}
function listen(el) {
  stopVoice();
  if (typeof SpeechClips === "undefined") return toast("语音尚未载入，请稍后重试");
  const clip = SpeechClips[el.dataset.clip];
  if (!clip) return toast("未找到此音频");
  const audio = new Audio("data:audio/mpeg;base64,"+clip);
  playing = audio;
  el.classList.add("playing");
  audio.onended = () => { if (playing===audio) stopVoice(); };
  audio.play().catch(()=>{
    if (playing!==audio) return;
    stopVoice();
    toast("播放失败，请检查浏览器的声音权限");
  });
}
const tips = {
  wo:"罗马音写作 wo，现代日语里通常读作 o。",
  n:"拨音占一拍，发音会随之后的音变化。",
  ha:"は 作助词时读 wa，其他时候通常读 ha。",
  he:"へ 表示方向、作助词时读 e。"
};
function study(pos=0) {
  const s = stages[selected];
  if (s.review || !s.cards[pos]) return;
  const c = s.cards[pos], glyph = c[s.k], last = pos===s.cards.length-1;
  const tip = glyph==="ヲ" ? "ヲ 通常读 o，现代日语中少见。" :
    (!s.k || c[2]==="n" ? tips[c[2]] : "");
  const speaker = (key,label) => button("listen",icon("speaker"),"listen",`data-clip="${key}" aria-label="播放${label}的发音"`);
  const lesson = Lessons[glyph].map(([word,reading,roman,meaning])=>{
    const highlighted = (reading || word).replaceAll(glyph,`<mark>${glyph}</mark>`);
    return `<div class="example">
      <div><strong lang="ja">${highlighted}</strong> ${reading?`<span lang="ja">${word}</span>`:""}
      <div class="gloss"><b>${roman}</b><span>${meaning}</span></div></div>
      ${speaker(word,word)}</div>`;
  }).join("");
  show("study",`<h2 id="heading">第 ${num(selected)} 关 · ${s.script}</h2>
    <div class="letters">${s.cards.map((v,j)=>button("study",v[s.k],j===pos?"chosen":"",`lang="ja" data-id="${j}" aria-pressed="${j===pos}"`)).join("")}</div>
    <div class="reading"><strong lang="ja">${glyph}</strong><b>${c[2]}</b>${speaker(c[1],glyph)}</div>
    ${tip?`<p class="tip">${tip}</p>`:""}
    <div class="examples">${lesson}</div>
    <div class="actions">${button("backToLevel","返回关卡","secondary")}
    ${last ? button("play","开始挑战"+icon("right"),"primary") :
      button("study","下一个"+icon("right"),"primary",`data-id="${pos+1}"`)}</div>
    <small class="credit">自由学习 · 无奖励　|　合成语音
    <a href="https://www.mmdagent.jp/" target="_blank" rel="noopener">Mei</a> · <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a></small>`);
}
function book(k) {
  show("bookView", `<h2 id="heading">五十音图</h2>
    <div class="tabs">${scripts.map((s,i)=>button("tab",s,i===k?"on":"",`data-id="${i}"`)).join("")}</div>
    <div class="chart">${Kana.rows.map((row,i)=>kanaGrid(row,k)).join("")}</div>
    <p>を / ヲ 通常读作 o，表中用 wo 区分。ん / ン 表示拨音。</p>`);
}
function heading(i,label) {
  return `<div class="kicker">第 ${num(i)} 关　·　${stages[i].script}</div><h2 id="heading">${label}</h2>`;
}
function conditions(s) {
  return ["完成全部 "+s.count+" 题",s.limit+" 秒内完成","全程无误"];
}
function preview(i) {
  refresh();
  if (i>save.records.length) return toast((stages[i].boss ? stages[i].title+" · " : "")+"先通过第 "+i+" 关");
  selected = i;
  const s = stages[i], record = save.records[i];
  const range = s.boss ? (s.k ? "平片混排 · 每题四字" : "平假名 · 每题两字")+" · 六选一" :
    "复习 "+s.cards[0][s.k]+" ～ "+s.cards.at(-1)[s.k];
  show("preview",heading(i,(s.boss ? icon("crown")+" " : "")+s.title)+
    (s.review ? `<p class="range">${range}　${button("reviewChart","查看音图")}</p>` :
      kanaGrid(s.cards,s.k))+
    `<div class="goals">${conditions(s).map((text,j)=>`<div>${icon("star")}${text}
    ${record?.stars[j]?'<small>已获得</small>':money(rewards.star)}</div>`).join("")}</div>
    ${record?`<p>${record.best===null?"新版挑战":"最快 "+seconds(record.best)}　·　再次通关 +${rewards.repeat} Coin</p>`:""}
    <div class="actions">${s.review?"":button("study",icon("book")+"先学习","secondary",'data-id="0"')}
    ${button("play","开始挑战"+icon("right"),"primary","data-focus")}</div>`);
}
function start(i) {
  refresh();
  if (i > save.records.length) { closePanel(); return toast("关卡尚未解锁"); }
  clearRun();
  selected = i;
  const s = stages[i];
  page = Math.floor(i/perPage);
  drawMap();
  run = {i, s, items:Kana.questions(s), index:0, errors:0, busy:false, missed:new Set(), elapsed:0};
  show("play",`<div class="kicker" id="heading">第 ${num(i)} 关　·　${s.script}　${s.title}</div>
    <div class="stats"><strong id="counter"></strong><span id="time"></span><span id="faults"></span></div>
    <div class="bar"><div></div></div><div id="question"></div>`,s.boss?"challenge":"");
  question();
  tick();
  run.timer = setInterval(tick,100);
}
function tick() {
  if (!run || run.busy) return;
  const ms = run.elapsed + performance.now()-run.start;
  $("#time").classList.toggle("late",ms>run.s.limit*1000);
  $("#time").innerHTML = icon("clock")+seconds(ms)+" / "+run.s.limit+" s";
}
function question() {
  const {index,items,errors} = run, q = items[index];
  run.busy = false;
  $("#counter").textContent = (index+1)+" / "+items.length;
  $(".bar div").style.width = (100*index/items.length)+"%";
  $("#faults").textContent = "错误 "+errors;
  $("#question").className = q.reverse ? "reverse" : "";
  $("#question").innerHTML = `<div class="prompt" lang="ja">${q.prompt}</div>
    <p id="hint" role="status">选择对应的${q.target}</p>
    <div class="options">${q.options.map((o,j)=>button("answer",`<small>${j+1}</small>${o}`,"",`data-id="${j}" lang="ja"`)).join("")}</div>`;
  run.start = performance.now();
}
function answer(id) {
  if (!run || run.busy || panelKind !== "play") return;
  const q = run.items[run.index], el = $(".options").children[id];
  if (!el || el.disabled) return;
  const hint = $("#hint");
  if (q.answer !== id) {
    run.errors++;
    run.missed.add(q.correction || q.card[run.s.k]+" "+q.card[2]);
    el.classList.add("wrong");
    el.disabled = true;
    hint.className = "incorrect";
    hint.textContent = q.correction || q.card[run.s.k]+" 读作 "+q.card[2]+"，再试一次";
    $("#faults").textContent = "错误 "+run.errors;
    return;
  }
  run.busy = true;
  run.elapsed += performance.now()-run.start;
  el.classList.add("rightAnswer");
  $(".bar div").style.width = (100*(run.index+1)/run.items.length)+"%";
  if (++run.index === run.items.length) {
    run.end = Math.ceil(run.elapsed);
    finish();
  } else run.advance = setTimeout(question,230);
}
function finish() {
  const {s,i,end,errors,missed} = run;
  clearRun();
  refresh();
  if (i>save.records.length) { closePanel(); return toast("存档已在其他页面更改"); }
  const {earned,achieved,gain,repeat} = Kana.finish(save,i,end,errors);
  persist();
  const next = i<stages.length-1;
  show("result",heading(i, next?"关卡完成":"五十音通关！")+
    stars(achieved)+`<p>用时 ${seconds(end)}　·　错误 ${errors} 次</p>
    <div class="goals">${conditions(s).map((text,j)=>`<div class="${achieved[j]?"":"faded"}">${icon("star")}${text}
    ${earned[j]?money(rewards.star):`<small>${achieved[j]?"已获得":"未达成"}</small>`}</div>`).join("")}
    ${repeat?`<div>${icon("flag")}重复通关${money(repeat)}</div>`:""}</div>
    ${missed.size?`<p class="missed">再记一遍　${[...missed].join(s.boss?"<br>":"　")}</p>`:""}
    <div class="sum">${money(gain)} Coin</div>
    <div class="actions">${button("play","再来一次","secondary")}${button(next?"continue":"close",next?"下一关":"回到地图","primary","data-focus")}</div>`);
}
function daily() {
  refresh();
  show("daily",`<h2 id="heading">每日签到</h2><div class="gift">${icon("coin")}</div>
    <h3>+${rewards.daily} Coin</h3><p>累计签到 ${save.days} 天　·　每日零点更新</p>
    ${button("claim",checked()?icon("yes")+"今日已签到":"领取奖励","primary",checked()?"disabled":"data-focus")}`);
}
function claim() {
  refresh();
  const amount = Kana.checkin(save);
  if (amount) persist();
  closePanel();
  toast(amount?"签到成功　+"+amount+" Coin":"今日已签到");
}
function stats(s) {
  return `<div class="summary"><span>${icon("flag")}${s.records.length} 关</span><span>${icon("star")}${total(s)} 星</span><span>${icon("coin")}${s.coins}</span></div>`;
}
function saves() {
  refresh();
  show("saves",`<h2 id="heading">游戏存档</h2>${stats(save)}
    <p>${memoryOnly?"浏览器存储不可用或存档异常，请及时导出进度。":"通关和签到后自动保存在本浏览器。"}</p>
    <div class="actions">${button("import",icon("upload")+"导入存档","secondary")}${button("export",icon("download")+"导出存档","primary")}</div>
    <small>日语之旅 · v0.3.0</small>`);
}
function download() {
  refresh();
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([JSON.stringify(save,null,2)],{type:"application/json"}));
  link.download = "JapaneseJourney-"+day()+".json";
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),60000);
}
$("#file").onchange = async event => {
  const file = event.target.files[0];
  event.target.value = "";
  if (!file) return;
  try {
    if (file.size>100000) throw Error();
    const next = Kana.validate(JSON.parse(await file.text()));
    if (panelKind !== "saves") return;
    pending = next;
    show("confirm",`<h2 id="heading">导入此存档？</h2>${stats(next)}<p>导入将覆盖当前进度和 Coin 余额。</p>
      <div class="actions">${button("save","取消","secondary")}${button("replace","确认覆盖","primary")}</div>`);
  } catch {toast("文件无效或版本不兼容，当前存档未更改");}
};
function replace() {
  if (!pending) return;
  save = pending;
  page = Math.floor(Math.min(stages.length-1,save.records.length)/perPage);
  persist(true);
  closePanel();
  toast(memoryOnly?"已导入，但无法自动保存":"存档导入成功");
}
function exit() {
  if (panelKind==="play") {
    if ($(".exitBox")) { $(".exitBox").remove(); return; }
    panel.insertAdjacentHTML("beforeend",`<div class="exitBox"><strong>退出本次挑战？</strong><p>计时仍在继续，本次进度不会保存。</p><div class="actions">${button("leave","退出","secondary")}${button("resume","继续答题","primary")}</div></div>`);
    $(".exitBox .primary").focus();
  } else if(panelKind==="review" || panelKind==="study") preview(selected);
  else closePanel();
}
const actions = {
  study, backToLevel:()=>preview(selected), listen:(_,el)=>listen(el),
  level:preview, prev:()=>changePage(page-1), next:()=>changePage(page+1), page:changePage,
  book:()=>book(page<2?0:1), tab:i=>{
    const back = panelKind==="review";
    book(i);
    if (back) panelKind="review";
  },
  reviewChart:()=>{book(stages[selected].k);panelKind="review";},
  play:()=>start(selected),answer,continue:()=>{changePage(Math.floor((selected+1)/perPage));preview(selected+1);},
  daily,claim,save:saves,export:download,import:()=>$("#file").click(),replace,
  close:exit,leave:closePanel,resume:()=>$(".exitBox")?.remove()
};
document.addEventListener("click",event=>{
  const b = event.target.closest("button[data-act]");
  if (b && !b.disabled && (!$(".exitBox") || b.closest(".exitBox"))) actions[b.dataset.act]?.(Number(b.dataset.id),b);
});
panel.addEventListener("cancel",event=>{event.preventDefault();exit();});
panel.addEventListener("click",event=>{
  if (event.target !== panel) return;
  const rect = panel.getBoundingClientRect();
  if (event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) exit();
});
document.addEventListener("keydown",event=>{
  if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
  if (run && !$(".exitBox") && /^[1-6]$/.test(event.key)) answer(Number(event.key)-1);
  if (!panel.open && ["ArrowLeft","ArrowRight"].includes(event.key)) changePage(page+(event.key==="ArrowLeft"?-1:1));
});
window.addEventListener("storage", refresh);
window.addEventListener("focus",refresh);
let lastDate = day();
setInterval(()=>{
  if (day()===lastDate) return;
  lastDate = day();
  toolbar();
  if(panelKind==="daily") daily();
},1000);
$("#petals").innerHTML = Array.from({length:14},(_,i)=>`<i style="left:${i*7}%;animation-delay:-${i*3.8}s;animation-duration:${14+i%5*2}s"></i>`).join("");
drawMap();
if (memoryOnly) toast("自动存档不可用，请在离开前导出存档");

