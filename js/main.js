"use strict";

const $ = sel => document.querySelector(sel);
const {scripts, rewards, day, total} = Kana;
const panel = $("#panel");
const key = "kana.trip.v1";
const perPage = 6;
const icons = {
  exam:'<path d="M6 4H4v18h16V4h-2M9 2h6v5H9zM8 13l3 3 5-6"/>',
  bag:'<path d="M4 8h16l1 13H3ZM8 10V7a4 4 0 0 1 8 0v3"/>',
  worlds:'<path d="M3 4h18v16H3zM7 8h1m3 0h6M7 12h1m3 0h6M7 16h1m3 0h6"/>',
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
const chapterCode = w => String(w).padStart(2,"0");
const levelCode = (i,w=world) => `${w}-${i+1}`;
const seconds = ms => (Math.ceil(ms / 100) / 10).toFixed(1) + " s";
let toastTimer, memoryOnly = false, raw = null;
let save = Kana.fresh();
try {
  raw = localStorage.getItem(key);
  if (raw !== null) save = Kana.validate(JSON.parse(raw));
} catch { memoryOnly = true; }
const names=Worlds.map(w=>w.name);
const records = ()=>Kana.worldRecords(save,world);
const currentPage = ()=>Math.floor(Math.min(stages.length-1,records().length)/perPage);
let world=save.world, stages=Kana.courses[world];
let page=currentPage();
function setWorld(n) {
  world=n;
  stages=Kana.courses[world];
  page=currentPage();
}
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
  save.world=world;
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
      if (!Kana.unlocked(save,world)) {
        closePanel();
        setWorld(0);
        toast("存档已更改，已返回五十音");
      }
      raw = next;
      drawMap();
      Shop.redraw();
      if(panelKind==="worlds")chapterGroup(Number(panel.querySelector("[data-range]")?.value||0));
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
  panel.removeAttribute("aria-busy");
  panelKind = kind;
  panel.className = kind+" "+cls;
  panel.innerHTML = button("close",icon("close"),"closeBtn",'aria-label="关闭"') + html;
  if (!panel.open) panel.showModal();
  Voice.warm(panel);
  panel.scrollTop = 0;
  (panel.querySelector("[data-focus]") || panel).focus({preventScroll:true});
}
const checked = () => save.lastDay && save.lastDay >= day();
function toolbar() {
  const bookName=Worlds[world].book;
  const dailyName=Kana.worldRecords(save,2).length?"每日任务":checked()?"已签到":"每日签到";
  $("#tools").innerHTML = button("shop",icon("coin")+save.coins.toLocaleString()+icon("bag"),"balance",
    `title="旅行商店" aria-label="旅行商店，余额 ${save.coins} Coin"`)+"<i></i>" +
    button("worlds",icon("worlds")+"<span>章节</span>","","aria-label='切换章节'")+
    button("book",icon("book")+"<span>"+bookName+"</span>","",`aria-label="${bookName}"`)+
    button("exam",icon("exam")+"<span>测试</span>","","aria-label='N5 模拟测试' title='N5 模拟测试'")+
    button("daily",icon("calendar")+"<span>"+dailyName+"</span>",checked() && (!Kana.worldRecords(save,2).length || Review.done())?"":"dot",`aria-label="${dailyName}"`)+
    button("save",icon("save")+"<span>存档</span>",memoryOnly?"dot":"","aria-label='存档'");
}
// Show a bounded range even when more chapters are added.
function chapterNav(start,size,action){
  if(Worlds.length<=size)return "";
  const options=Array.from({length:Math.ceil(Worlds.length/size)},(_,i)=>{
    const first=i*size,last=Math.min(first+size,Worlds.length)-1;
    const range=first===last?last:`${first} – ${last}`;
    return `<option value="${first}" ${first===start?"selected":""}>第 ${range} 章</option>`;
  }).join("");
  const arrow=(direction,target,disabled,label)=>button(action,icon(direction),"",
    `data-id="${target}" aria-label="${label}" ${disabled?"disabled":""}`);
  return `<nav class="chapterNav" aria-label="章节分组">
    ${arrow("left",start-size,start===0,"上一组")}
    <select aria-label="跳转章节分组" data-range="${action}">${options}</select>
    ${arrow("right",start+size,start+size>=Worlds.length,"下一组")}</nav>`;
}
const chapterBatch=8;
function worlds(){
  refresh();
  chapterGroup(Math.floor(world/chapterBatch)*chapterBatch);
}
function chapterGroup(start){
  const unlocked=Worlds.filter((_,w)=>Kana.unlocked(save,w)).length;
  const cards=Worlds.slice(start,start+chapterBatch).map(({name,region,stars},i)=>{
    const w=start+i, open=Kana.unlocked(save,w), current=w===world;
    const count=Kana.courses[w].length, earned=Kana.starsIn(save,w), passed=Kana.worldRecords(save,w).length;
    const info=open ? `<span>${icon("star")}${earned}/${count*3}</span><span>${icon("flag")}${passed}/${count}</span>` :
      `第 ${w-1} 章 ${Kana.starsIn(save,w-1)} / ${stars} 星`;
    const label=open ? `${earned} 星，共 ${count*3} 星，通关 ${passed} / ${count}` :
      `第 ${w-1} 章获得 ${stars} 星解锁，已有 ${Kana.starsIn(save,w-1)} 星`;
    const status=current?'<em>当前</em>':!open?icon("lock"):earned===count*3?icon("crown"):icon("right");
    return button("switch",`<span class="chapterArt"><b>${chapterCode(w)}</b>${region}</span>
      <strong>${name}${status}</strong><span class="chapterInfo">${info}</span>`,
      "destination w"+w+(current?" here":""),`data-id="${w}" aria-label="第 ${w} 章 ${name}，${region}，${label}" ${current?'aria-current="true"':open?"":"disabled"}`);
  }).join("");
  show("worlds",`<header class="chapterHead"><h2 id="heading">选择章节</h2>
    <small>已解锁 ${unlocked} / ${Worlds.length}</small></header>
    <div class="chapters">${cards}</div>${chapterNav(start,chapterBatch,"chapterGroup")}`);
}
function travel(w){
  refresh();
  if(!Kana.unlocked(save,w))return worlds();
  closePanel();
  setWorld(w);
  persist();
}
function stars(list = []) {
  return `<div class="stars">${[0,1,2].map(i=>`<span class="${list[i]?"lit":""}">${icon("star")}</span>`).join("")}</div>`;
}
// Use the same artwork for the map, destination list, shop and tower.
const mapStyles=document.createElement("style");
mapStyles.textContent=Worlds.map((w,i)=>{
  const base=new URL(w.path,document.baseURI).href;
  return `.w${i}{--map:url("${base}map.webp");--mobile:url("${base}mobile.webp")}`;
}).join("\n");
document.head.append(mapStyles);
const points = [[13,69],[27,57],[42,67],[57.5,58],[72,69],[87,57]];
function drawMap() {
  toolbar();
  Tower.gate();
  const config=Worlds[world];
  const pages=config.course().pages;
  document.title="日语之旅 · "+config.name;
  $("#map").className=config.theme+" w"+world;
  $("#map").setAttribute("aria-label","第"+world+"章 "+names[world]);
  $(".ribbon").innerHTML="CHAPTER "+chapterCode(world)+" "+icon("right");
  $("h1").innerHTML=names[world]+`<span lang="ja">${config.stamp}</span>`;
  $("#total").innerHTML = `${icon("star")}<b>${Kana.starsIn(save,world)}</b><small>/ ${stages.length*3}</small><i></i>${icon("flag")}<b>${records().length}</b><small>/ ${stages.length}</small>`;
  const marker = Math.min(records().length,(page+1)*perPage-1);
  $("#trail").innerHTML = `<svg class="path" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
    <defs><path id="road" d="M130 345 C180 346 193 285 270 285 S350 335 420 335 S500 290 575 290 S645 345 720 345 S797 285 870 285"/></defs>
    <use href="#road" stroke="#bd914f" stroke-opacity=".52" stroke-width="39"/>
    <use href="#road" stroke="#fff5c8" stroke-width="36"/>
    <use href="#road" stroke="#f7d18b" stroke-width="31"/>
    <use href="#road" stroke="#fff4bd" stroke-width="4" stroke-dasharray="6 13"/>
    </svg>` + points.map(([x,y],j)=>{
    const i = page * perPage+j, stage = stages[i], record = records()[i];
    const active = i === records().length, locked = !record && !active;
    const code = levelCode(i);
    const label = `${code} ${stage.script} ${stage.title} ${locked?"未解锁":record?record.stars.filter(Boolean).length+" 星":"开始"}`;
    return button("level",`${i===marker?Shop.pet(save.outfit):""}
      <span class="disc">${stage.boss?icon("crown"):""}<b class="levelCode${code.length>3?" long":""}">${code}</b>${locked?`<em>${icon("lock")}</em>`:""}</span>${stars(record?.stars)}`,
      "node "+(active?"active":locked?"locked":"cleared")+(stage.boss?" boss":""),
      `data-id="${i}" style="--x:${x}%;--y:${y}%" aria-label="${label}" title="${label}"`);
  }).join("");
  $("#dock").innerHTML = button("prev",icon("left"),"",`aria-label="上一页" ${page?"":"disabled"}`)+
    `<div class="pages"><strong>${pages[page]}</strong><div>${pages.map((p,j)=>button("page","",j===page?"on":"",`data-id="${j}" aria-label="${p}"`)).join("")}</div></div>`+
    button("next",icon("right"),"",`aria-label="下一页" ${page<pages.length-1?"":"disabled"}`);
}
function changePage(n) {
  if (n<0 || n>=stages.length/perPage) return;
  page=n;
  drawMap();
}
function heading(i,label) {
  return `<div class="kicker">${levelCode(i)}　·　${stages[i].script}</div><h2 id="heading">${label}</h2>`;
}
function conditions(s) {
  return ["完成全部 "+s.count+" 题","错误不超过 2 次","全程无误"];
}
function limits(){
  const boss=stages[selected].boss;
  const col=(v,active,tag="td")=>`<${tag} class="${active?"active":""}">${v}</${tag}>`;
  show("limits",heading(selected,"每题时限")+`
    <table><thead><tr><th>题型</th>${col("常规关",!boss,"th")}${col("综合挑战关",boss,"th")}</tr></thead>
    <tbody>${Object.values(Kana.timeLimits).map(([label,a,b])=>
      `<tr><th scope="row">${label}</th>${col(a+" 秒",!boss)}${col(b+" 秒",boss)}</tr>`).join("")}</tbody></table>
    <p>听力首播结束后开始计时，重听不停表。<br>答错或超时扣一颗心，错题稍后重练。</p>
    ${button("backToLevel","返回关卡","primary","data-focus")}`);
}
function preview(i) {
  refresh();
  if (i>records().length) return toast((stages[i].boss ? stages[i].title+" · " : "")+"先通过 "+levelCode(i-1));
  selected = i;
  const s = stages[i], record = records()[i];
  const range = s.advanced ? s.tip : s.boss ? (s.k ? "平片混排 · 每题四字" : "平假名 · 每题两字")+" · 六选一" :
    "复习 "+s.cards[0][s.k]+" ～ "+s.cards.at(-1)[s.k];
  show("preview",heading(i,(s.boss ? icon("crown")+" " : "")+s.title)+
    (s.advanced ? `<p class="range">${range}</p>` : s.review ? `<p class="range">${range}　${button("reviewChart","查看音图")}</p>` :
      kanaGrid(s.cards,s.k))+
    `<div class="stageRules">${Tower.hearts(Kana.lives)}${button("limits",icon("clock")+"查看时限表"+icon("right"))}</div>
    <div class="goals">${conditions(s).map((text,j)=>`<div>${icon("star")}${text}
    ${record?.stars[j]?'<small>已获得</small>':money(rewards.star)}</div>`).join("")}</div>
    ${record?`<p>${record.bestErrors!=null?"最少错误 "+record.bestErrors+" 次":record.best===null&&!record.legacyStars?"N5 测试跳关":"旧版成绩已保留"}　·　再次通关 +${rewards.repeat} Coin</p>`:""}
    ${s.vocab && !s.review && s.pool[0].group?'<p class="verbTip">本章只记词典形和词义。第三章先学基本句型，第四章再学动词分类和变形。</p>':""}
    <div class="actions">${s.review?"":button("study",icon("book")+"先学习","secondary",'data-id="0"')}
    ${button("play","开始挑战"+icon("right"),"primary","data-focus")}</div>`);
}
function start(i) {
  refresh();
  if (i > records().length) { closePanel(); return toast("关卡尚未解锁"); }
  const items=Kana.questions(stages[i]);
  Voice.prepare(items.map(q=>q.sound),()=>beginStage(i,items));
}
function beginStage(i,items) {
  clearRun();
  selected = i;
  const s = stages[i];
  page = Math.floor(i/perPage);
  drawMap();
  run={i,s,items,index:0,errors:0,elapsed:0,missed:new Set(),busy:true};
  show("play",`<div class="kicker" id="heading">${levelCode(i)}　·　${s.script}　${s.title}</div>
    <div class="stats">
      <div><div class="counts"><strong id="counter"></strong><span id="faults"></span></div>
        <div class="bar"><div></div></div></div>
      <div><span id="time">${icon("clock")}<span id="elapsed"></span></span>
        <div class="timeBar" role="meter" aria-label="本题剩余秒数" aria-valuemin="0"><div></div></div></div>
    </div><div id="question"></div>`,"stagePlay"+(s.boss?" challenge":"")+(world?" advancedPlay":""));
  question();
  run.timer=setInterval(tick,40);
}
function stageProgress(){
  $("#counter").textContent=(run.index+1)+" / "+run.items.length;
  $(".bar div").style.width=(100*run.index/run.items.length)+"%";
  $("#faults").innerHTML=Tower.hearts(Kana.lives-run.errors);
}
function stageMeter(left){
  $("#elapsed").textContent=seconds(left);
  $("#time").classList.toggle("late",left<=run.duration*.3);
  const meter=$(".timeBar");
  meter.setAttribute("aria-valuenow",Math.ceil(left/100)/10);
  meter.firstElementChild.style.transform="scaleX("+left/run.duration+")";
}
function tick() {
  if (!run || run.busy) return;
  if (run.tower) return Tower.clock();
  if (run.review) return Review.clock();
  const left=run.duration-(performance.now()-run.start);
  if(left<=0)return stageAnswer(false);
  stageMeter(left);
}
function firstListen(){
  const current=run,el=$(".hear");
  if(!current?.s || !el || el.disabled)return;
  el.disabled=true;
  $("#elapsed").textContent="首播中";
  listen(el,ok=>{
    if(run!==current || !el.isConnected)return;
    el.disabled=false;
    if(!ok){
      el.dataset.act="firstListen";
      el.innerHTML=icon("speaker")+"重新播放";
      $("#elapsed").textContent="未计时";
      return;
    }
    el.dataset.act="listen";
    el.innerHTML=icon("speaker")+"重听";
    for(const b of panel.querySelectorAll(".options button"))b.disabled=false;
    run.start=performance.now();
    run.busy=false;
    tick();
  });
}
function startClock(q){
  if(run.s){
    run.duration=Kana.timeLimit(run.s,q)*1000;
    $(".timeBar").setAttribute("aria-valuemax",run.duration/1000);
    stageMeter(run.duration);
    if(q.sound){
      run.busy=true;
      for(const b of panel.querySelectorAll(".options button"))b.disabled=true;
      return firstListen();
    }
  }
  run.start=performance.now();
  tick();
  if(q.sound)listen($(".hear"));
}
function question() {
  stopVoice();
  const q=run.items[run.index];
  run.busy=false;
  run.waiting=false;
  panel.scrollTop=0;
  if(run.review)Review.progress();
  else if(run.s)stageProgress();
  if(q.build){
    run.picks=[];
    $("#question").className="assembly";
    $("#question").innerHTML=`<div class="prompt">${q.prompt}</div>
      <div class="slots" lang="ja"></div><p id="hint" role="status">按顺序拼出${/[ァ-ヶ]/.test(q.correct)?"片":"平"}假名</p>
      <div class="tiles">${q.tiles.map((v,j)=>button("tile",`<small>${j+1}</small>${v}`,"",`lang="ja" data-id="${j}"`)).join("")}</div>
      <div class="actions">${button("undo","撤回","secondary")}${button("submit","确认","primary")}</div>`;
    updateTiles();
    return startClock(q);
  }
  $("#question").className = q.verb?"grammarQuestion verbQuestion":q.grammar?"grammarQuestion":q.vocab?"vocabQuestion":q.reverse?"reverse":"";
  if(q.word?.level)$("#question").classList.add("graded",q.promptLong?"longPrompt":"shortPrompt");
  const prompt=q.sound?button("listen",icon("speaker")+"重听","hear",`data-clip="${q.sound}"`):q.prompt;
  $("#question").innerHTML = `<div class="prompt" lang="${q.grammar && q.mode==="ja"?"zh-CN":"ja"}">${prompt}</div>
    ${q.cue?`<div class="cue">${q.cue}</div>`:""}
    <p id="hint" role="status">${q.hint || (q.sound?"听音，选择正确写法":"选择对应的"+q.target)}</p>
    <div class="options">${q.options.map((o,j)=>button("answer",`<small>${j+1}</small>${o}`,"",`data-id="${j}" lang="${q.grammar && q.mode==="zh"?"zh-CN":"ja"}"`)).join("")}</div>`;
  startClock(q);
}
function updateTiles(){
  const q=run.items[run.index], picks=run.picks;
  $(".slots").innerHTML=[...q.correct].map((_,j)=>`<span>${q.tiles[picks[j]]||""}</span>`).join("");
  [...$(".tiles").children].forEach((el,j)=>el.disabled=picks.includes(j)||picks.length===q.correct.length);
  $('[data-act="undo"]').disabled=!picks.length;
  $('[data-act="submit"]').disabled=picks.length!==q.correct.length;
}
function tile(id){
  if(!run||run.busy||!run.items[run.index].build)return;
  const el=$(".tiles").children[id];
  if(!el || el.disabled)return;
  run.picks.push(id);
  updateTiles();
}
function undo(){
  if(!run||run.busy||!run.items[run.index].build)return;
  run.picks.pop();
  updateTiles();
}
function submit(){
  if(!run||run.busy)return;
  const q=run.items[run.index];
  if(!q.build || run.picks.length!==q.correct.length)return;
  const correct=run.picks.map(i=>q.tiles[i]).join("")===q.correct;
  if(run.tower)return Tower.resolve(correct);
  if(run.review)return Review.resolve(correct,run.picks.map(i=>q.tiles[i]).join(""));
  stageAnswer(correct,run.picks.map(i=>q.tiles[i]).join(""));
}
function answer(id) {
  if (!run || run.busy || panelKind !== "play") return;
  if (run.items[run.index].pitchQuiz) return;
  if (run.items[run.index].build) return tile(id);
  const q = run.items[run.index], el = $(".options").children[id];
  if (!el || el.disabled) return;
  if(run.review)return Review.resolve(q.answer===id,q.options[id]);
  if (run.tower) {
    if (q.answer!==id) el.classList.add("wrong");
    return Tower.resolve(q.answer===id);
  }
  stageAnswer(q.answer===id,q.options[id]);
}
function stageAnswer(correct,picked=""){
  if(!run?.s || run.busy)return;
  const spent=performance.now()-run.start;
  const timeout=spent>=run.duration;
  const q=run.items[run.index];
  run.busy=true;
  stopVoice();
  run.elapsed+=Math.min(run.duration,spent);
  stageMeter(Math.max(0,run.duration-spent));
  if(correct && !timeout){
    if(q.build)$(".slots").classList.add("correct");
    else $(".options").children[q.answer].classList.add("rightAnswer");
    run.index++;
    $(".bar div").style.width=(100*run.index/run.items.length)+"%";
    if(run.index===run.items.length){
      run.end=Math.ceil(run.elapsed);
      return finish();
    }
    run.advance=setTimeout(question,230);
    return;
  }
  run.errors++;
  const solution=q.build?q.correct:q.options[q.answer];
  const correction=q.correction || q.card[run.s.k]+" · "+q.card[2];
  run.missed.add(correction);
  const failed=run.errors===Kana.lives;
  const feedback=`<div class="answerPaper">
    <small>正确答案</small><strong>${solution}</strong>
    ${q.sound?button("listen",icon("speaker"),"listen",`data-clip="${q.sound}" aria-label="重听发音"`):""}
    <div>${correction}</div></div>`;
  const status=`<p class="incorrect" role="status">${timeout?"超时":"答错了 · 你选了 "+picked}　−1 ♥</p>`;
  if(failed){
    const {i,index,s}=run;
    clearRun();
    return show("failed",heading(i,"本次未通关")+Tower.hearts(0)+status+feedback+`
      <p>已答对 ${index} / ${s.count} 题 · 本次未获得奖励</p>
      <div class="actions">${button("close","回到地图","secondary")}${button("play","再试一次","primary","data-focus")}</div>`);
  }
  stageProgress();
  // Only correct answers advance the counter. Reinsert the missed prompt
  // after up to three others without increasing the number needed to clear.
  run.items.splice(run.index,1);
  if(q.build)q.tiles=Kana.shuffle(q.tiles);
  else{
    q.options=Kana.shuffle(q.options);
    q.answer=q.options.indexOf(solution);
  }
  run.items.splice(run.index+3,0,q);
  run.waiting=true;
  const area=$("#question");
  area.className="stageFeedback";
  area.innerHTML=status+feedback+`<p>${run.index+1===run.items.length?"继续后重练本题":"已暂停 · 稍后重练本题"}</p>
    ${button("stageNext","继续"+icon("right"),"primary")}`;
  panel.scrollTop=0;
  if(!$(".exitBox"))$('[data-act="stageNext"]').focus({preventScroll:true});
}
function finishStageFeedback(){
  if(run?.s && run.waiting)question();
}
function finish() {
  const {s,i,end,errors,missed} = run;
  clearRun();
  refresh();
  if (s!==stages[i] || i>records().length) { closePanel(); return toast("存档已在其他页面更改"); }
  const dest=world+1;
  const locked=!Kana.unlocked(save,dest);
  const lockedGifts=Kana.souvenirs.filter(item=>item.world===world && !Kana.available(save,item));
  const {earned,achieved,gain,repeat} = Kana.finish(save,i,end,errors,world);
  const gift=lockedGifts.find(item=>Kana.available(save,item));
  const unlocked=locked && Kana.unlocked(save,dest);
  persist();
  const next = i<stages.length-1;
  show("result",heading(i, next?"关卡完成":names[world]+"通关！")+
    stars(achieved)+`<p>答题用时 ${seconds(end)}　·　错误 ${errors} 次</p>
    <div class="goals">${conditions(s).map((text,j)=>`<div class="${achieved[j]?"":"faded"}">${icon("star")}${text}
    ${earned[j]?money(rewards.star):`<small>${achieved[j]?"已获得":"未达成"}</small>`}</div>`).join("")}
    ${repeat?`<div>${icon("flag")}重复通关${money(repeat)}</div>`:""}</div>
    ${missed.size?`<p class="missed">再记一遍　${[...missed].join(s.boss?"<br>":"　")}</p>`:""}
    <div class="sum">${money(gain)} Coin</div>
    ${gift?`<p class="giftNotice">${icon("bag")} 商店已解锁「${gift.name}」</p>`:""}
    ${unlocked?button("switch",`第${dest}章已解锁 · 前往${Worlds[dest].region}`+icon("right"),"unlocked",`data-id="${dest}"`):""}
    <div class="actions">${button("play","再来一次","secondary")}${button(next?"continue":"close",next?"下一关":"回到地图","primary","data-focus")}</div>`);
}
function daily() {
  refresh();
  show("daily",`<h2 id="heading">每日签到</h2><div class="gift">${icon("coin")}</div>
    <h3>+${rewards.daily} Coin</h3><p>累计签到 ${save.days} 天　·　每日零点更新</p>
    ${button("claim",checked()?icon("yes")+"今日已签到":"领取奖励","primary",checked()?"disabled":"data-focus")}
    ${Review.entry()}`);
}
function claim() {
  refresh();
  const amount = Kana.checkin(save);
  if (amount) persist();
  if(Kana.worldRecords(save,2).length)daily();else closePanel();
  toast(amount?"签到成功　+"+amount+" Coin":"今日已签到");
}
function stats(s) {
  const gifts=Kana.souvenirs.filter(g=>Kana.owns(s,g.id)).length;
  return `<div class="summary"><span>${icon("flag")}${Kana.courses.reduce((sum,_,i)=>sum+Kana.worldRecords(s,i).length,0)} 关</span><span>${icon("star")}${total(s)} 星</span><span>${icon("coin")}${s.coins}</span></div>
    <p>装扮 ${s.owned.length-gifts+1} / ${Kana.outfits.length}　·　纪念品 ${gifts} / ${Kana.souvenirs.length}</p>
    ${s.n5.attempts?`<p>N5 测试 ${s.n5.attempts} 次　·　最高 ${s.n5.best} 分${s.n5.claimed?"　·　已跳关":""}</p>`:""}
    ${s.worlds.some(v=>v.floor)?`<details class="floorScores"><summary>挑战最高层</summary>
      <ul>${s.worlds.map(({floor},w)=>floor?`<li>${names[w]} <b>${floor} 层</b></li>`:"").join("")}</ul></details>`:""}`;
}
function saves() {
  refresh();
  show("saves",`<h2 id="heading">游戏存档</h2>${stats(save)}
    <p>${memoryOnly?"浏览器存储不可用或存档异常，请及时导出进度。":"进度、购买和穿戴记录自动保存在本浏览器。"}</p>
    <div class="actions">${button("import",icon("upload")+"导入存档","secondary")}${button("export",icon("download")+"导出存档","primary")}</div>
    <small>日语之旅 · v${journeyVersion}</small>`);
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
    if (file.size>2*1024*1024) throw Error();
    const next = Kana.validate(JSON.parse(await file.text()));
    if (panelKind !== "saves") return;
    pending = next;
    show("confirm",`<h2 id="heading">导入此存档？</h2>${stats(next)}<p>导入将覆盖当前进度、Coin 余额和商店记录。</p>
      <div class="actions">${button("save","取消","secondary")}${button("replace","确认覆盖","primary")}</div>`);
  } catch {toast("文件无效或版本不兼容，当前存档未更改");}
};
function replace() {
  if (!pending) return;
  save = pending;
  setWorld(save.world);
  persist(true);
  closePanel();
  toast(memoryOnly?"已导入，但无法自动保存":"存档导入成功");
}
function exit() {
  if(run?.exam&&!run.done)return Exam.exit();
  if(["examHistory","examReview","examSkip"].includes(panelKind)){
    return run?.done?Exam.actions.examResult():Exam.actions.exam();
  }
  if (panelKind==="play") {
    if ($(".exitBox")) { $(".exitBox").remove(); return; }
    const note=run.review?(run.waiting?"":"计时仍在继续。")+"错词会保留，下次重新开始。":
      run.tower?"计时仍在继续。已获奖励保留，下次从第 1 层开始。":(run.busy?"":"计时仍在继续。")+"本次进度不会保存。";
    panel.insertAdjacentHTML("beforeend",`<div class="exitBox"><strong>退出本次挑战？</strong><p>${note}</p><div class="actions">${button("leave","退出","secondary")}${button("resume","继续答题","primary")}</div></div>`);
    $(".exitBox .primary").focus();
  } else if(panelKind==="guide")backToCard();
  else if(panelKind==="grammarReference")grammarBook(Number($(".grammarTabs button").dataset.section));
  else if(panelKind==="manualCard")dictionary(Math.floor(Number($(".wordTabs button").dataset.unit)/6));
  else if(panelKind==="storeDetail") Shop.actions.backStore();
  else if(panelKind==="deckStudy") Review.intro();
  else if(panelKind==="review" || panelKind==="study" || panelKind==="limits") preview(selected);
  else closePanel();
}
const actions = {
  limits,firstListen,stageNext:finishStageFeedback,
  reviewIntro:Review.intro,reviewStart:Review.start,reviewNext:Review.next,
  deck:Review.select,deckStudy:Review.study,pitchKey:Tower.key,pitchSubmit:Tower.submit,
  guide,backToCard,grammarBook,grammarCard:(pos,el)=>grammarCard(Number(el.dataset.unit),pos,el.dataset.manual==="1"),
  dictionary,wordCard:(pos,el)=>vocabulary(Number(el.dataset.unit),pos,el.dataset.manual==="1"),
  tower:Tower.intro,climb:Tower.begin,
  ...Shop.actions,...Exam.actions,
  worlds,chapterGroup,switch:travel,advancedBook,basicBook:()=>book(0),tile,submit,undo,
  study, backToLevel:()=>preview(selected), listen:(_,el)=>listen(el),
  level:preview, prev:()=>changePage(page-1), next:()=>changePage(page+1), page:changePage,
  book:()=>Worlds[world].openBook(page), tab:i=>{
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
panel.addEventListener("change",event=>{
  const range=event.target.dataset.range;
  if(range)actions[range](Number(event.target.value));
});
panel.addEventListener("cancel",event=>{event.preventDefault();exit();});
panel.addEventListener("click",event=>{
  if (event.target !== panel) return;
  const rect = panel.getBoundingClientRect();
  if (event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) exit();
});
document.addEventListener("keydown",event=>{
  if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
  if(run?.exam){
    if(!run.done&&panelKind==="examQuestion"&&/^[1-4]$/.test(event.key))Exam.actions.examPick(Number(event.key)-1);
    return;
  }
  if (run && !run.busy && !$(".exitBox")) {
    if(run.items[run.index]?.pitchQuiz){
      if(/^[0-9]$/.test(event.key)){event.preventDefault();Tower.key(Number(event.key))}
      else if(event.key==="Enter"){event.preventDefault();Tower.submit()}
      return;
    }
    if (/^[1-9]$/.test(event.key)) answer(Number(event.key)-1);
    if (run.items[run.index]?.build && ["Backspace","Enter"].includes(event.key)){
      event.preventDefault();
      if(event.key==="Enter")submit();else undo();
    }
  }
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
