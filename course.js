"use strict";

const Kana = (() => {
  const festival = typeof Festival !== "undefined" ? Festival : require("./festival.js");
  const kyoto = typeof Kyoto !== "undefined" ? Kyoto : require("./kyoto.js");
  const winter = typeof Winter !== "undefined" ? Winter : require("./winter.js");
  const coast=typeof Coast!=="undefined"?Coast:require("./coast.js");
  const unlockStars = 36;
  const rows = [
    ["あいうえお", "アイウエオ", "a i u e o"],
    ["かきくけこ", "カキクケコ", "ka ki ku ke ko"],
    ["さしすせそ", "サシスセソ", "sa shi su se so"],
    ["たちつてと", "タチツテト", "ta chi tsu te to"],
    ["なにぬねの", "ナニヌネノ", "na ni nu ne no"],
    ["はひふへほ", "ハヒフヘホ", "ha hi fu he ho"],
    ["まみむめも", "マミムメモ", "ma mi mu me mo"],
    ["やゆよ", "ヤユヨ", "ya yu yo"],
    ["らりるれろ", "ラリルレロ", "ra ri ru re ro"],
    ["わをん", "ワヲン", "wa wo n"]
  ].map(([h,k,r]) => r.split(" ").map((romaji,i) => [h[i], k[i], romaji]));
  const scripts = ["平假名", "片假名"];
  const stages = scripts.flatMap((script, k) =>
    [0,1,2,3,4,null,5,6,7,8,9,null].map((row,i) => {
      const review = row === null;
      const pool = rows.slice(0,review ? (i < 6 ? 5 : 10) : row+1).flat();
      const cards = review ? pool : rows[row];
      if (i === 11) {
        return {script:k ? "平片混合" : script, k, title:k ? "终场挑战" : "中场挑战",
          boss:true, review, pool, cards, count:23, limit:k ? 80 : 60, previousLimit:55, oldLimit:60};
      }
      const title = review ? "中途复习" :
        cards[0][k] + " 行" + (row === 9 ? " + " + cards[2][k] : "");
      const count = review ? 15 : cards.length * 2;
      return {script, k, title, row, review, pool, cards, count,
        limit:review ? 37 : Math.round(count * 3.2),
        previousLimit:review ? 40 : count * 3.5, oldLimit:review ? 45 : count * 4};
    })
  );
  function shuffle(list) {
    const out = [...list];
    for (let i=out.length-1; i>0; i--) {
      const j = Math.floor(Math.random()*(i+1));
      [out[j],out[i]] = [out[i],out[j]];
    }
    return out;
  }
  const similar = [
    ["あお","いり","うつ","えん","きさ","こに","けはほ","ぬめ","ねれわ","るろ","たな","ちさ","しも","まほ","らち","くへ"],
    ["アマ","イナ","ウワフ","エユ","オホ","カクケ","キサ","コユ","シツンソ","スヌ","セヒ","タク","チテ","トレ","ニミ","ハヘ","メノ","リル","ロコ","ヲラ"]
  ];
  function alternatives(card,k) {
    const group = similar[k].find(g => g.includes(card[k])) || "";
    const row = rows.find(r => r.includes(card));
    const others = shuffle(rows.flat().filter(c => c !== card));
    const score = c => group.includes(c[k]) ? 3 :
      c[2].at(-1) === card[2].at(-1) ? 2 : row.includes(c) ? 1 : 0;
    return others.sort((a,b)=>score(b)-score(a));
  }
  function challenge(stage) {
    // Split 46 sounds into two sets. Rotating each set gives the other script
    // full coverage without repeating a sound within a single question.
    const deck = shuffle(stage.pool), n = stage.count;
    const offset = () => 1 + Math.floor(Math.random()*(n-1));
    const a = offset(), b = offset();
    return Array.from({length:n},(_,i) => {
      const parts = [[deck[i],0],[deck[n+i],0]];
      if (stage.k) parts.push([deck[(i+a)%n],1],[deck[n+(i+b)%n],1]);
      const cells = shuffle(parts);
      const cards = cells.map(([c])=>c);
      const glyphs = list => list.map((c,j)=>c[cells[j][1]]).join("");
      const sounds = list => list.map(c=>c[2]).join(" ");
      const reverse = i%2 === 1;
      const render = reverse ? glyphs : sounds;
      const distractors = cells.map(([c,k])=>alternatives(c,k).filter(o=>!cards.includes(o)));
      const order = shuffle(cards.map((_,j)=>j));
      const swapped = cards.slice();
      const [x,y] = order;
      [swapped[x],swapped[y]] = [swapped[y],swapped[x]];
      const wrong = Array.from({length:4},(_,j)=>{
        const copy = cards.slice(), pos = order[j%order.length];
        copy[pos] = distractors[pos].shift();
        return render(copy);
      });
      const correct = render(cards);
      const options = shuffle([correct,render(swapped),...wrong]);
      return {prompt:reverse ? sounds(cards) : glyphs(cards), options, answer:options.indexOf(correct),
        target:reverse ? "假名" : "罗马音", correction:glyphs(cards)+" · "+sounds(cards), reverse};
    });
  }
  function questions(stage) {
    if (stage.verb) return coast.questions(stage,shuffle);
    if (stage.grammar) return winter.questions(stage,shuffle);
    if (stage.vocab) return kyoto.questions(stage,shuffle);
    if (stage.advanced) return festival.questions(stage,shuffle);
    if (stage.boss) return challenge(stage);
    const {k, cards, pool, review} = stage;
    // Regular stages cover both directions for every kana. Reviews sample every row.
    const sample = review ? rows.slice(0,5).flatMap(row => shuffle(row).slice(0,3)) : cards;
    const pairs = review ? shuffle(sample).map((c,i) => [c,i%2]) :
      shuffle(cards.flatMap(c => [[c,0],[c,1]]));
    return pairs.map(([c,dir]) => {
      const from = dir ? 2 : k, to = dir ? k : 2;
      let others = shuffle(cards.filter(o => o !== c));
      if (others.length < 3) others.push(...shuffle(pool.filter(o => !cards.includes(o))));
      const choices = shuffle([c,...others.slice(0,3)]);
      return {card:c, prompt:c[from], options:choices.map(o => o[to]), answer:choices.indexOf(c),
        target:dir ? stage.script : "罗马音"};
    });
  }
  const rewards = {star:30, repeat:5, daily:20, review:50};
  // Permanent IDs and prices also determine the balance of exported saves.
  const outfits = [
    ["scarf","旅行红巾",0,"#ffebce"],["sailor","海风水手",300,"#ddf1fc"],
    ["sakura","花见和服",400,"#ffe2e9"],["straw","麦田旅人",450,"#edf3cf"],
    ["festival","花火浴衣",550,"#e6e5ff"],["shrine","神社巫女",600,"#ffe1d4"]
  ].map(([id,name,price,tint])=>({id,name,price,tint}));
  const souvenirs = [
    ["blossom","樱花",200,0,"桜","さくら","sakura","桜が咲いた。","樱花开了。"],
    ["torii","鸟居",250,0,"鳥居","とりい","torii","赤い鳥居をくぐる。","穿过红色的鸟居。"],
    ["charm","御守",250,0,"お守り","おまもり","omamori","お守りを買った。","买了一个御守。"],
    ["fuji","富士山",300,0,"富士山","ふじさん","Fujisan","富士山が見える。","能看见富士山。"],
    ["fish","金鱼",200,1,"金魚","きんぎょ","kingyo","金魚が泳いでいる。","金鱼在游泳。"],
    ["drum","太鼓",250,1,"太鼓","たいこ","taiko","太鼓の音が聞こえる。","能听见太鼓的声音。"],
    ["robe","浴衣",250,1,"浴衣","ゆかた","yukata","浴衣を着て出かける。","穿着浴衣出门。"],
    ["fireworks","烟花",300,1,"花火","はなび","hanabi","夜空に花火が上がる。","烟花升上夜空。"],
    ["leaf","秋叶",200,2,"秋","あき","aki","京都の秋は美しい。","京都的秋天很美。"],
    ["fan","折扇",250,2,"扇子","せんす","sensu","扇子を広げる。","展开折扇。"],
    ["hills","山景",250,2,"山","やま","yama","山が赤く染まる。","群山染上红色。"],
    ["temple","古寺",300,2,"寺","てら","tera","古い寺を訪ねる。","探访古寺。"],
    ["snow","雪花",200,3,"雪","ゆき","yuki","庭に雪があります。","院子里有雪。"],
    ["starry","星星",250,3,"星","ほし","hoshi","空に星があります。","天空中有星星。"],
    ["moon","月亮",250,3,"月","つき","tsuki","あれは月です。","远处那是月亮。"],
    ["clock","时钟",300,3,"時計","とけい","tokei","時計はどこにありますか。","钟在哪里？"],
    ["train","电车",300,4,"電車","でんしゃ","densha","明日、電車に乗ります。","明天坐电车。"],
    ["waves","海浪",200,4,"海","うみ","umi","昨日、海で泳ぎました。","昨天在海里游了泳。"],
    ["ticket","车票",250,4,"切符","きっぷ","kippu","もう切符を買いましたか。","已经买车票了吗？"],
    ["camera","相机",250,4,"カメラ","カメラ","kamera","今日はカメラを使いません。","今天不用相机。"]
  ].map(([id,name,price,world,word,kana,roman,example,translation])=>
    ({id,name,price,world,word,kana,roman,example,translation}));
  const goods = [...outfits,...souvenirs];
  const courses=[stages,festival.stages,kyoto.stages,winter.stages,coast.stages];
  const emptyReview=()=>({last:null,days:0,words:{}});
  const fresh = () => ({game:"KanaTrip", version:11, coins:0, lastDay:null, days:0, records:[],summer:[],autumn:[],winter:[],coast:[],world:0,review:emptyReview(),
    owned:[],outfit:"scarf",floors:courses.map(()=>0)});
  // Version 1 used a different challenge format. Only later times are comparable.
  const fastest = r => {
    const times = [r.best,r.previousBest,r.bestBeforeExtension].filter(t=>t!=null);
    return times.length ? Math.min(...times) : null;
  };
  const worldRecords = (save,w) => [save.records,save.summer,save.autumn,save.winter,save.coast][w];
  const starsIn = (save,w) => worldRecords(save,w).reduce((n,r) => n + r.stars.filter(Boolean).length, 0);
  const total = save => courses.reduce((sum,_,w)=>sum+starsIn(save,w),0);
  const unlocked = (save,w) => w===0 || (Number.isInteger(w) && w>0 && w<courses.length && starsIn(save,w-1)>=unlockStars);
  // Cleared floors form a continuous prefix, so a best score doubles as the reward ledger.
  const towerTotal = n => 5*n + 5*Math.floor(n/5);
  const floorPrize = n => towerTotal(n)-towerTotal(n-1);
  function climb(save,w,n){
    if(!unlocked(save,w) || n!==save.floors[w]+1) return 0;
    save.floors[w]=n;
    const gain=floorPrize(n);
    save.coins+=gain;
    return gain;
  }
  const owns = (save,id) => id==="scarf" || save.owned.includes(id);
  function buy(save,id) {
    const item=goods.find(g=>g.id===id);
    if (!item || owns(save,id) || save.coins<item.price || !unlocked(save,item.world??0)) return false;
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
    const words=kyoto.stages.slice(0,save.autumn.length).filter(s=>!s.boss).flatMap(s=>s.pool);
    return [...new Set([...words,...coast.learned(save.coast.length)])];
  }
  const dueIn=(r,today)=>intervals[r.step]-(Date.parse(today)-Date.parse(r.date))/86400000;
  function reviewDeck(save,today=day()){
    const pool=learned(save);
    const rank=w=>{
      const r=save.review.words[w.word];
      if(!r)return 2;
      if(!r.step)return 0;
      return dueIn(r,today)<=0?1:3;
    };
    // Randomize ties. Prefer the latest lessons when drawing fresh words.
    const order=new Map(pool.map((w,i)=>[w,Math.floor(i/7)]));
    const deck=shuffle(pool).sort((a,b)=>{
      const d=rank(a)-rank(b);
      if(d)return d;
      if(rank(a)===2)return order.get(b)-order.get(a);
      return dueIn(save.review.words[a.word],today)-dueIn(save.review.words[b.word],today);
    });
    return shuffle(deck.slice(0,20));
  }
  function missReview(save,word,today=day()){
    save.review.words[word]={date:today,step:0};
  }
  function completeReview(save,deck,missed,today=day()){
    const bank=new Set(learned(save));
    if(!deck.length || deck.some(w=>!bank.has(w)))return 0;
    const review=save.review;
    for(const {word} of deck){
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
    const record = records[index] ??= {stars:[false,false,false], best:ms, clears:0};
    const achieved = [true, ms <= stage.limit * 1000, errors === 0];
    const earned = achieved.map((a,i) => a && !record.stars[i]);
    const repeat = record.clears ? rewards.repeat : 0;
    const gain = earned.filter(Boolean).length * rewards.star + repeat;
    record.stars = record.stars.map((a,i) => a || achieved[i]);
    record.best = Math.min(record.best ?? ms,ms);
    record.clears++;
    save.coins += gain;
    return {achieved, earned, repeat, gain};
  }
  function validate(s) {
    const valid = v => Number.isSafeInteger(v) && v >= 0 && v <= 1e12;
    const dateOK = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) &&
      Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0,10) === v;
    if (!s || s.game !== "KanaTrip" || ![1,2,3,4,5,6,7,8,9,10,11].includes(s.version) || !valid(s.coins) || !valid(s.days) ||
        (s.days ? !dateOK(s.lastDay) : s.lastDay !== null) ||
        !Array.isArray(s.records) || s.records.length > stages.length) throw Error("存档格式不兼容");
    let coins = s.days * rewards.daily;
    const records = s.records.map((r,i) => {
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
          (best === null && previousBest === undefined && bestBeforeExtension === undefined && !(level.boss && valid(legacyBest))) ||
          r.stars[1] !== ((best !== null && best <= level.limit*1000) ||
            bestBeforeExtension <= 60000 ||
            previousBest <= level.previousLimit*1000 || legacyBest <= level.oldLimit*1000))
        throw Error("关卡记录无效");
      coins += r.stars.filter(Boolean).length * rewards.star + (r.clears-1)*rewards.repeat;
      const record = {stars:r.stars.slice(),best,clears:r.clears};
      if (bestBeforeExtension !== undefined) record.bestBeforeExtension = bestBeforeExtension;
      if (previousBest !== undefined) record.previousBest = previousBest;
      if (legacyBest !== undefined) record.legacyBest = legacyBest;
      return record;
    });
    const world = s.version>=4 ? s.world : 0;
    const worldCount=s.version>=11?5:s.version>=10?4:s.version>=8?3:2;
    if (!Number.isInteger(world) || world<0 || world>=worldCount) throw Error("世界进度无效");
    const progress={records};
    function loadWorld(list,w){
      if (!Array.isArray(list) || list.length>courses[w].length ||
          ((world===w || list.length) && !unlocked(progress,w))) throw Error("世界进度无效");
      return list.map((r,i)=>{
        if (!r || !Array.isArray(r.stars) || r.stars.length!==3 || !r.stars[0] ||
            !r.stars.every(v=>typeof v==="boolean") || !valid(r.best) || !valid(r.clears) || !r.clears ||
            r.stars[1] !== (r.best<=courses[w][i].limit*1000)) throw Error("关卡记录无效");
        coins += r.stars.filter(Boolean).length * rewards.star + (r.clears-1)*rewards.repeat;
        return {stars:r.stars.slice(),best:r.best,clears:r.clears};
      });
    }
    progress.summer=loadWorld(s.version>=4?s.summer:[],1);
    progress.autumn=loadWorld(s.version>=8?s.autumn:[],2);
    progress.winter=loadWorld(s.version>=10?s.winter:[],3);
    progress.coast=loadWorld(s.version>=11?s.coast:[],4);
    const review=emptyReview();
    if(s.version>=9){
      const r=s.review, bank=new Set(learned(progress).map(w=>w.word));
      if(!r || !valid(r.days) || (r.days?(!dateOK(r.last)||!bank.size):r.last!==null) ||
        !r.words || typeof r.words!=="object" || Array.isArray(r.words))throw Error("背词记录无效");
      for(const [word,item] of Object.entries(r.words)){
        if(!bank.has(word) || !item || !dateOK(item.date) || !valid(item.step) || item.step>=intervals.length)
          throw Error("词汇进度无效");
        review.words[word]={date:item.date,step:item.step};
      }
      review.days=r.days;
      review.last=r.last;
      coins+=review.days*rewards.review;
    }
    const floors=s.version>=7 ? s.floors : [0,0];
    if (!Array.isArray(floors) || floors.length!==worldCount) throw Error("挑战记录无效");
    const savedFloors=courses.map((_,w)=>{
      const n=w>=worldCount?0:floors[w];
      if(!valid(n) || (n && !unlocked(progress,w)))throw Error("挑战记录无效");
      coins+=towerTotal(n);
      return n;
    });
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
    return {...fresh(),coins,days:s.days,lastDay:s.lastDay,...progress,review,world,owned:owned.slice(),outfit,floors:savedFloors};
  }
  return {rows, stages, scripts, questions, rewards, fresh, total, day, checkin, finish, validate, fastest,
    unlocked,unlockStars,worldRecords,starsIn,outfits,souvenirs,goods,owns,buy,equip,
    climb,floorPrize,alternatives,shuffle,courses,learned,reviewDeck,missReview,completeReview};
})();
if (typeof module !== "undefined") module.exports = Kana;

