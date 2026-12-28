"use strict";

const Tower = (() => {
  const lives=5, duration=5000;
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
    if(n<=2){
      const section=n===1?stages.slice(0,6):stages.slice(6,11);
      return shuffle(section.flatMap(s=>Kana.questions(s).filter(q=>!q.word))).slice(0,count);
    }
    const all=stages[23].pool;
    const bank=n===3?stages[11].pool:n===4?stages.slice(12,18).flatMap(s=>s.pool):
      n>=9?all.filter(w=>w.kana.length>=4):all;
    const words=shuffle([...new Set(bank)]).slice(0,count);
    const cycle=n===3?["read","spell"]:n===4?["spell","read","listen"]:
      n===5?["spell","listen"]:n===6?["listen","spell","listen"]:
      n===7?["spell","listen","build","spell"]:n<10?["listen","build","spell"]:["build","listen","build","spell"];
    return words.map((w,i)=>Festival.wordQuestion(w,cycle[i%cycle.length],n>=5?6:4,all,shuffle));
  }
  function theme(n){
    if(world===4)return n>10?"变形辨误 · "+(n-5)+" 组":Coast.themes[n-1];
    if(world===3)return n>10?"短语辨误 · "+(n-5)+" 组":Winter.themes[n-1];
    if(world===2)return n>10?"词义辨误 · "+(n-5)+" 组":
      ["数字时间","日历与人称","生活词汇","听音辨义","六选一","动词辨析","综合听辨","词义速选","长词听辨","综合词汇"][n-1];
    if(n>10)return (world?"词汇辨误":"混排辨误")+" · "+(n-5)+" 组";
    const course=world?["浊音与半浊音","拗音","整词拼读","促音与长音","六选一","听音辨词","假名拼装","综合听辨","长词辨析","长词拼装"]:
      ["平假名","片假名","平片混排","双字拼读","双字混排","三字拼读","三字混排","四字拼读","四字混排","五字混排"];
    return course[n-1];
  }
  function emblem(){
    if(world===4)return `<svg class="towerIcon" viewBox="0 0 100 100" aria-hidden="true" stroke="#25495d" stroke-width="3" stroke-linejoin="round">
      <circle cx="50" cy="50" r="45" fill="#88e1f4"/><path d="M16 44L46 38 50 10 56 38 85 44 56 48 50 76 46 48Z" fill="#fff1bf" stroke="none"/>
      <path d="M32 81L42 36H59L68 81Z" fill="#fff9d9"/><path fill="#f26043" d="M37 59L40 45H61L64 59ZM32 82L35 70H66L68 82Z"/>
      <path d="M37 37V21H63V37Z" fill="#ffb437"/><path d="M31 22L50 8 69 22Z" fill="#f75e46"/><path d="M31 36H69M50 22V36"/>
      <path d="M12 74Q24 63 37 76T63 76T89 74Q81 92 50 96Q23 93 12 74" fill="#2887be" stroke="#fff8de" stroke-width="4"/></svg>`;
    if(world===3)return `<svg class="towerIcon" viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke-linecap="round">
      <circle cx="50" cy="50" r="46" fill="#4378c3" stroke="#234e92" stroke-width="3"/>
      <g stroke="#e4ffff" stroke-width="6">${Array.from({length:6},(_,j)=>`<path transform="rotate(${60*j} 50 50)" d="M50 50V12M40 19L50 29 60 19"/>`).join("")}</g>
      <path fill="#ffca5b" stroke="#fff" stroke-width="3" d="M50 32L65 41V59L50 68 35 59V41Z"/></svg>`;
    if(world===2)return `<svg class="towerIcon maple" viewBox="0 0 100 100" stroke="#983726" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path fill="#f65522" d="M50 4L61 39 84 18 73 49 96 43 75 67 85 75 54 73 50 85 46 73 15 75 26 67 4 43 28 49 16 18 40 39Z"/>
      <path fill="#ff902e" stroke="none" d="M50 11V71L38 51 24 30 42 44Z"/>
      <path fill="none" stroke="#ffce5e" d="M50 28V73M28 37L50 68 72 37M22 55L50 69 78 55"/>
      <path d="M50 70Q50 89 42 96" fill="none" stroke-width="5"/></svg>`;
    if(world)return `<svg class="towerIcon kitsune" viewBox="0 0 100 100" stroke="#352950" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path fill="#fff9e5" d="M12 45Q4 27 8 6Q25 9 37 24Q50 20 63 24Q75 9 92 6Q96 26 88 45L94 59Q89 76 65 81L56 91Q50 96 44 91L35 81Q11 76 6 59Z"/>
      <path fill="#ff7360" stroke="none" d="M15 15L32 29L17 39ZM85 15L68 29L83 39Z"/>
      <path fill="#51457e" stroke="none" d="M10 59L16 48Q15 67 42 76L50 90L36 78Q17 72 10 59M90 59L84 48Q85 67 58 76L50 90L64 78Q83 72 90 59"/>
      <path fill="#ed493e" stroke="none" d="M50 24L56 35L50 50L44 35ZM17 46Q28 26 41 44L38 45Q28 36 17 46M83 46Q72 26 59 44L62 45Q72 36 83 46M18 54L32 64L17 60M82 54L68 64L83 60"/>
      <path fill="#342841" d="M21 49Q37 50 41 60Q27 60 21 49ZM79 49Q63 50 59 60Q73 60 79 49ZM45 73Q50 70 55 73L50 77Z"/>
      <path stroke="#ef4b41" d="M42 80Q47 82 50 77Q53 82 58 80"/>
      <circle cx="50" cy="35" r="3" stroke="none" fill="#ffdc68"/>
    </svg>`;
    return `<svg class="towerIcon daruma" viewBox="0 0 100 100" stroke="#672a32" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M9 63Q11 8 49 7Q90 7 92 65Q93 94 50 94Q6 94 9 63Z" fill="#ef4733"/>
      <path d="M12 57Q19 87 51 86Q81 87 89 56Q95 92 50 92Q6 92 12 57" fill="#ba2b2a" stroke="none"/>
      <path d="M20 41Q23 18 47 19Q76 16 81 41Q85 60 50 60Q16 60 20 41" fill="#fff0cb"/>
      <path d="M23 26Q36 28 44 34Q34 22 23 26M77 26Q65 28 56 34Q65 22 77 26" fill="#512938"/>
      <g fill="white"><circle cx="35" cy="40" r="8"/><circle cx="65" cy="40" r="8"/></g>
      <g fill="#512938" stroke="none"><circle cx="36" cy="40" r="4"/><circle cx="64" cy="40" r="4"/></g>
      <path d="M49 47Q42 53 34 51M51 47Q58 53 66 51M46 55H54"/>
      <path d="M24 63L29 74M76 63L71 74M17 66L20 72M83 66L80 72" stroke="#ffda76" stroke-width="4"/>
      <circle cx="50" cy="75" r="12" fill="#ffd55a"/><path d="M50 67L52 72 58 73 54 77 55 82 50 79 45 82 46 77 42 73 48 72Z" stroke="none" fill="#ba4027"/>
      <path d="M25 21Q32 14 40 13" stroke="#ff9980" stroke-width="4"/></svg>`;
  }
  function gate(){
    const best=save.floors[world];
    $("#towerGate").innerHTML=emblem()+`<span>挑战模式${best?`<small>最高 ${best} 层</small>`:""}</span>`;
  }
  function hearts(h){
    return `<span class="hearts" role="img" aria-label="剩余 ${h} 颗心">`+
      Array.from({length:lives},(_,i)=>`<svg viewBox="0 0 24 24" aria-hidden="true" class="${i<h?"full":"spent"}"><path d="M12 21C9 18 1 13 1 7.8C1 1.6 8 .4 12 5.4C16 .4 23 1.6 23 7.8C23 13 15 18 12 21Z"/></svg>`).join("")+"</span>";
  }
  function banner(title){
    return `<div class="towerBanner w${world}">${emblem()}</div>
      <div class="kicker">${names[world]}　·　最高通过 ${save.floors[world]} 层</div>
      <h2 id="heading">${title}</h2>`;
  }
  function intro(){
    refresh();
    show("towerIntro",banner("挑战模式")+hearts(lives)+`
      <p>每层一题，限时 5 秒，答对升层<br>答错或超时扣一颗心，本层换题</p>
      <div class="towerPrizes"><span>首通 ${money(Kana.floorPrize(1))}</span><span>每 5 层翻倍 ${money(Kana.floorPrize(5))}</span></div>
      ${button("climb","从第 1 层开始"+icon("right"),"primary","data-focus")}`);
  }
  function begin(){
    refresh();
    if(world && world<3 && typeof SpeechClips==="undefined")return toast("请等待真人录音加载完成");
    clearRun();
    run={tower:true,region:world,floor:1,hp:lives,gain:0,missed:[],index:0,tier:0};
    show("play",`<div class="towerTitle" id="heading"></div>
      <div class="towerStats"><span id="faults"></span><b id="towerGain"></b><span id="time">${icon("clock")}<b id="elapsed"></b></span></div>
      <div class="timeBar" role="meter" aria-label="本题剩余秒数" aria-valuemin="0" aria-valuemax="5"><div></div></div>
      <div id="question"></div>`,"towerPlay challenge advancedPlay");
    next();
    run.timer=setInterval(clock,40);
  }
  function next(){
    const tier=Math.ceil(run.floor/5);
    if(run.tier!==tier){
      run.items=world===4?Coast.challenge(tier,shuffle):world===3?Winter.challenge(tier,shuffle):world===2?(tier>10?spotError(tier,false,true):Kyoto.challenge(tier,shuffle)):
        world?advanced(tier):basic(tier);
      run.index=0;
      run.tier=tier;
    }
    $("#heading").innerHTML=`<strong>第 ${run.floor} 层</strong> ${theme(tier)}`;
    progress();
    const q=run.items[run.index];
    if(q.pairs){
      stopVoice();
      const area=$("#question");
      area.className="spotError"+(world===4?" verbPairs":"");
      area.innerHTML=`<p id="hint" role="status">找出唯一${world===4?"ます系列变形":world>=2?"词义":"读音"}错误的一组</p>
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
    $("#time").classList.toggle("late",left<=1500);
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
    if(!q.build)$(".options").children[q.answer].classList.add("rightAnswer");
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
      if(run.region!==world || run.floor>save.floors[world]+1){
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
  return {gate,intro,begin,clock,resolve,basic,advanced};
})();

