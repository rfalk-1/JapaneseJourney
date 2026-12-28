"use strict";

function kanaGrid(cards,k) {
  return `<div class="kanaGrid" lang="ja">${cards.map(c=>`<div><b>${c[k]}</b><small>${c[2]}</small></div>`).join("")}</div>`;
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
    <small class="credit">自由学习 · 无奖励　|　<a href="./audio/sources.html" target="_blank" rel="noopener">真人录音与来源</a></small>`);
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
    <small class="credit">${button("guide","音调怎么看？","","data-id=0")}　·　<a href="./audio/sources.html" target="_blank" rel="noopener">真人录音与来源</a></small>`,"wordStudy");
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
  const tabs=Worlds[world].course().pages.map((label,j)=>button("grammarBook",label,section===j?"on":"",`data-id="${j}"`));
  const units=stages.map((s,i)=>s.boss || Math.floor(i/6)!==section?"":button("grammarCard",
    `<span><b>${levelCode(i)}　${s.title}</b><small>${s.pattern}</small></span>${icon("right")}`,"wordUnit",`data-id="0" data-unit="${i}" data-manual="1"`));
  show("manual",`<h2 id="heading">${Worlds[world].book}</h2><div class="tabs grammarNav">${tabs.join("")}</div>${units.join("")}`);
}
function grammarCard(i,pos,manual){
  const s=stages[i],line=s.pool[pos],section=Math.floor(i/6);
  const pick=(j,label,cls="")=>button("grammarCard",label,cls,`data-section="${section}" data-unit="${i}" data-id="${j}" data-manual="${Number(manual)}"`);
  const last=pos===s.pool.length-1;
  show(manual?"grammarReference":"study",heading(i,s.title)+`
    <div class="grammarRule"><strong>${s.pattern}</strong><p>${s.rule}</p></div>
    <div class="wordTabs grammarTabs">${s.pool.map((_,j)=>pick(j,j+1,pos===j?"chosen":"")).join("")}</div>
    ${s.verb?Worlds[world].course().example(s,line):`<div class="grammarExample"><div lang="ja">${Worlds[world].course().ruby(line.left)}<mark>${Worlds[world].course().ruby(line.focus)}</mark>${Worlds[world].course().ruby(line.right)}</div>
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
    <small class="credit">自由学习 · 无奖励　|　<a href="./audio/sources.html" target="_blank" rel="noopener">真人录音与来源</a></small>`,"advancedStudy");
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
