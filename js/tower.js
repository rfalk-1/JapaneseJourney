"use strict";

const Tower = (() => {
  const lives=5, duration=Kana.fixedQuestionSeconds*1000;
  const {shuffle}=Kana;
  const count=5+lives-1; // Five floors plus up to four replacement questions.
  // Each question contains one incorrect reading. Grow the comparison set
  // instead of reducing the time limit or shrinking text on higher floors.
  function spotError(tier,words,vocab=false){
    const size=tier-5;
    const pool=vocab?Kyoto.all:words?Festival.stages[23].pool:Kana.rows.flat();
    const voices={ch:"sh",sh:"ch",j:"sh",k:"g",g:"k",s:"z",z:"s",t:"d",d:"t",h:"b",b:"p",p:"b",m:"n",n:"m",r:"n"};
    function changeReading(roman){
      const short=roman.replace(/([kstp])\1/,"$1");
      if(short!==roman)return short;
      const long=roman.normalize("NFD").replace("\u0304","").normalize("NFC");
      if(long!==roman)return long;
      const options=[...roman.matchAll(/(?:ch|sh|[jkgsztdhbpmnr])(?=y?[aiueo])/g)];
      if(options.length){
        const m=shuffle(options)[0];
        return roman.slice(0,m.index)+voices[m[0]]+roman.slice(m.index+m[0].length);
      }
      return roman.replace(/[aiueo]/,v=>v==="a"?"o":"a");
    }
    return Array.from({length:count},()=>{
      const answer=Math.floor(Math.random()*size);
      const pairs=[];
      let deck=[];
      for(let j=0;j<size;j++){
        if(!deck.length)deck=shuffle(pool);
        const card=deck.pop();
        let text,roman,reading;
        if(vocab){
          text=card.kana;
          roman=card.meaning;
          reading=j===answer?shuffle(pool.filter(v=>v.meaning!==roman))[0].meaning:roman;
        }else if(words){
          text=card.kana;
          roman=card.roman;
          reading=j===answer?changeReading(roman):roman;
        }else{
          const other=pool[(pool.indexOf(card)+1+Math.floor(Math.random()*(pool.length-1)))%pool.length];
          const k=Math.random()<.5?0:1;
          const pair=[card,other];
          text=card[k]+other[1-k];
          roman=card[2]+" "+other[2];
          if(j===answer){
            const index=Math.random()<.5?0:1;
            pair[index]=Kana.alternatives(pair[index],index?1-k:k)[0];
          }
          reading=pair[0][2]+" "+pair[1][2];
        }
        pairs.push({text,roman,reading});
      }
      const bad=pairs[answer];
      return {pairs,answer,correction:bad.text+" · "+bad.roman};
    });
  }
  function basic(n){
    if(n>10)return spotError(n,false);
    const length=n<=3?1:Math.floor(n/2);
    const size=n>=5?6:4;
    const deck=shuffle(Kana.rows.flat());
    return Array.from({length:count},(_,i)=>{
      const cards=deck.splice(0,length);
      const reverse=i%2===1;
      const script=Math.floor((i+1)/2)%2;
      const scripts=n<=2?[n-1]:length===1?[script]:
        shuffle(cards.map((_,j)=>n%2===0 && n<10?script:j%2));
      const roman=list=>list.map(c=>c[2]).join(" ");
      const kana=list=>list.map((c,j)=>c[scripts[j]]).join("");
      const render=reverse?kana:roman;
      const options=[render(cards)];
      const positions=shuffle(cards.map((_,j)=>j));
      if(length>1){
        const copy=cards.slice(),[a,b]=positions;
        [copy[a],copy[b]]=[copy[b],copy[a]];
        options.push(render(copy));
      }
      const others=cards.map((c,j)=>Kana.alternatives(c,scripts[j]).filter(x=>!cards.includes(x)));
      while(options.length<size){
        const j=positions[(options.length-1)%length],copy=cards.slice();
        copy[j]=others[j].shift();
        options.push(render(copy));
      }
      const choices=shuffle(options);
      return {prompt:reverse?roman(cards):kana(cards),reverse,options:choices,answer:choices.indexOf(options[0]),
        target:reverse?"假名":"罗马音",correction:kana(cards)+" · "+roman(cards)};
    });
  }
  function advanced(n){
    if(n>10)return spotError(n,true);
    const stages=Festival.stages;
    const all=stages[23].pool;
    const words=shuffle(all).slice(0,count);
    if(n<=2){
      const units=shuffle(stages.filter(s=>s.units.length).flatMap(s=>Kana.questions(s).filter(q=>!q.word)));
      return words.map((w,i)=>i%2===1?units[i]:Festival.wordQuestion(w,n===1?"read":"spell",4,all,shuffle));
    }
    const cycle=n===3?["read","spell"]:n===4?["spell","read","listen"]:
      n===5?["spell","listen"]:n===6?["listen","spell","listen"]:
      n===7?["spell","listen","build","spell"]:n<10?["listen","build","spell"]:["build","listen","build","spell"];
    return words.map((w,i)=>Festival.wordQuestion(w,cycle[i%cycle.length],n>=5?6:4,all,shuffle));
  }
  function theme(n){
    const config=Worlds[world];
    return n>10?config.errorTitle+" · "+(n-5)+" 组":config.course().themes[n-1];
  }
  const emblem=()=>Worlds[world].course().emblem;
  function generate(tier){
    const config=Worlds[world];
    if(config.tower==="basic")return basic(tier);
    if(config.tower==="advanced")return advanced(tier);
    if(config.tower==="vocab" && tier>10)return spotError(tier,false,true);
    return config.course().challenge(tier,shuffle);
  }
  // Chapter challenges use the whole syllabus, including lessons not yet cleared.
  const pitchPool=()=>JLPT.pitchPool(Worlds[world].id);
  function pitchQuestion(){
    if(!run.remainingPitch?.length){
      run.remainingPitch=shuffle(run.pitchPool);
      if(run.remainingPitch.at(-1).clip===run.lastPitch)run.remainingPitch.unshift(run.remainingPitch.pop());
    }
    const w=run.remainingPitch.pop();
    run.lastPitch=w.clip;
    return {pitchQuiz:true,word:w,answer:w.pitch,correction:w.word+" · "+w.kana+" "+w.pitch+" 型"};
  }
  function showPitch(q){
    stopVoice();
    const w=q.word,area=$("#question");
    const helped=run.tier===1;
    // A following particle disambiguates flat versus final-accent nouns.
    const cue=w.noun?"后接「が」读"+(w.pitch?"低":"高"):"本题不含尾高型";
    area.className="pitchQuiz";
    area.innerHTML=`<div class="pitchWord"><strong lang="ja">${w.word}</strong>
      ${button("listen",icon("speaker"),"listen",`data-clip="${w.clip}" aria-label="重听单词"`)}</div>
      ${helped?pitchGraph(w,w.noun):`<div class="pitchCue"><b lang="ja">${w.kana}</b> · ${cue}</div>`}
      <p id="hint" role="status">${helped?"第几拍后由高转低？无降点填 0":"听单词，填入音调数字"}</p>
      <div class="pitchFill"><label>音调 <input aria-label="音调数字" inputmode="none" maxlength="1" autocomplete="off" placeholder="＿"> 型</label>
      ${button("pitchSubmit","确认","primary","disabled")}</div>
      <div class="pitchPad">${Array.from({length:10},(_,n)=>button("pitchKey",n,"",`data-id="${n}"`)).join("")}</div>`;
    const input=area.querySelector("input");
    input.oninput=()=>{
      input.value=input.value.normalize("NFKC").replace(/[^0-9]/g,"");
      $('[data-act="pitchSubmit"]').disabled=!input.value;
    };
    panel.scrollTop=0;
    run.busy=false;
    run.start=performance.now();
    clock();
    listen(area.querySelector(".listen"));
  }
  function key(n){
    const input=$(".pitchFill input");
    if(!input || !run?.tower || run.busy)return;
    input.value=n;
    input.oninput();
  }
  function submit(){
    const input=$(".pitchFill input");
    if(!input?.value || !run?.tower || run.busy)return;
    const q=run.items[run.index];
    resolve(Number(input.value)===q.answer);
  }
  function gate(){
    const best=save.worlds[world].floor;
    $("#towerGate").innerHTML=emblem()+`<span>挑战模式${best?`<small>最高 ${best} 层</small>`:""}</span>`;
  }
  function hearts(h){
    return `<span class="hearts" role="img" aria-label="剩余 ${h} 颗心">`+
      Array.from({length:lives},(_,i)=>`<svg viewBox="0 0 24 24" aria-hidden="true" class="${i<h?"full":"spent"}"><path d="M12 21C9 18 1 13 1 7.8C1 1.6 8 .4 12 5.4C16 .4 23 1.6 23 7.8C23 13 15 18 12 21Z"/></svg>`).join("")+"</span>";
  }
  function banner(title){
    return `<div class="towerBanner w${world}">${emblem()}</div>
      <div class="kicker">${names[world]}　·　最高通过 ${save.worlds[world].floor} 层</div>
      <h2 id="heading">${title}</h2>`;
  }
  function intro(){
    refresh();
    show("towerIntro",banner("挑战模式")+hearts(lives)+`
      <p>每层一题，限时 ${Kana.fixedQuestionSeconds} 秒，答对升层<br>答错或超时扣一颗心，本层换题</p>
      ${pitchPool().length>=2?'<small class="pitchNote">整章出题 · 第 4 层起每 5 层一道音调填空</small>':""}
      <div class="towerPrizes"><span>首通 ${money(Kana.floorPrize(1))}</span><span>每 5 层翻倍 ${money(Kana.floorPrize(5))}</span></div>
      ${button("climb","从第 1 层开始"+icon("right"),"primary","data-focus")}`);
  }
  function begin(){
    refresh();
    const pool=pitchPool();
    Voice.prepare([...(Worlds[world].sounds?.()||[]),...pool.map(w=>w.clip)],()=>beginReady(pool));
  }
  function beginReady(pool){
    clearRun();
    run={tower:true,region:world,floor:1,hp:lives,gain:0,missed:[],index:0,tier:0,pitchPool:pool};
    show("play",`<div class="towerTitle" id="heading"></div>
      <div class="towerStats"><span id="faults"></span><b id="towerGain"></b><span id="time">${icon("clock")}<b id="elapsed"></b></span></div>
      <div class="timeBar" role="meter" aria-label="本题剩余秒数" aria-valuemin="0" aria-valuemax="${Kana.fixedQuestionSeconds}"><div></div></div>
      <div id="question"></div>`,"towerPlay challenge advancedPlay");
    next();
    run.timer=setInterval(clock,40);
  }
  function next(){
    const tier=Math.ceil(run.floor/5);
    if(run.tier!==tier){
      run.items=generate(tier);
      run.index=0;
      run.tier=tier;
    }
    if(run.pitchPool.length>=2 && run.floor%5===4)run.items[run.index]=pitchQuestion();
    const q=run.items[run.index];
    $("#heading").innerHTML=`<strong>第 ${run.floor} 层</strong> ${q.pitchQuiz?"音调填空":theme(tier)}`;
    progress();
    if(q.pitchQuiz)return showPitch(q);
    if(q.pairs){
      stopVoice();
      const area=$("#question");
      area.className="spotError "+(Worlds[world].pairClass||"");
      area.innerHTML=`<p id="hint" role="status">找出唯一${Worlds[world].errorKind}错误的一组</p>
        <div class="options">${q.pairs.map((p,j)=>button("answer",
          `<small>${j+1}</small><span lang="ja">${p.text}</span><b>${p.reading}</b>`,"",`data-id="${j}"`)).join("")}</div>`;
      panel.scrollTop=0;
      run.busy=false;
      run.start=performance.now();
      clock();
      return;
    }
    question();
    if(q.grammar)return;
    // Long mixed-script choices must fit even in the narrowest two-column view.
    for(const selector of [".prompt",".options button"]){
      const group=[...panel.querySelectorAll(selector)];
      const ratio=Math.min(1,...group.map(el=>el.scrollWidth>el.clientWidth?(el.clientWidth-4)/el.scrollWidth:1));
      if(ratio<1){
        const size=Math.floor(parseFloat(getComputedStyle(group[0]).fontSize)*ratio);
        group.forEach(el=>el.style.fontSize=size+"px");
      }
    }
  }
  function progress(){
    $("#towerGain").innerHTML=money(run.gain);
    $("#faults").innerHTML=hearts(run.hp);
  }
  function clock(){
    if(!run?.tower || run.busy)return;
    const left=Math.max(0,duration-(performance.now()-run.start));
    const meter=$(".timeBar");
    $("#elapsed").textContent=seconds(left);
    $("#time").classList.toggle("late",left<=duration*.3);
    meter.setAttribute("aria-valuenow",Math.ceil(left/100)/10);
    meter.firstElementChild.style.transform="scaleX("+left/duration+")";
    if(!left) resolve(false,true);
  }
  function resolve(correct,timeout=false){
    if(!run?.tower || run.busy)return;
    const now=performance.now();
    const q=run.items[run.index];
    timeout=timeout || now-run.start>=duration;
    if(timeout)correct=false;
    run.busy=true;
    stopVoice();
    const hint=$("#hint");
    if(timeout){
      $("#elapsed").textContent="0.0 s";
      $("#time").classList.add("late");
      $(".timeBar").setAttribute("aria-valuenow",0);
      $(".timeBar div").style.transform="scaleX(0)";
    }
    if(q.pitchQuiz){
      const input=$(".pitchFill input");
      input.disabled=true;
      input.value=q.answer;
      input.classList.add(correct?"passed":"incorrect");
    }else if(!q.build)$(".options").children[q.answer].classList.add("rightAnswer");
    else if(correct)$(".slots").classList.add("correct");
    if(q.pairs){
      const grid=$(".options"),bad=grid.children[q.answer];
      bad.querySelector("b").textContent=q.pairs[q.answer].roman;
      grid.scrollTop=bad.offsetTop-(grid.clientHeight-bad.offsetHeight)/2;
    }
    for(const b of panel.querySelectorAll("#question button"))b.disabled=true;
    if(correct){
      refresh();
      if(!run)return;
      if(run.region!==world || run.floor>save.worlds[world].floor+1){
        closePanel();return toast("存档已更改，请重新挑战");
      }
      const gain=Kana.climb(save,world,run.floor);
      if(gain){
        run.gain+=gain;
        persist();
      }
      hint.className="passed";
      hint.textContent="第 "+run.floor+" 层通过"+(gain?"　+"+gain+" Coin":"");
      run.floor++;
    }else{
      run.hp--;
      run.missed.push(q.correction);
      hint.className="incorrect";
      hint.textContent=(timeout?"超时":"答错")+" −1 ♥　"+q.correction;
    }
    progress();
    run.index++;
    run.advance=setTimeout(run.hp?next:end,correct?480:1250);
  }
  function end(){
    const {floor,gain,missed}=run;
    clearRun();
    show("towerEnd",banner("本次通过 "+(floor-1)+" 层")+
      `<div class="sum">${money(gain)} Coin</div>
      <div class="reviewList"><b>再记一遍</b><p>${[...new Set(missed)].join("<br>")}</p></div>
      <div class="actions">${button("close","回到地图","secondary")}${button("climb","从第 1 层重来","primary","data-focus")}</div>`);
  }
  return {gate,intro,begin,clock,resolve,basic,advanced,key,submit,hearts};
})();
