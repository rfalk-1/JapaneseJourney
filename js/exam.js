"use strict";

const Exam=(()=>{
  const rules=Kana.n5, sections=["文字词汇","语法阅读","听力"];
  const btn=(act,label,cls="",i)=>button(act,label,cls,i===undefined?"":'data-id="'+i+'"');
  const title=(name,tag="N5 模拟测试")=>'<div class="kicker">'+tag+'</div><h2 id="heading">'+name+'</h2>';
  const score=r=>Kana.examScore(r.parts);
  const answered=()=>run.picks.filter(i=>i>=0).length;
  const questionText=q=>q.prompt.replace(/\[(.+?)\]/g,"<u>$1</u>");
  const playback=q=>button("listen",icon("speaker")+"播放录音","n5Audio",'data-clip="'+q.clip+'" lang="zh-CN"');
  const scale='<details class="n5Scale"><summary>评分说明</summary><p>每题 6 分，未答不计分。参考 N5 合格线，总分需达到 80 分，语言知识与阅读至少 38 分，听力至少 19 分。三项都要达标。</p><p>这是游戏短卷的练习分。正式 JLPT 使用量尺分，无法从答对题数直接换算。</p></details>';
  function breakdown(record){
    const {language,listening,passed}=Kana.examBands(record.parts);
    const below=[score(record)<80?"总分":"",language<38?"语言知识与阅读":"",listening<19?"听力":""].filter(Boolean);
    return `<div class="n5Bands">
      <div>语言知识与阅读 <b>${language} / 120</b><progress max="120" value="${language}"></progress></div>
      <div>听力 <b>${listening} / 60</b><progress max="60" value="${listening}"></progress></div>
      <small>${sections.map((s,i)=>s+" "+record.parts[i]+"/10").join("　")}</small>
      <strong class="${passed?"pass":"below"}">${passed?"达到参考线":below.join("、")+"未达参考线"}</strong></div>`;
  }
  function placementButton(){
    const {eligible,stars}=Kana.placement(save);
    if(save.n5.claimed)return '<p class="n5Note">已领取第 0～12 章跳关奖励</p>';
    if(!stars)return '<p class="n5Note">已获得全部可跳关星星</p>';
    if(eligible)return btn("examSkip","查看跳关奖励"+icon("right"),"secondary n5Skip");
    return '<p class="n5Note">最高分达到 '+rules.target+'，可自选跳过第 0～12 章<br>普通关 3 星 · 综合挑战 1 星 · 只补发未得奖励</p>';
  }
  function home(){
    clearRun();
    refresh();
    const log=save.n5,last=log.history.at(-1);
    show("examHome",`<div class="n5Hero"><b>N5</b><div><h2 id="heading">模拟测试</h2>
      <span>${rules.count} 题 · ${rules.minutes} 分钟 · 满分 180</span></div></div>
      <div class="n5Stats">${[["最高分",last?log.best:"—"],["上次得分",last?score(last):"—"],["测试次数",log.attempts]].map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join("")}</div>
      ${last?btn("examHistory","成绩曲线"+icon("right"),"n5Link"):""}
      <p>文字词汇、语法阅读、听力各 10 题<br>交卷前可改答案，到时自动交卷。</p>
      ${scale}${placementButton()}${btn("examStart","开始测试"+icon("right"),"primary")}`,"n5");
  }
  function start(){
    const items=N5Paper.paper(Kana.shuffle);
    Voice.prepare(items.filter(q=>q.clip).map(q=>q.clip),()=>{
      run={exam:true,items,picks:Array(rules.count).fill(-1),index:0,deadline:Date.now()+rules.minutes*60000};
      run.timer=setInterval(tick,250);
      question(0);
    });
  }
  function tick(){
    if(!run?.exam||run.done)return;
    const remaining=Math.ceil((run.deadline-Date.now())/1000);
    if(remaining<=0)return submit(true);
    const clock=$("#n5Time");
    if(clock){
      clock.textContent=Math.floor(remaining/60)+":"+String(remaining%60).padStart(2,"0");
      clock.classList.toggle("below",remaining<=60);
    }
  }
  function head(label){
    return `<div class="n5Top"><h2 id="heading">N5 · ${label}</h2><span>${icon("clock")}<b id="n5Time"></b></span></div>
      <progress id="n5Progress" max="${rules.count}" value="${answered()}" aria-label="已答题数"></progress>`;
  }
  function question(i){
    if(!run?.exam||run.done||!run.items[i])return;
    run.index=i;
    const q=run.items[i],last=i===rules.count-1;
    show("examQuestion",head(sections[Math.floor(i/10)])+`
      <div class="n5Line"><b>${i+1} / ${rules.count}</b>${q.type}</div>
      ${q.clip?playback(q):q.passage?'<div class="n5Passage" lang="ja">'+q.passage+'</div>':""}
      <div lang="ja" class="n5Stem">${questionText(q)}</div>
      <div class="n5Options">${q.options.map((o,j)=>button("examPick","<small>"+(j+1)+"</small>"+o,"",
        'lang="ja" data-id="'+j+'" aria-pressed="'+(run.picks[i]===j)+'"')).join("")}</div>
      <div class="actions">${button("examGo","上一题","secondary",'data-id="'+(i-1)+'" '+(i?"":"disabled"))}
      ${btn("examSheet","答题卡","n5Link")}
      ${last?btn("examSheet","交卷","primary"):btn("examGo","下一题","primary",i+1)}</div>`,"n5");
    tick();
  }
  function pick(j){
    if(panelKind!=="examQuestion"||run.done||!run.items[run.index].options[j])return;
    if(Date.now()>=run.deadline)return submit(true);
    run.picks[run.index]=j;
    panel.querySelectorAll(".n5Options button").forEach((b,i)=>b.setAttribute("aria-pressed",String(i===j)));
    $("#n5Progress").value=answered();
  }
  function sheet(){
    if(!run?.exam||run.done)return;
    const left=rules.count-answered();
    show("examSheet",head("答题卡")+sections.map((s,j)=>`<h3>${s}</h3>
      <div class="n5Grid">${run.picks.slice(j*10,j*10+10).map((v,k)=>btn("examGo",j*10+k+1,v>=0?"filled":"",j*10+k)).join("")}</div>`).join("")+
      `<p>${left?"还有 "+left+" 题未答，交卷后按错题计。":"已全部作答。点击题号可以修改答案。"}</p>
      <div class="actions">${btn("examGo","继续答题","secondary",run.index)}${btn("examSubmit","确认交卷","primary")}</div>`,"n5");
    tick();
  }
  function exit(){
    if(panelKind==="examQuit")return question(run.index);
    show("examQuit",head("退出测试？")+`<p>计时仍在继续。退出后本次作答不会计入成绩。</p>
       <div class="actions">${btn("leave","退出","secondary")}${btn("examGo","继续答题","primary",run.index)}</div>`,"n5");
    tick();
  }
  function submit(timeout=false){
    if(!run?.exam||run.done)return;
    refresh();
    if(!run?.exam)return;
    clearInterval(run.timer);
    run.done=true;
    run.timeout=timeout||Date.now()>=run.deadline;
    run.record=Kana.gradeExam(save,run.items,run.picks);
    persist();
    result();
    if(memoryOnly)toast("成绩仅保存在当前页面，请及时导出存档");
  }
  function result(){
    const r=run.record,missed=run.items.filter((q,i)=>q.answer!==run.picks[i]).length;
    show("examResult",title(score(r)+'<small> / 180</small>',"N5 · "+(run.timeout?"时间到，已交卷":"测试完成"))+
      '<p>最高 '+save.n5.best+' 分　·　答对 '+(rules.count-missed)+' / '+rules.count+' 题</p>'+
      breakdown(r)+scale+placementButton()+
      '<div class="actions">'+btn("examHistory","成绩曲线","secondary")+btn("examReview",missed?"查看错题 · "+missed:"查看解析","primary")+'</div>'+
      btn("exam","返回测试首页","n5Link"),"n5");
  }
  function review(){
    const rows=run.items.map((q,i)=>{
      const chosen=run.picks[i],correct=chosen===q.answer;
      const reply=chosen<0?"未答":q.options[chosen];
      return `<details class="n5Review ${correct?"ok":""}"><summary>${i+1}. <span lang="ja">${questionText(q)}</span></summary>
        ${q.clip?playback(q):""}${q.passage?'<p lang="ja">'+q.passage+'</p>':""}
        ${correct?"":'<div class="below">你的答案 · '+reply+'</div>'}
        <div class="pass">正确答案 · ${q.options[q.answer]}</div><p>${q.explain}</p></details>`;
    });
    const missed=rows.filter((_,i)=>run.picks[i]!==run.items[i].answer);
    show("examReview",title(missed.length?"错题解析":"全卷解析")+
      btn("examResult","返回成绩","n5Link")+(missed.length?missed:rows).join(""),"n5");
  }

  function history(index){
    const {history:list,best,attempts}=save.n5;
    if(!list.length)return home();
    const i=list[index]?index:list.length-1, size=10;
    const end=list.length-Math.floor((list.length-1-i)/size)*size;
    const start=Math.max(0,end-size),rows=list.slice(start,end);
    const x=j=>rows.length===1?187:36+j*306/(rows.length-1),y=n=>122-110*n/180;
    const num=j=>attempts-list.length+start+j+1;
    const points=rows.map((r,j)=>x(j)+","+y(score(r))).join(" ");
    const graph=`<svg viewBox="0 0 360 150" role="img" aria-label="本页分数 ${rows.map(score).join('、')}">
      ${[0,80,180].map(n=>'<text x="0" y="'+(y(n)+4)+'">'+n+'</text><path d="M30 '+y(n)+'H350"/>').join("")}
      <polyline points="${points}"/>${rows.map((r,j)=>`<circle cx="${x(j)}" cy="${y(score(r))}" r="${j+start===i?6:4}" class="${j+start===i?"selected":""}"/><text x="${x(j)}" y="143" text-anchor="middle">${num(j)}</text>`).join("")}</svg>`;
    const nav=(dir,id,label)=>button("examHistory",icon(dir),"",'aria-label="'+label+'" data-id="'+id+'" '+(list[id]?"":"disabled"));
    show("examHistory",title("成绩曲线","N5 · 最高 "+best+" 分")+
      `<div class="n5Plot">${graph}</div>
      <div class="n5Browse">${nav("left",i-1,"上一次")}<div>第 ${num(i-start)} 次　<b>${score(list[i])} 分</b><small>${list[i].date}</small></div>${nav("right",i+1,"下一次")}</div>
      ${breakdown(list[i])}${attempts>list.length?"<p>曲线保留最近 100 次，最高分永久保留。</p>":""}
      ${run?.done?btn("examResult","返回本次成绩","secondary"):btn("exam","返回测试首页","secondary")}`,"n5");
  }
  function skip(){
    refresh();
    const {eligible,levels,stars,gain}=Kana.placement(save);
    if(!eligible||!stars)return home();
    show("examSkip",title("确认跳关？","N5 · 最高 "+save.n5.best+" 分")+
      `<p>第 0～12 章 · 普通关 3 星，综合挑战 1 星<br>保留已有高星、实战成绩和挑战层数。</p>
      <div class="n5Stats"><div>新通关<b>${levels} 关</b></div><div>补发星星<b>+${stars}</b></div><div>金币<b>+${gain}</b></div></div>
      <p>仅补发未得奖励，领取后无法撤销。</p>
      <div class="actions">${btn(run?.done?"examResult":"exam","暂不跳关","secondary")}${btn("examClaim","确认并领取","primary",stars)}</div>`,"n5");
  }
  function claim(expected){
    if(panelKind!=="examSkip")return;
    refresh();
    const preview=Kana.placement(save);
    if(!preview.eligible||!preview.stars)return home();
    if(preview.stars!==expected)return skip();
    const {gain,stars}=Kana.placement(save,true);
    closePanel();
    if(world<=rules.last)setWorld(Kana.unlocked(save,rules.last+1)?rules.last+1:rules.last);
    persist();
    toast(memoryOnly?"跳关完成，自动保存失败，请导出存档":"已补发 "+stars+" 星 · +"+gain+" Coin");
  }
  return {exit,actions:{exam:home,examStart:start,examPick:pick,examGo:question,examSheet:sheet,
    examSubmit:()=>submit(false),examResult:result,examHistory:history,examReview:review,examSkip:skip,examClaim:claim}};
})();
