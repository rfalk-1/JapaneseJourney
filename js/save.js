"use strict";

const Saves=(()=>{
  const version=15;
  const emptyExam=()=>({attempts:0,best:0,history:[],claimed:false});
  const emptyReview=()=>({last:null,days:0,words:{}});
  function fresh(count){
    return {game:"KanaTrip",version,coins:0,lastDay:null,days:0,world:0,review:emptyReview(),n5:emptyExam(),
      worlds:Array.from({length:count},()=>({records:[],floor:0})),owned:[],outfit:"scarf"};
  }
  function readProgress(s,count){
    if(s.version>=12){
      if(!Array.isArray(s.worlds)||!s.worlds.length||s.worlds.length>count)throw Error("章节进度无效");
      return s.worlds;
    }
    // Versions 1–11 used separate season names. Preserve their original unlock and reward history.
    const values=[s.records,s.version>=4?s.summer:[]];
    if(s.version>=8)values.push(s.autumn);
    if(s.version>=10)values.push(s.winter);
    if(s.version>=11)values.push(s.coast);
    const floors=s.version>=7?s.floors:[0,0];
    if(!Array.isArray(floors)||floors.length!==values.length)throw Error("挑战记录无效");
    return values.map((records,i)=>({records,floor:floors[i]}));
  }
  function validate(s,context) {
    const {courses,unlocked,rewards,learned,intervals,towerTotal,goods,outfits,owns}=context;
    const stages=courses[0];
    const valid = v => Number.isSafeInteger(v) && v >= 0 && v <= 1e12;
    const dateOK = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) &&
      Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0,10) === v;
    if (!s || s.game !== "KanaTrip" || !Number.isInteger(s.version) || s.version<1 || s.version>version || !valid(s.coins) || !valid(s.days) ||
        (s.days ? !dateOK(s.lastDay) : s.lastDay !== null))throw Error("存档格式不兼容");
    const saved=readProgress(s,courses.length);
    if(!Array.isArray(saved[0]?.records) || saved[0].records.length>stages.length)throw Error("关卡记录无效");
    const exam=emptyExam(),rules=context.n5;
    if(s.version>=15){
      const log=s.n5;
      if(!log||!valid(log.attempts)||!valid(log.best)||log.best>rules.count*rules.points||
        log.best%rules.points||typeof log.claimed!=="boolean"||!Array.isArray(log.history)||
        log.history.length!==Math.min(log.attempts,rules.historyLimit))throw Error("测试记录无效");
      exam.history=log.history.map(item=>{
        if(!dateOK(item?.date)||!Array.isArray(item.parts)||item.parts.length!==3||
           !item.parts.every(n=>valid(n)&&n<=10))throw Error("测试分数无效");
        return {date:item.date,parts:item.parts.slice()};
      });
      const best=Math.max(0,...exam.history.map(r=>context.examScore(r.parts)));
      if(log.best<best||(log.attempts<=rules.historyLimit&&log.best!==best))throw Error("测试最高分无效");
      if(log.claimed&&(log.best<rules.target||courses.slice(0,rules.last+1).some((course,w)=>
        saved[w]?.records?.length!==course.length)))throw Error("测试跳关记录无效");
      Object.assign(exam,{attempts:log.attempts,best:log.best,claimed:log.claimed});
    }
    // Placement awards stars but never fabricates a time or error count.
    const grant=(w,i)=>exam.claimed&&w<=rules.last?context.placementStars(courses[w][i]):0;
    let coins = s.days * rewards.daily;
    // Preserve the exact number of paid stars, even for old untimed perfect clears.
    // Older versions did not store error counts. Never infer one from a time.
    function migrate(record,r,w,i){
      const count=r.stars.filter(Boolean).length;
      if(s.version<14){
        record.legacyStars=count;
        record.stars=[true,count>=2,count===3];
      }else{
        const prior=r.legacyStars??0, errors=r.bestErrors,placed=grant(w,i);
        if(!valid(prior) || prior>3 ||
            (errors===undefined?!prior&&!placed:(!valid(errors)||errors>=context.lives)) ||
            (r.stars[2]&&!r.stars[1]) ||
            (r.best===null&&!prior&&(!placed||errors!==undefined||r.clears!==1)) ||
            (errors===undefined&&!prior&&r.best!==null) ||
            count!==Math.max(placed,prior,errors===undefined?0:errors===0?3:errors<=2?2:1))
          throw Error("关卡星数无效");
        if(prior)record.legacyStars=prior;
        if(errors!==undefined)record.bestErrors=errors;
      }
      return record;
    }
    const records = saved[0].records.map((r,i) => {
      const level = stages[i];
      if (!r || !Array.isArray(r.stars) || r.stars.length !== 3 ||
          !r.stars.every(v => typeof v === "boolean") || !r.stars[0] ||
          !valid(r.clears) || !r.clears) throw Error("关卡记录无效");
      // Judge each time under the rules in effect when it was recorded.
      const legacyBest = s.version===1 ? r.best : r.legacyBest;
      const previousBest = s.version===1 ? (level.boss ? undefined : r.best) :
        s.version===2 ? r.best ?? undefined : r.previousBest;
      // The mixed-script finale had a 60-second limit in saves v3 and v4.
      const finale = level.boss && level.k===1;
      const migrateFinale = finale && (s.version===3 || s.version===4);
      const bestBeforeExtension = migrateFinale ? r.best ?? undefined :
        s.version>=5 ? r.bestBeforeExtension : undefined;
      const best = s.version>=3 && !migrateFinale ? r.best : null;
      if ((legacyBest !== undefined && !valid(legacyBest)) ||
          (previousBest !== undefined && !valid(previousBest)) ||
          (bestBeforeExtension !== undefined && (!finale || !valid(bestBeforeExtension))) ||
          (migrateFinale && r.best===undefined) ||
          (best !== null && !valid(best)) ||
          (s.version===1 && !valid(r.best)) ||
          (s.version===2 && !valid(r.best) && !(level.boss && r.best===null)) ||
          (best === null && !grant(0,i) && previousBest === undefined && bestBeforeExtension === undefined && !(level.boss && valid(legacyBest))) ||
          (s.version<14 && r.stars[1] !== ((best !== null && best <= level.limit*1000) ||
            bestBeforeExtension <= 60000 ||
            previousBest <= level.previousLimit*1000 || legacyBest <= level.oldLimit*1000)))
        throw Error("关卡记录无效");
      coins += r.stars.filter(Boolean).length * rewards.star + (r.clears-1)*rewards.repeat;
      const record = {stars:r.stars.slice(),best,clears:r.clears};
      if (bestBeforeExtension !== undefined) record.bestBeforeExtension = bestBeforeExtension;
      if (previousBest !== undefined) record.previousBest = previousBest;
      if (legacyBest !== undefined) record.legacyBest = legacyBest;
      return migrate(record,r,0,i);
    });
    const world = s.version>=4 ? s.world : 0;
    const worldCount=saved.length;
    if (!Number.isInteger(world) || world<0 || world>=worldCount) throw Error("章节进度无效");
    const progress=fresh(courses.length);
    progress.worlds[0].records=records;
    function loadWorld(list,w){
      if (!Array.isArray(list) || list.length>courses[w].length ||
          ((world===w || list.length) && !unlocked(progress,w))) throw Error("章节进度无效");
      return list.map((r,i)=>{
        if (!r || !Array.isArray(r.stars) || r.stars.length!==3 || !r.stars[0] ||
            !r.stars.every(v=>typeof v==="boolean") || (!valid(r.best)&&!(grant(w,i)&&r.best===null)) || !valid(r.clears) || !r.clears ||
            (s.version<14 && r.stars[1] !== (r.best<=courses[w][i].limit*1000))) throw Error("关卡记录无效");
        coins += r.stars.filter(Boolean).length * rewards.star + (r.clears-1)*rewards.repeat;
        return migrate({stars:r.stars.slice(),best:r.best,clears:r.clears},r,w,i);
      });
    }
    for(let w=1;w<worldCount;w++){
      progress.worlds[w].records=loadWorld(saved[w]?.records,w);
    }
    for(let w=0;w<worldCount;w++){
      const n=saved[w].floor;
      if(!valid(n) || (n && !unlocked(progress,w)))throw Error("挑战记录无效");
      coins+=towerTotal(n);
      progress.worlds[w].floor=n;
    }
    const review=emptyReview();
    if(s.version>=9){
      const r=s.review, bank=new Set(learned(progress).map(w=>w.word));
      if(!r || !valid(r.days) || (r.days?(!dateOK(r.last)||!bank.size):r.last!==null) ||
        !r.words || typeof r.words!=="object" || Array.isArray(r.words))throw Error("背词记录无效");
      for(const [word,item] of Object.entries(r.words)){
        const graded=s.version>=13 && progress.worlds[2]?.records.length && context.validId(word);
        if((!bank.has(word) && !graded) || !item || !dateOK(item.date) || !valid(item.step) || item.step>=intervals.length)
          throw Error("词汇进度无效");
        review.words[word]={date:item.date,step:item.step};
      }
      review.days=r.days;
      review.last=r.last;
      coins+=review.days*rewards.review;
    }
    const owned = s.version>=6 ? s.owned : [];
    const outfit = s.version>=6 ? s.outfit : "scarf";
    if (!Array.isArray(owned) || owned.length>=goods.length || new Set(owned).size!==owned.length ||
        !outfits.some(g=>g.id===outfit) || !owns({owned},outfit)) throw Error("装扮记录无效");
    for (const id of owned) {
      const item=goods.find(g=>g.id===id);
      if (!item?.price || item.world>=worldCount || !unlocked(progress,item.world??0)) throw Error("购买记录无效");
      coins-=item.price;
    }
    if (coins !== s.coins) throw Error("Coin 与收支记录不符");
    return {...progress,n5:exam,coins,days:s.days,lastDay:s.lastDay,review,world,owned:owned.slice(),outfit};
  }
  return {validate,fresh};
})();
if(typeof module!=="undefined")module.exports=Saves;
