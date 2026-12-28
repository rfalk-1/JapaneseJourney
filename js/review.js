"use strict";

const Review=(()=>{
  const duration=5000;
  const done=()=>save.review.last && save.review.last>=day();
  function entry(){
    const open=!!Kana.worldRecords(save,2).length;
    const status=!open?"通关 3-1 解锁":done()?"今日已完成":money(rewards.review);
    return button("reviewIntro",icon("book")+"背单词"+`<span>${status}</span>`+icon(open?"right":"lock"),
      "reviewEntry",open?"":"disabled");
  }
  function intro(){
    refresh();
    const n=Math.min(20,Kana.learned(save).length);
    if(!n)return daily();
    show("reviewIntro",`<h2 id="heading">背单词</h2>
      <div class="reviewGoal"><b>${n}</b> 个已学词　·　每题 5 秒</div>
      <p>答错或超时会停下来显示答案。<br>错词稍后重练，全部答对即可完成。</p>
      <div class="sum">${done()?"今日已领取奖励":"每日首次完成 "+money(rewards.review)+" Coin"}</div>
      ${button("reviewStart",(done()?"再练一轮":"开始背单词")+icon("right"),"primary","data-focus")}`);
  }
  function makeQuestion(word,mode){
    if(word.word===word.kana && (mode==="read"||mode==="build"))mode="meaning";
    if(mode==="build" && word.kana.length<=4){
      const puzzle=Festival.wordQuestion(word,"build",4,[],Kana.shuffle);
      return {...puzzle,mode,prompt:word.word};
    }
    const peers=Kana.learned(save).filter(w=>w.group || w.g!==undefined);
    return Kyoto.ask(word,mode==="build"?"read":mode,4,peers,Kana.shuffle);
  }
  function start(){
    refresh();
    const deck=Kana.reviewDeck(save);
    if(!deck.length)return daily();
    Voice.prepare(deck.map(w=>w.clip),()=>beginReview(deck));
  }
  function beginReview(deck){
    clearRun();
    const modes=Kana.shuffle(["meaning","read","listen","translate","build"]);
    const items=deck.map((word,i)=>makeQuestion(word,modes[i%modes.length]));
    run={review:true,deck,items,index:0,errors:0,missed:new Set(),waiting:false};
    show("play",`<div class="kicker" id="heading">背单词</div>
      <div class="stats">
        <div><div class="counts"><strong id="counter"></strong><span id="faults"></span></div>
          <div class="bar"><div></div></div></div>
        <div><span id="time">${icon("clock")}<span id="elapsed"></span></span>
          <div class="timeBar" role="meter" aria-label="本题剩余秒数" aria-valuemin="0" aria-valuemax="5"><div></div></div></div>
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
    $("#time").classList.toggle("late",left<=1500);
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
    if(!run || !Kana.learned(save).includes(w))return reset();
    run.errors++;
    run.missed.add(w.word);
    Kana.missReview(save,w.word);
    persist();
    // Keep the completed prefix intact. A retry never increases the goal.
    run.items.splice(run.index,1);
    run.items.splice(run.index+3,0,makeQuestion(w,q.mode));
    run.waiting=true;
    progress();
    const area=$("#question");
    area.className="reviewFeedback";
    area.innerHTML=`<p role="status" class="incorrect">${timeout?"超时":"答错了 · 你的答案是 "+picked}　·　已记为错词</p>
      <div class="wordPaper"><small>正确答案</small><strong lang="ja">${w.word}</strong>
        <div class="pronunciation"><b lang="ja">${w.kana}</b><span>${pitchMark(w.pitch)}</span>
        ${button("listen",icon("speaker"),"listen",`data-clip="${w.clip}" aria-label="播放${w.word}"`)}</div>
        <div class="wordMeaning">${w.roman}　·　${w.meaning}</div>
        <div class="wordExample"><b lang="ja">${w.example}</b><br>${w.translation}</div></div>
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
    const bank=new Set(Kana.learned(save));
    if(!run || run.deck.some(w=>!bank.has(w)))return reset();
    const {deck,errors,missed}=run;
    const gain=Kana.completeReview(save,deck,missed);
    clearRun();
    persist();
    const corrections=deck.filter(w=>missed.has(w.word)).map(w=>w.word+" · "+w.kana+" · "+w.meaning);
    show("reviewEnd",`<h2 id="heading">背单词完成</h2>
      <p>已答对 ${deck.length} 个词　·　错误 ${errors} 次</p>
      ${corrections.length?`<b>明天优先复习</b><p class="missed">${corrections.join("<br>")}</p>`:""}
      <div class="sum">${gain?money(gain)+" Coin":"今日奖励已领取"}</div>
      <div class="actions">${button("reviewStart","再练一轮","secondary")}${button("close","回到地图","primary","data-focus")}</div>`);
  }
  return {entry,done,intro,start,progress,clock,resolve,next};
})();
