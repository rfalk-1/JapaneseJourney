"use strict";

const Review=(()=>{
  const duration=Kana.fixedQuestionSeconds*1000;
  const levels=["",...JLPT.levels];
  let level="",preview=[];
  const done=()=>save.review.last && save.review.last>=day();
  function entry(){
    const open=!!Kana.worldRecords(save,2).length;
    const status=!open?`通关 ${levelCode(0,2)} 解锁`:done()?"今日已完成":money(rewards.review);
    return button("reviewIntro",icon("book")+"背单词"+`<span>${status}</span>`+icon(open?"right":"lock"),
      "reviewEntry",open?"":"disabled");
  }
  function select(i){
    if(!Number.isInteger(i) || i<0 || i>=levels.length)return;
    level=levels[i];
    preview=[];
    intro();
  }
  function intro(){
    refresh();
    if(!Kana.worldRecords(save,2).length)return daily();
    const total=level?JLPT.size(level):Kana.learned(save).length;
    const n=Math.min(20,total);
    const seen=level?Object.keys(save.review.words).filter(k=>k.startsWith(level+":")&&save.review.words[k].step).length:0;
    show("reviewIntro",`<h2 id="heading">背单词</h2>
      <div class="bankTabs">${levels.map((l,i)=>button("deck",l||"章节",l===level?"active":"",`data-id="${i}" aria-pressed="${l===level}"`)).join("")}</div>
      <div class="reviewGoal"><b>${n}</b> 词 · 每题 ${Kana.fixedQuestionSeconds} 秒
        <small>${level?`${level} 已答对 ${seen} / ${total}`:`章节已学 ${total} 词`}</small></div>
      <p>错题和超时会显示答案，稍后重练。</p>
      <div class="sum">${done()?"今日已领取奖励":"每日首轮 "+money(rewards.review)+" Coin · 词库共享"}</div>
      <div class="actions">${button("deckStudy","先学习","secondary",'data-id="0"')}
      ${button("reviewStart","开始背词"+icon("right"),"primary","data-focus")}</div>
      ${level?'<small class="credit"><a href="./audio/sources.html" target="_blank" rel="noopener">egg rolls · JLPT 一万词</a></small>':""}`);
  }
  async function withDeck(proceed){
    refresh();
    if(!Kana.worldRecords(save,2).length)return daily();
    if(level && !JLPT.pool(level).length){
      const anchor=panel.querySelector(".closeBtn"),requested=level;
      panel.setAttribute("aria-busy","true");
      const controls=panel.querySelectorAll(".actions button");
      controls.forEach(b=>b.disabled=true);
      try{
        await Voice.load("jlpt/"+requested+"/words");
        if(!JLPT.pool(requested).length)throw Error();
      }catch{
        if(anchor.isConnected)toast("词库加载失败，请重试");
        return;
      }finally{
        if(anchor.isConnected){
          panel.removeAttribute("aria-busy");
          controls.forEach(b=>b.disabled=false);
        }
      }
      if(!anchor.isConnected)return;
    }
    const bank=Kana.reviewPool(save,level);
    if(!preview.length || !preview.every(w=>bank.includes(w)))preview=Kana.reviewDeck(save,day(),level);
    if(!preview.length)return daily();
    proceed(preview);
  }
  function paper(w,feedback=false){
    const speak=(clip,label,lazy=false)=>button("listen",icon("speaker"),"listen",`data-clip="${clip}" aria-label="${label}" ${lazy?"data-lazy":""}`);
    const variants=w.recorded && w.recorded!==w.accent;
    const mark=w.level?w.recorded||w.accent:pitchMark(w.pitch);
    const tag=w.relation==="関"?"关联词":w.relation==="対"?"反义词":"";
    return `<div class="wordPaper">${feedback?"<small>正确答案</small>":""}<strong lang="ja">${w.word}</strong>
      <div class="pronunciation"><b lang="ja">${w.kana}</b>${mark?"<span>"+mark+"</span>":""}
      ${speak(w.clip,"播放单词")}</div>
      ${variants?`<small>录音 ${mark} · 也读 ${w.accent.replace(mark,"")}</small>`:""}
      <div class="wordMeaning">${w.roman?w.roman+" · ":""}${w.meaning}</div>
      <div class="wordExample">${tag?"<small>"+tag+"</small> ":""}<b lang="ja">${w.example}</b>
      ${w.sentence?speak(w.sentence,"播放"+(tag||"例句"),true):""}<br>${w.translation}</div></div>`;
  }
  function study(i=0){
    withDeck(deck=>{
      if(!deck[i])return;
      show("deckStudy",`<h2 id="heading">${level||"章节"} · ${i+1} / ${deck.length}</h2>
        ${paper(deck[i])}
        <div class="actions">${button("deckStudy","上一个","secondary",`data-id="${i-1}" ${i?"":"disabled"}`)}
        ${i===deck.length-1?button("reviewStart","开始背词","primary"):button("deckStudy","下一个"+icon("right"),"primary",`data-id="${i+1}"`)}</div>
        <small class="credit">${button("reviewIntro","返回词库")} · 自由学习无奖励</small>`,"wordStudy");
    });
  }
  function makeQuestion(word,mode){
    if(word.level)return JLPT.ask(word,mode,Kana.shuffle);
    if(word.word===word.kana && (mode==="read"||mode==="build"))mode="meaning";
    if(mode==="build" && word.kana.length<=4){
      const puzzle=Festival.wordQuestion(word,"build",4,[],Kana.shuffle);
      return {...puzzle,mode,prompt:word.word};
    }
    const peers=Kana.learned(save).filter(w=>w.group || w.g!==undefined);
    return Kyoto.ask(word,mode==="build"?"read":mode,4,peers,Kana.shuffle);
  }
  function start(){
    withDeck(deck=>{
      const modes=Kana.shuffle(["meaning","read","listen","translate","build"]);
      const items=deck.map((word,i)=>makeQuestion(word,modes[i%modes.length]));
      Voice.prepare(items.map(q=>q.sound),()=>beginReview(deck,items));
    });
  }
  function beginReview(deck,items){
    clearRun();
    preview=[];
    run={review:true,deck,items,index:0,errors:0,missed:new Set(),waiting:false};
    show("play",`<div class="kicker" id="heading">${level||"章节"} · 背单词</div>
      <div class="stats">
        <div><div class="counts"><strong id="counter"></strong><span id="faults"></span></div>
          <div class="bar"><div></div></div></div>
        <div><span id="time">${icon("clock")}<span id="elapsed"></span></span>
          <div class="timeBar" role="meter" aria-label="本题剩余秒数" aria-valuemin="0" aria-valuemax="${Kana.fixedQuestionSeconds}"><div></div></div></div>
      </div><div id="question"></div>`,"advancedPlay reviewPlay");
    question();
    run.timer=setInterval(clock,40);
  }
  function progress(){
    $("#counter").textContent=run.index+" / "+run.deck.length;
    $(".bar div").style.width=(100*run.index/run.deck.length)+"%";
    $("#faults").textContent="错误 "+run.errors;
  }
  function meter(left){
    $("#elapsed").textContent=seconds(left);
    $("#time").classList.toggle("late",left<=duration*.3);
    $(".timeBar").setAttribute("aria-valuenow",Math.ceil(left/100)/10);
    $(".timeBar div").style.transform="scaleX("+left/duration+")";
  }
  function clock(){
    if(!run?.review || run.busy)return;
    const left=duration-(performance.now()-run.start);
    if(left<=0)return resolve(false,"");
    meter(left);
  }
  function resolve(correct,picked){
    if(!run?.review || run.busy)return;
    const left=duration-(performance.now()-run.start);
    const timeout=left<=0;
    meter(Math.max(0,left));
    run.busy=true;
    stopVoice();
    const q=run.items[run.index], w=q.word;
    if(correct && !timeout){
      if(q.build)$(".slots").classList.add("correct");
      else $(".options").children[q.answer].classList.add("rightAnswer");
      run.index++;
      progress();
      if(run.index===run.items.length)return finish();
      run.advance=setTimeout(question,230);
      return;
    }
    refresh();
    if(!run || !Kana.reviewPool(save,level).includes(w))return reset();
    run.errors++;
    run.missed.add(Kana.reviewKey(w));
    Kana.missReview(save,Kana.reviewKey(w));
    persist();
    // Keep the completed prefix intact. A retry never increases the goal.
    run.items.splice(run.index,1);
    run.items.splice(run.index+3,0,makeQuestion(w,q.mode));
    run.waiting=true;
    progress();
    const area=$("#question");
    area.className="reviewFeedback";
    area.innerHTML=`<p role="status" class="incorrect">${timeout?"超时":"答错了 · 你的答案是 "+picked}　·　已记为错词</p>
      ${paper(w,true)}
      ${button("reviewNext","继续"+icon("right"),"primary")}`;
    panel.scrollTop=0;
    if(!$(".exitBox"))$('[data-act="reviewNext"]').focus({preventScroll:true});
  }
  function next(){
    if(!run?.review || !run.waiting)return;
    run.waiting=false;
    question();
  }
  function reset(){
    closePanel();
    toast("存档已更改，请重新开始背单词");
  }
  function finish(){
    refresh();
    const bank=new Set(Kana.reviewPool(save,level));
    if(!run || run.deck.some(w=>!bank.has(w)))return reset();
    const {deck,errors,missed}=run;
    const gain=Kana.completeReview(save,deck,missed);
    clearRun();
    persist();
    const corrections=deck.filter(w=>missed.has(Kana.reviewKey(w))).map(w=>w.word+" · "+w.kana+" · "+w.meaning);
    show("reviewEnd",`<h2 id="heading">背单词完成</h2>
      <p>已答对 ${deck.length} 个词　·　错误 ${errors} 次</p>
      ${corrections.length?`<b>明天优先复习</b><p class="missed">${corrections.join("<br>")}</p>`:""}
      <div class="sum">${gain?money(gain)+" Coin":"今日奖励已领取"}</div>
      <div class="actions">${button("reviewIntro","选择词库","secondary")}${button("reviewStart","再练一轮","primary","data-focus")}</div>`);
  }
  return {entry,done,intro,select,study,start,progress,clock,resolve,next};
})();
