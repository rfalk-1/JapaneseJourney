"use strict";

const Kana=(()=>{
  const worlds=typeof Worlds!=="undefined"?Worlds:require("./worlds.js");
  const saves=typeof Saves!=="undefined"?Saves:require("./save.js");
  const jlpt=typeof JLPT!=="undefined"?JLPT:require("./jlpt.js");
  const modules=worlds.map(w=>w.course());
  const courses=modules.map(m=>m.stages);
  const {rows,scripts,stages,shuffle,alternatives}=modules[0];
  const questionSets=new Map();
  modules.forEach(m=>m.stages.forEach(s=>questionSets.set(s,m.questions)));
  const questions=stage=>questionSets.get(stage)(stage,shuffle);
  const fresh=()=>saves.fresh(courses.length);
  const rewards = {star:30, repeat:5, daily:20, review:50};
  const lives=5;
  // The preview and the clock both use this table, in seconds per question.
  const fixedQuestionSeconds=6; // Challenge mode and word review.
  const timeLimits={
    kana:["假名辨认",6,6],
    word:["单词读音、释义",6,6],
    listen:["听力辨认",7,6],
    build:["假名拼装",9,7],
    verb:["动词分类、变形",7,6],
    sentence:["句子翻译、语法填空",9,7]
  };
  function questionType(q){
    if(q.sound)return "listen";
    if(q.build)return "build";
    if(q.mode==="counter")return "word";
    if(q.verb && q.mode!=="scene")return "verb";
    if(q.grammar)return "sentence";
    return q.word?"word":"kana";
  }
  const timeLimit=(stage,q)=>timeLimits[questionType(q)][stage.boss?2:1];
  // Permanent IDs and prices also determine the balance of exported saves.
  const outfits = [
    ["scarf","旅行红巾",0,"#ffebce"],["sailor","海风水手",300,"#ddf1fc"],
    ["sakura","花见和服",400,"#ffe2e9"],["straw","麦田旅人",450,"#edf3cf"],
    ["festival","花火浴衣",550,"#e6e5ff"],["shrine","神社巫女",600,"#ffe1d4"]
  ].map(([id,name,price,tint])=>({id,name,price,tint}));
  const souvenirs=modules.flatMap((m,world)=>(m.souvenirs||[]).map(
    ([id,name,price,word,kana,roman,example,translation],i)=>({id,name,price,world,word,kana,roman,example,translation,
      stars:Math.ceil(courses[world].length*3*(i+1)/m.souvenirs.length)})));
  const goods=[...outfits,...souvenirs];
  // Version 1 used a different challenge format. Only later times are comparable.
  const fastest = r => {
    const times = [r.best,r.previousBest,r.bestBeforeExtension].filter(t=>t!=null);
    return times.length ? Math.min(...times) : null;
  };
  const worldRecords=(save,w)=>save.worlds[w].records;
  const starsIn = (save,w) => worldRecords(save,w).reduce((n,r) => n + r.stars.filter(Boolean).length, 0);
  const total = save => courses.reduce((sum,_,w)=>sum+starsIn(save,w),0);
  const unlocked = (save,w) => w===0 || (Number.isInteger(w) && w>0 && w<courses.length && starsIn(save,w-1)>=worlds[w].stars);
  // Cleared floors form a continuous prefix, so a best score doubles as the reward ledger.
  const towerTotal = n => 5*n + 5*Math.floor(n/5);
  const floorPrize = n => towerTotal(n)-towerTotal(n-1);
  function climb(save,w,n){
    if(!unlocked(save,w) || n!==save.worlds[w].floor+1) return 0;
    save.worlds[w].floor=n;
    const gain=floorPrize(n);
    save.coins+=gain;
    return gain;
  }
  const owns = (save,id) => id==="scarf" || save.owned.includes(id);
  const available=(save,item)=>owns(save,item.id) || !item.word ||
    (unlocked(save,item.world) && starsIn(save,item.world)>=item.stars);
  function buy(save,id) {
    const item=goods.find(g=>g.id===id);
    if (!item || owns(save,id) || save.coins<item.price || !available(save,item)) return false;
    save.coins-=item.price;
    save.owned.push(id);
    if (!item.word) save.outfit=id;
    return true;
  }
  function equip(save,id) {
    if (!outfits.some(g=>g.id===id) || !owns(save,id)) return false;
    save.outfit=id;
    return true;
  }
  function day(date = new Date()) {
    return [date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-");
  }
  function checkin(save, today = day()) {
    if (save.lastDay && save.lastDay >= today) return 0;
    save.lastDay = today;
    save.days++;
    save.coins += rewards.daily;
    return rewards.daily;
  }
  // Step zero keeps a missed word in the priority queue until a later day's success.
  const intervals=[1,1,3,7,14,30];
  function learned(save){
    const words=modules.flatMap((m,w)=>m.learned?.(worldRecords(save,w).length)||[]);
    return [...new Set(words)];
  }
  const dueIn=(r,today)=>intervals[r.step]-(Date.parse(today)-Date.parse(r.date))/86400000;
  const reviewKey=w=>w.id??w.word;
  const reviewPool=(save,level)=>level?(worldRecords(save,2).length?jlpt.pool(level):[]):learned(save);
  function reviewDeck(save,today=day(),level=""){
    const pool=reviewPool(save,level);
    const rank=w=>{
      const r=save.review.words[reviewKey(w)];
      if(!r)return 2;
      if(!r.step)return 0;
      return dueIn(r,today)<=0?1:3;
    };
    // Randomize ties. Prefer the latest lessons when drawing fresh words.
    const order=new Map(pool.map((w,i)=>[w,Math.floor(i/7)]));
    const deck=shuffle(pool).sort((a,b)=>{
      const d=rank(a)-rank(b);
      if(d)return d;
      if(rank(a)===2)return level?a.index-b.index:order.get(b)-order.get(a);
      return dueIn(save.review.words[reviewKey(a)],today)-dueIn(save.review.words[reviewKey(b)],today);
    });
    return shuffle(deck.slice(0,20));
  }
  function missReview(save,word,today=day()){
    save.review.words[word]={date:today,step:0};
  }
  function completeReview(save,deck,missed,today=day()){
    const bank=new Set(reviewPool(save,deck[0]?.level));
    if(!deck.length || deck.some(w=>!bank.has(w)))return 0;
    const review=save.review;
    for(const w of deck){
      const word=reviewKey(w);
      if(missed.has(word)){missReview(save,word,today);continue;}
      const r=review.words[word];
      if(!r || dueIn(r,today)<=0)
        review.words[word]={date:today,step:Math.min((r?.step||0)+1,intervals.length-1)};
    }
    if(review.last && review.last>=today)return 0;
    review.last=today;
    review.days++;
    save.coins+=rewards.review;
    return rewards.review;
  }
  function finish(save,index,ms,errors,w=0) {
    const records = worldRecords(save,w);
    const stage = courses[w]?.[index];
    if (!unlocked(save,w) || !stage || index > records.length) throw Error("关卡尚未解锁");
    if(!Number.isInteger(errors) || errors<0 || errors>=lives)throw Error("关卡未完成");
    const record = records[index] ??= {stars:[false,false,false], best:ms, clears:0};
    const achieved = [true, errors<=2, errors===0];
    const earned = achieved.map((a,i) => a && !record.stars[i]);
    const repeat = record.clears ? rewards.repeat : 0;
    const gain = earned.filter(Boolean).length * rewards.star + repeat;
    record.stars = record.stars.map((a,i) => a || achieved[i]);
    record.best = Math.min(record.best ?? ms,ms);
    record.bestErrors=Math.min(record.bestErrors??errors,errors);
    record.clears++;
    save.coins += gain;
    return {achieved, earned, repeat, gain};
  }
  // N5 covers the initial course only, even after further chapters are added.
  const n5={last:12,target:162,minutes:20,count:30,points:6,historyLimit:100};
  const examScore=parts=>parts.reduce((sum,n)=>sum+n,0)*n5.points;
  function examBands(parts){
    const language=(parts[0]+parts[1])*n5.points,listening=parts[2]*n5.points;
    return {language,listening,passed:language>=38&&listening>=19&&language+listening>=80};
  }
  function gradeExam(save,items,picks){
    if(items.length!==n5.count||picks.length!==items.length)throw Error("试卷不完整");
    const parts=[0,0,0];
    items.forEach((q,i)=>{if(picks[i]===q.answer)parts[Math.floor(i/10)]++});
    const result={date:day(),parts};
    const log=save.n5;
    log.attempts++;
    log.history.push(result);
    if(log.history.length>n5.historyLimit)log.history.shift();
    log.best=Math.max(log.best,examScore(parts));
    return result;
  }
  function placementStars(stage){return stage.boss?1:3}
  function placement(save,apply=false){
    let stars=0,levels=0;
    const eligible=save.n5.best>=n5.target&&!save.n5.claimed;
    if(apply&&!eligible)return null;
    for(let w=0;w<=n5.last;w++){
      const list=worldRecords(save,w);
      courses[w].forEach((stage,i)=>{
        const target=placementStars(stage);
        const record=list[i]??{stars:[false,false,false],best:null,clears:1};
        if(!list[i])levels++;
        for(let j=0;j<target;j++){
          if(!record.stars[j])stars++;
          if(apply)record.stars[j]=true;
        }
        if(apply)list[i]=record;
      });
    }
    const gain=stars*rewards.star;
    if(apply){
      save.n5.claimed=true;
      save.coins+=gain;
    }
    return {eligible,levels,stars,gain};
  }
  function validate(s){
    return saves.validate(s,{courses,unlocked,rewards,learned,intervals,towerTotal,goods,outfits,owns,validId:jlpt.validId,lives,n5,examScore,placementStars});
  }
  return {n5,examScore,examBands,gradeExam,placement,rows, stages, scripts, questions, rewards, fresh, total, day, checkin, finish, validate, fastest,
    unlocked,worldRecords,starsIn,outfits,souvenirs,goods,owns,available,buy,equip,reviewKey,reviewPool,lives,fixedQuestionSeconds,timeLimits,timeLimit,
    climb,floorPrize,alternatives,shuffle,courses,learned,reviewDeck,missReview,completeReview};
})();
if (typeof module !== "undefined") module.exports = Kana;
