"use strict";

const $ = sel => document.querySelector(sel);
const {scripts, rewards, day, total} = Kana;
const panel = $("#panel");
const key = "kana.trip.v1";
const perPage = 6;
const icons = {
  bag:'<path d="M4 8h16l1 13H3ZM8 10V7a4 4 0 0 1 8 0v3"/>',
  worlds:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.3" ry="9.5"/><path d="M3 12h18"/>',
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
const levelCode = i => `${world+1}-${i+1}`;
const seconds = ms => (Math.ceil(ms / 100) / 10).toFixed(1) + " s";
let toastTimer, memoryOnly = false, raw = null;
let save = Kana.fresh();
try {
  raw = localStorage.getItem(key);
  if (raw !== null) save = Kana.validate(JSON.parse(raw));
} catch { memoryOnly = true; }
const names = ["五十音","进阶假名","基础词汇","基础句型","动词入门"];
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
  const bookName=["五十音图","进阶音图","词汇手册","句型手册","动词手册"][world];
  const dailyName=save.autumn.length?"每日任务":checked()?"已签到":"每日签到";
  $("#tools").innerHTML = button("shop",icon("coin")+save.coins.toLocaleString()+icon("bag"),"balance",
    `title="旅行商店" aria-label="旅行商店，余额 ${save.coins} Coin"`)+"<i></i>" +
    button("worlds",icon("worlds")+"<span>世界</span>","","aria-label='切换世界'")+
    button("book",icon("book")+"<span>"+bookName+"</span>","",`aria-label="${bookName}"`)+
    button("daily",icon("calendar")+"<span>"+dailyName+"</span>",checked() && (!save.autumn.length || Review.done())?"":"dot",`aria-label="${dailyName}"`)+
    button("save",icon("save")+"<span>存档</span>",memoryOnly?"dot":"","aria-label='存档'");
}
function worlds() {
  refresh();
  show("worlds",`<h2 id="heading">选择世界</h2>`+names.map((name,w)=>{
    const open=Kana.unlocked(save,w);
    const info=open ? `${icon("star")}${Kana.starsIn(save,w)} / 72　${icon("flag")}${Kana.worldRecords(save,w).length} / 24` :
      `${icon("lock")} ${names[w-1]} ${Kana.starsIn(save,w-1)} / ${Kana.unlockStars} 星`;
    return button("switch",`<span><small>WORLD 0${w+1}</small><strong>${name}</strong>
      <span>${info}</span></span>${icon(w===world?"yes":open?"right":"lock")}`,
      "destination w"+w+(w===world?" here":""),`data-id="${w}" ${open?"":"disabled"}`);
  }).join(""));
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
const springPages = ["平假名 · 上篇","平假名 · 下篇","片假名 · 上篇","片假名 · 下篇"];
const points = [[13,69],[27,57],[42,67],[57.5,58],[72,69],[87,57]];
function drawMap() {
  toolbar();
  Tower.gate();
  const pages=[springPages,Festival.pages,Kyoto.pages,Winter.pages,Coast.pages][world];
  document.title="日语之旅 · "+names[world];
  $("#map").classList.toggle("summer",world===1);
  $("#map").classList.toggle("coast",world===4);
  $("#map").classList.toggle("winter",world===3);
  $("#map").classList.toggle("autumn",world===2);
  $("#map").setAttribute("aria-label","世界 "+(world+1)+" "+names[world]);
  $(".ribbon").innerHTML="WORLD 0"+(world+1)+" "+icon("right");
  $("h1").innerHTML=names[world]+`<span lang="ja">${["かな","夏祭","紅葉","雪町","海岸"][world]}</span>`;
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
  if(s.grammar)return grammarCard(selected,pos,false);
  if(s.vocab)return vocabulary(selected,pos,false);
  if (s.advanced) return festivalLesson(s);
  if (s.review || !s.cards[pos]) return;
  const c = s.cards[pos], glyph = c[s.k], last = pos===s.cards.length-1;
  const tip = glyph==="ヲ" ? "ヲ 通常读 o，作助词一般写成 を。" :
    s.k ? "用片假名标音，灰字是常用写法。" : tips[c[2]];
  const speaker = (key,label) => button("listen",icon("speaker"),"listen",`data-clip="${key}" aria-label="播放${label}的发音"`);
  const lesson = Lessons[glyph].map(([word,reading,roman,meaning])=>{
    const highlighted = (reading || word).replaceAll(glyph,`<mark>${glyph}</mark>`);
    return `<div class="example">
      <div><strong lang="ja">${highlighted}</strong> ${reading?`<span lang="ja">${word}</span>`:""}
      <div class="gloss"><b>${roman}</b><span>${meaning}</span></div></div>
      ${speaker(word,word)}</div>`;
  }).join("");
  show("study",`<h2 id="heading">${levelCode(selected)} · ${s.script}</h2>
    <div class="letters">${s.cards.map((v,j)=>button("study",v[s.k],j===pos?"chosen":"",`lang="ja" data-id="${j}" aria-pressed="${j===pos}"`)).join("")}</div>
    <div class="reading"><strong lang="ja">${glyph}</strong><b>${c[2]}</b>${speaker(c[1],glyph)}</div>
    ${tip?`<p class="tip">${tip}</p>`:""}
    <div class="examples">${lesson}</div>
    <div class="actions">${button("backToLevel","返回关卡","secondary")}
    ${last ? button("play","开始挑战"+icon("right"),"primary") :
      button("study","下一个"+icon("right"),"primary",`data-id="${pos+1}"`)}</div>
    <small class="credit">自由学习 · 无奖励　|　<a href="./audio-sources.html" target="_blank" rel="noopener">真人录音与来源</a></small>`);
}
const pitchMark=n=>"⓪①②③④⑤⑥"[n];
let currentCard;
function vocabulary(i,pos,manual){
  const s=Kyoto.stages[i], w=s.pool[pos];
  if(s.boss || !w)return;
  currentCard={i,pos,manual,w};
  const pick=(j,content,cls="")=>button("wordCard",content,cls,`data-id="${j}" data-unit="${i}" data-manual="${Number(manual)}"`);
  const art=Kyoto.drawings[w.word]?Kyoto.illustration(w.word):"";
  show(manual?"manualCard":"study",heading(i,s.title)+
    `<div class="wordTabs">${s.pool.map((_,j)=>pick(j,j+1,j===pos?"chosen":"")).join("")}</div>
    <div class="wordPaper">${art}<strong lang="ja">${w.word}</strong>
    <div class="pronunciation"><b lang="ja">${w.kana}</b>
    ${button("guide",pitchMark(w.pitch),"pitchLink",`data-id="0" aria-label="查看 ${w.pitch} 型音调说明"`)}
    ${button("listen",icon("speaker"),"listen",`data-clip="${w.clip}" aria-label="播放${w.word}"`)}</div>
    <div class="wordMeaning">${w.roman}　·　${w.meaning}</div>
    ${w.group?button("guide",w.group+"动词　词典形"+icon("right"),"verbLink",'data-id="2"')+'<small class="verbNote">先记词义，第五章再学分类和变形</small>':""}
    <div class="wordExample"><b lang="ja">${w.example}</b><br>${w.translation}</div></div>
    <div class="actions">${button(manual?"dictionary":"backToLevel",manual?"返回手册":"返回关卡","secondary",`data-id="${Math.floor(i/6)}"`)}
    ${pos<6?pick(pos+1,"下一个"+icon("right"),"primary"):manual?pick(0,"重新学习","primary"):button("play","开始挑战"+icon("right"),"primary")}</div>
    <small class="credit">${button("guide","音调怎么看？","","data-id=0")}　·　<a href="./audio-sources.html" target="_blank" rel="noopener">真人录音与来源</a></small>`,"wordStudy");
}
function pitchGraph(w,particle=false){
  const {beats,high}=Kyoto.accent(w);
  if(particle){beats.push("が");high.push(w.pitch===0);}
  const width=beats.length*46;
  const points=high.map((h,i)=>[23+46*i,h?8:31]);
  const label=beats.map((b,i)=>b+(high[i]?"高":"低")).join("、");
  return `<svg class="pitchGraph" width="${width}" viewBox="0 0 ${width} 64" role="img" aria-label="${label}">
    <polyline points="${points.join(" ")}" stroke="#b9a887" stroke-width="2.5" fill="none"/>
    ${points.map(([x,y],i)=>`<g fill="${high[i]?"#bb4827":"#11796f"}">
      <circle cx="${x}" cy="${y}" r="5"/>
      <text x="${x}" y="57" lang="ja" text-anchor="middle" font-size="18" font-weight="700">${beats[i]}</text></g>`).join("")}
    ${particle?`<path d="M${width-46} 4v58" stroke="#ab9f85" stroke-dasharray="3 3"/>`:""}</svg>`;
}
function pitchLesson(w){
  const {beats,high,type}=Kyoto.accent(w);
  const drop=w.pitch===0?"没有固定降点":w.pitch===beats.length?"末拍后下降，单读听不到下一拍":`第 ${w.pitch} 拍「${beats[w.pitch-1]}」后下降`;
  return `<p>东京式音调用高低表示。<b>⓪</b> 没有固定降点，<b>①、②…</b> 表示在第几拍后由高变低。</p>
    <div class="guideExample"><div><strong lang="ja">${w.word}</strong>${pitchMark(w.pitch)} ${type}
      ${button("listen",icon("speaker"),"listen",`data-clip="${w.clip}" aria-label="播放${w.word}"`)}</div>
      ${pitchGraph(w)}
      <b>${beats.length} 拍 · ${high.map(h=>h?"高":"低").join(" → ")}</b>
      <span>${drop}</span></div>
    <p><b>怎么数拍？</b> 拗音「きょ」合起来算一拍。长音多占一拍，「ん」「っ」也各占一拍。比如「きょ・う」共两拍。</p>
    <small>图中高低为东京式示意，真人录音可能有口音差异。</small>`;
}
function pitchExamples(){
  const examples=[["水","无降点，が 也高"],["夢","末拍后降，が 低"],["窓","首拍高，随后降"],["卵","词中降，末拍低"]];
  return `<p>看降点的位置就能分辨音型。试着在词后加上助词「が」，红点高，绿点低。</p>
    ${examples.map(([word,rule])=>{
      const w=Kyoto.all.find(w=>w.word===word);
      return `<div class="pitchRow"><div>${pitchMark(w.pitch)} ${Kyoto.accent(w).type}　<strong lang="ja">${w.word}</strong><span>${rule}</span></div>
      ${pitchGraph(w,true)}</div>`}).join("")}
    <small>「水」和「夢」单读都是低→高，接上「が」就能听出区别。① 从高开始，其他多拍词通常先低后高。</small>`;
}
function verbLesson(w){
  return `<p>词典里查到的基本形式叫<b>词典形</b>。这里仅供预习，动词分类和变形从第五章开始学。</p>
    <div class="guideExample"><b>${w.group}动词</b>
      <strong lang="ja">${w.word} → ${w.polite}</strong>
      <span lang="ja">${w.kana} → ${w.politeKana}</span></div>
    <p><b>一类 · 五段</b>　词尾换到同行的い段，加ます。例「書く → 書きます」。</p>
    <p><b>二类 · 一段</b>　以る结尾，前一假名在い段或え段。去る加ます。例「見る → 見ます」。</p>
    <p><b>三类 · 不规则</b>　する → します，来る（くる）→ 来ます（きます）。</p>
    <small>也有符合一段外形的五段动词，如「帰る → 帰ります」。</small>`;
}
function guide(tab){
  const {w}=currentCard;
  const labels=["音调标法","四种音型"];
  if(w.group)labels.push("动词分类");
  show("guide",`<h2 id="heading">学习提示</h2>
    <div class="tabs">${labels.map((label,j)=>button("guide",label,tab===j?"on":"",`data-id="${j}" aria-pressed="${tab===j}"`)).join("")}</div>
    ${tab===0?pitchLesson(w):tab===1?pitchExamples():verbLesson(w)}
    ${button("backToCard","返回学习卡","secondary")}`);
}
function backToCard(){
  const {i,pos,manual}=currentCard;
  vocabulary(i,pos,manual);
}
function dictionary(section){
  show("manual",`<h2 id="heading">词汇手册</h2>${Review.entry()}<div class="tabs">${["时间","生活","动词","表达"].map((t,j)=>button("dictionary",t,j===section?"on":"",`data-id="${j}"`)).join("")}</div>`+
    Kyoto.stages.map((s,i)=>s.boss || Math.floor(i/6)!==section?"":button("wordCard",
      `<span><b>${levelCode(i)}　${s.title}</b><small lang="ja">${s.pool.map(w=>w.word).join(" · ")}</small></span>${icon("right")}`,
      "wordUnit",`data-id="0" data-unit="${i}" data-manual="1"`)).join(""));
}
function grammarBook(section){
  const tabs=(world===4?Coast:Winter).pages.map((label,j)=>button("grammarBook",label,section===j?"on":"",`data-id="${j}"`));
  const units=stages.map((s,i)=>s.boss || Math.floor(i/6)!==section?"":button("grammarCard",
    `<span><b>${levelCode(i)}　${s.title}</b><small>${s.pattern}</small></span>${icon("right")}`,"wordUnit",`data-id="0" data-unit="${i}" data-manual="1"`));
  show("manual",`<h2 id="heading">${world===4?"动词手册":"句型手册"}</h2><div class="tabs grammarNav">${tabs.join("")}</div>${units.join("")}`);
}
function grammarCard(i,pos,manual){
  const s=stages[i],line=s.pool[pos],section=Math.floor(i/6);
  const pick=(j,label,cls="")=>button("grammarCard",label,cls,`data-section="${section}" data-unit="${i}" data-id="${j}" data-manual="${Number(manual)}"`);
  const last=pos===s.pool.length-1;
  show(manual?"grammarReference":"study",heading(i,s.title)+`
    <div class="grammarRule"><strong>${s.pattern}</strong><p>${s.rule}</p></div>
    <div class="wordTabs grammarTabs">${s.pool.map((_,j)=>pick(j,j+1,pos===j?"chosen":"")).join("")}</div>
    ${s.verb?Coast.example(s,line):`<div class="grammarExample"><div lang="ja">${Winter.ruby(line.left)}<mark>${Winter.ruby(line.focus)}</mark>${Winter.ruby(line.right)}</div>
      <span>${line.zh}</span></div>`}
    <div class="actions">${button(manual?"grammarBook":"backToLevel",manual?"返回手册":"返回关卡","secondary",`data-id="${section}"`)}
      ${last&&!manual?button("play","开始挑战"+icon("right"),"primary"):pick(last?0:pos+1,last?"重新学习":s.verb?"下一个":"下一句"+icon("right"),"primary")}</div>`,s.verb?"grammarStudy verbStudy":"grammarStudy");
}
function soundGrid(units){
  return `<div class="unitGrid">${units.map(({kana,roman})=>{
    const katakana=Festival.toKatakana(kana);
    return `<div><b lang="ja">${kana}</b>${katakana===kana?"":`<span lang="ja">${katakana}</span>`}<small>${roman}</small></div>`;
  }).join("")}</div>`;
}
function festivalLesson(s){
  const examples=s.pool.map(w=>{
    const reading=s.focus instanceof RegExp ? w.kana.replace(s.focus,"<mark>$&</mark>") :
      [...w.kana].map(c=>s.focus.includes(c)?`<mark>${c}</mark>`:c).join("");
    return `<div class="example"><div><strong lang="ja">${reading}</strong>
      ${w.word===w.kana?"":`<span lang="ja">${w.word}</span>`}
      <div class="gloss"><b>${w.roman}</b>${w.meaning}</div></div>
      ${button("listen",icon("speaker"),"listen",`data-clip="${w.word}" aria-label="播放${w.word}"`)}</div>`;
  }).join("");
  show("study",heading(selected,s.title)+
    `<p class="tip">${s.tip}</p>${s.units.length?soundGrid(s.units):""}
    <div class="examples">${examples}</div>
    <div class="actions">${button("backToLevel","返回关卡","secondary")}${button("play","开始挑战"+icon("right"),"primary")}</div>
    <small class="credit">自由学习 · 无奖励　|　<a href="./audio-sources.html" target="_blank" rel="noopener">真人录音与来源</a></small>`,"advancedStudy");
}
function advancedBook(tab=0){
  const sets=Festival.groups;
  const parts=[sets.slice(0,5),sets.slice(5,16),sets.slice(16)];
  const text=[
    "ぢ、づ 的常用读音分别与 じ、ず 相同。",
    "小写 ゃ、ゅ、ょ 和前一字合为一拍。",
    "小写 っ／ッ 占一拍。片假名长音符 ー 将元音延长一拍。"
  ];
  show("bookView",`<h2 id="heading">进阶音图</h2><div class="tabs">${["浊音","拗音","特殊音"].map((label,i)=>
    button("advancedBook",label,i===tab?"on":"",`data-id="${i}"`)).join("")}</div>
    ${parts[tab].map(g=>soundGrid(g)).join("")}<p>${text[tab]}</p>
    ${button("basicBook","查看五十音图","secondary")}`,"advancedChart");
}
function book(k) {
  show("bookView", `<h2 id="heading">五十音图</h2>
    <div class="tabs">${scripts.map((s,i)=>button("tab",s,i===k?"on":"",`data-id="${i}"`)).join("")}</div>
    <div class="chart">${Kana.rows.map((row,i)=>kanaGrid(row,k)).join("")}</div>
    <p>を / ヲ 通常读作 o，表中用 wo 区分。ん / ン 表示拨音。</p>`);
}
function heading(i,label) {
  return `<div class="kicker">${levelCode(i)}　·　${stages[i].script}</div><h2 id="heading">${label}</h2>`;
}
function conditions(s) {
  return ["完成全部 "+s.count+" 题",s.limit+" 秒内完成","全程无误"];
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
    `<div class="goals">${conditions(s).map((text,j)=>`<div>${icon("star")}${text}
    ${record?.stars[j]?'<small>已获得</small>':money(rewards.star)}</div>`).join("")}</div>
    ${record?`<p>${Kana.fastest(record)===null?"新版挑战":"最快 "+seconds(Kana.fastest(record))}　·　再次通关 +${rewards.repeat} Coin</p>`:""}
    ${s.vocab && !s.review && s.pool[0].group?'<p class="verbTip">本章只记词典形和词义。第四章先学基本句型，第五章再学动词分类和变形。</p>':""}
    <div class="actions">${s.review?"":button("study",icon("book")+"先学习","secondary",'data-id="0"')}
    ${button("play","开始挑战"+icon("right"),"primary","data-focus")}</div>`);
}
function start(i) {
  refresh();
  if (i > records().length) { closePanel(); return toast("关卡尚未解锁"); }
  if (world && world<3 && typeof SpeechClips==="undefined") return toast("请等待真人录音加载完成");
  clearRun();
  selected = i;
  const s = stages[i];
  page = Math.floor(i/perPage);
  drawMap();
  run = {i, s, items:Kana.questions(s), index:0, errors:0, busy:false, missed:new Set(), elapsed:0};
  show("play",`<div class="kicker" id="heading">${levelCode(i)}　·　${s.script}　${s.title}</div>
    <div class="stats">
      <div><div class="counts"><strong id="counter"></strong><span id="faults"></span></div>
        <div class="bar" aria-hidden="true"><div></div></div></div>
      <div><span id="time">${icon("clock")}<span id="elapsed"></span> / ${s.limit} s</span>
        <div class="timeBar" role="meter" aria-label="限时星剩余秒数" aria-valuemin="0" aria-valuemax="${s.limit}"><div></div></div></div>
    </div><div id="question"></div>`,(s.boss?"challenge":"")+(world?" advancedPlay":""));
  question();
  run.timer = setInterval(tick,100);
}
function tick() {
  if (!run || run.busy) return;
  if (run.tower) return Tower.clock();
  if (run.review) return Review.clock();
  const ms = run.elapsed + performance.now()-run.start;
  const remaining = Math.max(0,run.s.limit-ms/1000);
  const ratio = remaining/run.s.limit;
  $("#elapsed").textContent = seconds(ms);
  $("#time").classList.toggle("late",ratio<=.2);
  const meter = $(".timeBar");
  meter.setAttribute("aria-valuenow",Math.ceil(remaining));
  meter.firstElementChild.style.transform = "scaleX("+ratio+")";
}
function question() {
  stopVoice();
  const {index,items,errors} = run, q = items[index];
  run.busy = false;
  if (run.review) Review.progress();
  else if (!run.tower) {
    $("#counter").textContent = (index+1)+" / "+items.length;
    $(".bar div").style.width = (100*index/items.length)+"%";
    $("#faults").textContent = "错误 "+errors;
  }
  if(q.build){
    run.picks=[];
    $("#question").className="assembly";
    $("#question").innerHTML=`<div class="prompt">${q.prompt}</div>
      <div class="slots" lang="ja"></div><p id="hint" role="status">按顺序拼出${/[ァ-ヶ]/.test(q.correct)?"片":"平"}假名</p>
      <div class="tiles">${q.tiles.map((v,j)=>button("tile",`<small>${j+1}</small>${v}`,"",`lang="ja" data-id="${j}"`)).join("")}</div>
      <div class="actions">${button("undo","撤回","secondary")}${button("submit","确认","primary")}</div>`;
    updateTiles();
    run.start=performance.now();
    tick();
    return;
  }
  $("#question").className = q.verb?"grammarQuestion verbQuestion":q.grammar?"grammarQuestion":q.vocab?"vocabQuestion":q.reverse?"reverse":"";
  const prompt=q.sound?button("listen",icon("speaker")+"重听","hear",`data-clip="${q.sound}"`):q.prompt;
  $("#question").innerHTML = `<div class="prompt" lang="${q.grammar && q.mode==="ja"?"zh-CN":"ja"}">${prompt}</div>
    ${q.cue?`<div class="cue">${q.cue}</div>`:""}
    <p id="hint" role="status">${q.hint || (q.sound?"听音，选择正确写法":"选择对应的"+q.target)}</p>
    <div class="options">${q.options.map((o,j)=>button("answer",`<small>${j+1}</small>${o}`,"",`data-id="${j}" lang="${q.grammar && q.mode==="zh"?"zh-CN":"ja"}"`)).join("")}</div>`;
  run.start = performance.now();
  tick();
  if(q.sound)listen($(".hear"));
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
  if(!correct){
    run.errors++;
    run.missed.add(q.correction);
    $("#faults").textContent="错误 "+run.errors;
    $("#hint").className="incorrect";
    $("#hint").textContent=q.correction+"，再拼一次";
    run.picks=[];
    updateTiles();
    return;
  }
  $(".slots").classList.add("correct");
  advance();
}
function answer(id) {
  if (!run || run.busy || panelKind !== "play") return;
  if (run.items[run.index].build) return tile(id);
  const q = run.items[run.index], el = $(".options").children[id];
  if (!el || el.disabled) return;
  if(run.review)return Review.resolve(q.answer===id,q.options[id]);
  if (run.tower) {
    if (q.answer!==id) el.classList.add("wrong");
    return Tower.resolve(q.answer===id);
  }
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
  el.classList.add("rightAnswer");
  advance();
}
function advance(){
  tick();
  run.busy = true;
  run.elapsed += performance.now()-run.start;
  stopVoice();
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
  if (s!==stages[i] || i>records().length) { closePanel(); return toast("存档已在其他页面更改"); }
  const dest=world+1;
  const locked=!Kana.unlocked(save,dest);
  const {earned,achieved,gain,repeat} = Kana.finish(save,i,end,errors,world);
  const unlocked=locked && Kana.unlocked(save,dest);
  persist();
  const next = i<stages.length-1;
  show("result",heading(i, next?"关卡完成":names[world]+"通关！")+
    stars(achieved)+`<p>用时 ${seconds(end)}　·　错误 ${errors} 次</p>
    <div class="goals">${conditions(s).map((text,j)=>`<div class="${achieved[j]?"":"faded"}">${icon("star")}${text}
    ${earned[j]?money(rewards.star):`<small>${achieved[j]?"已获得":"未达成"}</small>`}</div>`).join("")}
    ${repeat?`<div>${icon("flag")}重复通关${money(repeat)}</div>`:""}</div>
    ${missed.size?`<p class="missed">再记一遍　${[...missed].join(s.boss?"<br>":"　")}</p>`:""}
    <div class="sum">${money(gain)} Coin</div>
    ${unlocked?button("switch",["","世界二已解锁 · 前往夏日祭","世界三已解锁 · 前往秋日京都","世界四已解锁 · 前往冬日雪町","世界五已解锁 · 前往晴空海岸"][dest]+icon("right"),"unlocked",`data-id="${dest}"`):""}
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
  if(save.autumn.length)daily();else closePanel();
  toast(amount?"签到成功　+"+amount+" Coin":"今日已签到");
}
function stats(s) {
  const gifts=Kana.souvenirs.filter(g=>Kana.owns(s,g.id)).length;
  return `<div class="summary"><span>${icon("flag")}${Kana.courses.reduce((sum,_,i)=>sum+Kana.worldRecords(s,i).length,0)} 关</span><span>${icon("star")}${total(s)} 星</span><span>${icon("coin")}${s.coins}</span></div>
    <p>装扮 ${s.owned.length-gifts+1} / ${Kana.outfits.length}　·　纪念品 ${gifts} / ${Kana.souvenirs.length}</p>
    ${s.floors.some(Boolean)?`<p>挑战最高层<br>${names.map((n,w)=>n+" "+s.floors[w]).join(" · ")}</p>`:""}`;
}
function saves() {
  refresh();
  show("saves",`<h2 id="heading">游戏存档</h2>${stats(save)}
    <p>${memoryOnly?"浏览器存储不可用或存档异常，请及时导出进度。":"进度、购买和穿戴记录自动保存在本浏览器。"}</p>
    <div class="actions">${button("import",icon("upload")+"导入存档","secondary")}${button("export",icon("download")+"导出存档","primary")}</div>
    <small>日语之旅 · v0.10.0</small>`);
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
  if (panelKind==="play") {
    if ($(".exitBox")) { $(".exitBox").remove(); return; }
    const note=run.review?(run.waiting?"":"计时仍在继续。")+"错词会保留，下次重新开始。":
      run.tower?"计时仍在继续。已获奖励保留，下次从第 1 层开始。":"计时仍在继续，本次进度不会保存。";
    panel.insertAdjacentHTML("beforeend",`<div class="exitBox"><strong>退出本次挑战？</strong><p>${note}</p><div class="actions">${button("leave","退出","secondary")}${button("resume","继续答题","primary")}</div></div>`);
    $(".exitBox .primary").focus();
  } else if(panelKind==="guide")backToCard();
  else if(panelKind==="grammarReference")grammarBook(Number($(".grammarTabs button").dataset.section));
  else if(panelKind==="manualCard")dictionary(Math.floor(Number($(".wordTabs button").dataset.unit)/6));
  else if(panelKind==="storeDetail") Shop.actions.backStore();
  else if(panelKind==="review" || panelKind==="study") preview(selected);
  else closePanel();
}
const actions = {
  reviewIntro:Review.intro,reviewStart:Review.start,reviewNext:Review.next,
  guide,backToCard,grammarBook,grammarCard:(pos,el)=>grammarCard(Number(el.dataset.unit),pos,el.dataset.manual==="1"),
  dictionary,wordCard:(pos,el)=>vocabulary(Number(el.dataset.unit),pos,el.dataset.manual==="1"),
  tower:Tower.intro,climb:Tower.begin,
  ...Shop.actions,
  worlds,switch:travel,advancedBook,basicBook:()=>book(0),tile,submit,undo,
  study, backToLevel:()=>preview(selected), listen:(_,el)=>listen(el),
  level:preview, prev:()=>changePage(page-1), next:()=>changePage(page+1), page:changePage,
  book:()=>world>=3?grammarBook(page):world===2?dictionary(page):world?advancedBook(page===0?0:page===1?1:2):book(page<2?0:1), tab:i=>{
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
  if (run && !run.busy && !$(".exitBox")) {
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

