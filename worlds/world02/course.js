"use strict";

const Festival = (() => {
  const toKatakana = text => text.replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+96));
  const vocab=typeof Vocabulary!=="undefined"?Vocabulary:require("../../data/vocabulary.js");
  const {lexicon}=vocab;
  const groups = [
    ["がぎぐげご","ga gi gu ge go"],["ざじずぜぞ","za ji zu ze zo"],
    ["だぢづでど","da ji zu de do"],["ばびぶべぼ","ba bi bu be bo"],
    ["ぱぴぷぺぽ","pa pi pu pe po"],
    ...["き ky","ぎ gy","し sh","じ j","ち ch","に ny","ひ hy","び by","ぴ py","み my","り ry"].map(str=>{
      const [head,r]=str.split(" ");
      return [["ゃ","ゅ","ょ"].map(y=>head+y),[r+"a",r+"u",r+"o"].join(" ")];
    }),
    [["ファ","フィ","フェ","フォ"],"fa fi fe fo"],
    [["ティ","ディ","チェ","ジェ"],"ti di che je"]
  ].map(([letters,romans])=>Array.from(letters,(kana,i)=>({kana,roman:romans.split(" ")[i]})));
  const sounds = ids=>ids.flatMap(id=>groups[id]);
  const pages = ["浊音与半浊音","拗音","促音与长音","外来音与听辨"];
  const stages=[];
  function lesson(title,tip,ids,words,focus,mode="mix",count=10,limit=43){
    const i=stages.length, pool=words.split(" ").map(key=>lexicon.get(key));
    if(pool.some(w=>!w))throw Error("缺少例词 "+title);
    stages.push({script:pages[Math.floor(i/6)],title,tip,units:sounds(ids),pool,
      focus,mode,count,limit,advanced:true,boss:mode==="boss",review:mode==="boss"});
  }
  lesson("が 行","か 行加上浊点 ゛，辅音从 k 变成 g。",[0],"学生 右 道具 元気 午後","がぎぐげご");
  lesson("ざ 行","さ 行加浊点。じ 读 ji，ず 读 zu。",[1],"座席 火事 水 全部 家族","ざじずぜぞ");
  lesson("だ 行","た 行加浊点。ぢ 和 づ 分别与 じ 和 ず 同音。",[2],"大好き 鼻血 続く 電車 窓","だぢづでど");
  lesson("ば 行","は 行加浊点，辅音变成 b。",[3],"言葉 花火 豚 食べる 僕","ばびぶべぼ");
  lesson("清浊辨析","听清辅音，留意浊点。じ／ぢ、ず／づ 的写法要随词记。",[],"虹 鼻血 水 気付く 縮まる 近づく 風 花火","じぢずづぜび","contrast",12,48);
  lesson("ぱ 行","は 行右上加小圆圈 ゜，读 p 音。",[4],"先輩 鉛筆 切符 一遍 散歩","ぱぴぷぺぽ");
  lesson("きゃ 与 ぎゃ","小写 ゃ・ゅ・ょ 和前面的假名合成一拍。きゃ 与 きや 不同。",[5,6],"脚本 九 今日 牛肉 金魚","ゃゅょ","mix",12,53);
  lesson("しゃ 与 じゃ","し 和 じ 接小写假名，读作 sha、ja 等。",[7,8],"写真 歌手 図書館 忍者 授業 彼女","ゃゅょ","mix",12,53);
  lesson("ちゃ 行","ち 加小写假名，读作 cha、chu、cho。",[9],"紅茶 宇宙 蝶 夢中 貯金","ゃゅょ");
  lesson("にゃ 与 ひゃ","对照清音、浊音和半浊音。びょ 与 ぴょ 都只占一拍。",[10,11,12,13],"入学 百 病院 発表 牛乳 病気","ゃゅょ","mix",16,71);
  lesson("みゃ 与 りゃ","注意 りゅ 是一拍，りゆ 是两拍。",[14,15],"妙 竜 旅行 料理 全力 理由","ゃゅょゆ","mix",12,53);
  const half=()=>[...new Set(stages.slice(0,11).flatMap(s=>s.pool))];
  lesson("中场挑战","清浊辨音 · 拗音拼读 · 假名拼装",[],"花火","","boss",24,88);
  stages[11].pool=half();
  lesson("促音 · か 行","小写 っ 占一拍。停一拍再发 k，罗马音写作 kk。",[],"学校 結果 日記 楽器 結婚","っ","word",10,48);
  lesson("促音 · さ・た 行","小写 っ 使下一个辅音加长。听听 きって 和 ざっし。",[],"切手 絶対 雑誌 一緒 一冊 一瞬","っ","word",12,55);
  lesson("促音 · ぱ 行","っ 后接 p 时双唇合拢一拍。片假名中促音写成 ッ。",[],"失敗 出発 一歩 切符 一匹 ロボット","っッ","word",12,56);
  lesson("长音 · あ・い・う","长音多一拍，罗马音常用横线标记。ゆき 是雪，ゆうき 是勇气。",[],"お母さん お兄さん 小さい 雪 勇気 理由",/かあ|にい|ちい|ゆう/g,"word",12,58);
  lesson("长音 · え・お","えい、おう 常读作长音，也要记住 ええ、おお 的写法。",[],"先生 お姉さん 時計 高校 お父さん 大きい 太陽",/せい|ねえ|けい|こう|とう|おお|よう/g,"word",14,66);
  lesson("片假名长音","ー 把前一个元音延长一拍。ッ 是停顿，两者要分清。",[],"ラーメン ギター ゲーム ケーキ ロボット","ーッ","word",10,46);
  lesson("外来音 · ファ 行","フ 后接小写元音合成一拍。ファ 和 フア 的拍数不同。",[16],"ファン フィート カフェ フォーク","ァィェォ","mix",10,45);
  lesson("外来音 · ティ 与 チェ","小写 ィ、ェ 改变前面的音。ティ 读 ti，チ 读 chi。",[17],"パーティー コメディ チェス プロジェクト","ィェ","mix",10,47);
  lesson("听音辨词","听完整词，再选对应写法。点击喇叭可以重听。",[],"雪 勇気 学校 病院 竜 理由 金魚 写真 切手 一緒 失敗 ギター ケーキ チェス 旅行 花火","","listen",16,58);
  lesson("假名拼装","按罗马音依次选字，小写假名也占一格。",[],"学校 結婚 勇気 旅行 牛乳 雑誌 発表 お母さん ロボット パーティー 音楽 神社","","build",12,66);
  lesson("一拍之差","对比 ゆき 和 ゆうき、りゅう 和 りゆう。差一拍，意思也会变。",[],"雪 勇気 竜 理由 入学 一瞬 切手 花火 今日 高校 出発 フィート 一匹 楽器 病院 学校",/っ|[きしにびり][ゃゅょ]|ゆう|フィー|こう/g,"contrast",16,63);
  const finalPool=[...new Set(stages.filter(s=>!s.boss).flatMap(s=>s.pool))];
  lesson("花火大会","真人听辨 · 六选一 · 限时拼装",[],"花火","","boss",30,103);
  stages[23].pool=finalPool;

  // Replace one sound at a time. Never contrast homophones like じ/ぢ by ear.
  const change = {};
  for(const family of ["かが","きぎ","くぐ","けげ","こご","さざ","しじ","すず","せぜ","そぞ",
      "ただ","ちぢ","つづ","てで","とど","はばぱ","ひびぴ","ふぶぷ","へべぺ","ほぼぽ",
      "やゃ","ゆゅ","よょ","あぁ","いぃ","えぇ","おぉ"]){
    for(const c of family)change[c]=[...family].filter(v=>v!==c);
  }
  function variants(kana) {
    const kata = /[ァ-ヶ]/.test(kana);
    const parts = Array.from(kana,c=>kata && /[ァ-ヶ]/.test(c)?String.fromCharCode(c.charCodeAt(0)-96):c);
    const other = [];
    function alter(i,replacement){
      const x = parts.slice();x[i]=replacement;
      const output = kata?toKatakana(x.join("")):x.join("");
      if(output && output!==kana && !other.includes(output))other.push(output);
    }
    parts.forEach((c,i)=>{
      const next=parts[i+1];
      if(c==="っ" || c==="ー") {
        alter(i,"");alter(i,c==="っ"?"つ":"っ");
      } else if(i>0 && (c==="う"||c==="い"||c===parts[i-1]&&"あえお".includes(c))) alter(i,"");
      if(next && "ゃゅょ".includes(next)) alter(i+1,change[next][0]);
    });
    const pairs = {ゆ:"ゆう",り:"に",に:"み",な:"ま",ま:"な",ぬ:"ね",ね:"ぬ",め:"ぬ",む:"ぬ",る:"ろ",ろ:"る",ら:"な",わ:"ま",み:"に",も:"の",よ:"の",ん:"む"};
    parts.forEach((c,i)=>{
      if("ぁぃぇぉ".includes(c)&&!kata)return;
      for(const v of change[c]||[]) {
        if("ぁぃぇぉ".includes(v)) continue;
        alter(i,v);
      }
      if(pairs[c] && !(c==="ゆ" && parts[i+1]==="う"))alter(i,pairs[c]);
      if(i>0 && "かきくけこさしすせそたちつてとぱぴぷぺぽ".includes(c) && parts[i-1]!=="っ" && parts[i-1]!=="ん")alter(i,"っ"+c);
    });
    if(kana==="びょういん") other.unshift("びよういん");
    if(kana==="ゆうき") other.unshift("ゆき");
    if(kana==="りゅう") other.unshift("りゆう");
    if(kana==="りゆう") other.unshift("りゅう");
    if(kana==="きって") other.unshift("きて");
    if(kana==="きょう") other.unshift("きよう");
    return [...new Set(other)];
  }
  function cycle(items,count,shuffle) {
    const list=[];
    while(list.length<count)list.push(...shuffle(items));
    return list.slice(0,count);
  }
  function unitQuestion(u,s,reverse,shuffle){
    const isKatakana = /[ァ-ヶ]/.test(u.kana) || Math.random()<.5;
    const glyph = v=>isKatakana?toKatakana(v.kana):v.kana;
    const pool = shuffle(s.units.filter(v=>v.roman!==u.roman));
    if (pool.length===2) pool.push(groups[7].find(v=>v.roman.at(-1)===u.roman.at(-1)));
    // Include the unvoiced/basic neighbour, even in the first lesson.
    const neighbour = {"が":"ka","ぎ":"ki","ぐ":"ku","げ":"ke","ご":"ko","ざ":"sa","じ":"shi","ず":"su","ぜ":"se","ぞ":"so",
      "だ":"ta","ぢ":"chi","づ":"tsu","で":"te","ど":"to","ば":"ha","び":"hi","ぶ":"fu","べ":"he","ぼ":"ho","ぱ":"ha","ぴ":"hi","ぷ":"fu","ぺ":"he","ぽ":"ho"};
    if(neighbour[u.kana])pool.unshift({kana:change[u.kana][0],roman:neighbour[u.kana]});
    const choice=v=>reverse?glyph(v):v.roman;
    const correct=choice(u);
    const options=shuffle([correct,...[...new Set(pool.map(choice))].slice(0,3)]);
    return {prompt:reverse?u.roman:glyph(u),options,answer:options.indexOf(correct),
      target:reverse?"假名":"罗马音",correction:glyph(u)+" · "+u.roman,reverse};
  }
  function wordQuestion(w,mode,size,bank,shuffle){
    const correction=w.kana+" · "+w.roman;
    if(mode==="build"){
      const chars=[...w.kana], more=variants(w.kana).flatMap(v=>[...v]).filter(c=>!chars.includes(c));
      const filler=/[ァ-ヶ]/.test(w.kana)?"ッーシツン":"っういんしき";
      const extras=[...new Set([...more,...filler])].filter(c=>!chars.includes(c)).slice(0,Math.min(2,8-chars.length));
      return {build:true,prompt:w.roman,word:w,correct:w.kana,tiles:shuffle([...chars,...extras]),correction};
    }
    const listen=mode==="listen", reverse=mode!=="read";
    const key=reverse?"kana":"roman";
    const correct=w[key];
    const distance=v=>Math.abs(v.kana.length-w.kana.length)+
      (/[ァ-ヶ]/.test(v.kana)===/[ァ-ヶ]/.test(w.kana)?0:10);
    const similar=shuffle(bank.filter(v=>v!==w && v.roman!==w.roman)).sort((a,b)=>distance(a)-distance(b));
    const decoys = reverse?variants(w.kana):[];
    const wrong=[...new Set([...decoys,...similar.map(v=>v[key])])].filter(x=>x!==correct);
    const options=shuffle([correct,...wrong.slice(0,size-1)]);
    return {prompt:reverse?w.roman:w.kana,word:w,options,answer:options.indexOf(correct),
      sound:listen?w.word:null,target:reverse?"假名":"罗马音",correction,reverse};
  }
  function questions(s,shuffle){
    const list=[];
    if(s.units.length) {
      shuffle(s.units).forEach((u,i)=>list.push(unitQuestion(u,s,i%2===0,shuffle)));
    }
    const n=s.count-list.length;
    const types={mix:["listen","spell","read"],contrast:["listen","spell","read","build"],
      word:["listen","build","spell","read"],listen:["listen"],build:["build"],boss:["listen","spell","build"]};
    let samples=cycle(s.pool,n,shuffle);
    if(s.boss) {
      const span=s===stages[11]?11:20;
      const core=stages.slice(0,span).filter(x=>!x.boss).map(x=>shuffle(x.pool)[0]);
      samples=shuffle([...new Set([...core,...samples,...shuffle(s.pool)])].slice(0,n));
    }
    const modes=types[s.mode];
    const bank=s.pool.length>=4?s.pool:[...s.pool,...stages[0].pool];
    samples.forEach((w,i)=>list.push(wordQuestion(w,modes[i%modes.length],s.boss?6:4,bank,shuffle)));
    return shuffle(list);
  }
  return {stages,pages,questions,groups,toKatakana,wordQuestion};
})();

Festival.emblem=`<svg class="towerIcon kitsune" viewBox="0 0 100 100" stroke="#352950" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path fill="#fff9e5" d="M12 45Q4 27 8 6Q25 9 37 24Q50 20 63 24Q75 9 92 6Q96 26 88 45L94 59Q89 76 65 81L56 91Q50 96 44 91L35 81Q11 76 6 59Z"/>
      <path fill="#ff7360" stroke="none" d="M15 15L32 29L17 39ZM85 15L68 29L83 39Z"/>
      <path fill="#51457e" stroke="none" d="M10 59L16 48Q15 67 42 76L50 90L36 78Q17 72 10 59M90 59L84 48Q85 67 58 76L50 90L64 78Q83 72 90 59"/>
      <path fill="#ed493e" stroke="none" d="M50 24L56 35L50 50L44 35ZM17 46Q28 26 41 44L38 45Q28 36 17 46M83 46Q72 26 59 44L62 45Q72 36 83 46M18 54L32 64L17 60M82 54L68 64L83 60"/>
      <path fill="#342841" d="M21 49Q37 50 41 60Q27 60 21 49ZM79 49Q63 50 59 60Q73 60 79 49ZM45 73Q50 70 55 73L50 77Z"/>
      <path stroke="#ef4b41" d="M42 80Q47 82 50 77Q53 82 58 80"/>
      <circle cx="50" cy="35" r="3" stroke="none" fill="#ffdc68"/>
    </svg>`;
Festival.themes=["浊音与半浊音","拗音","整词拼读","促音与长音","六选一","听音辨词","假名拼装","综合听辨","长词辨析","长词拼装"];
Festival.souvenirs=[
  ["fish", "金鱼", 200, "金魚", "きんぎょ", "kingyo", "金魚が泳いでいる。", "金鱼在游泳。"],
  ["drum", "太鼓", 250, "太鼓", "たいこ", "taiko", "太鼓の音が聞こえる。", "能听见太鼓的声音。"],
  ["robe", "浴衣", 250, "浴衣", "ゆかた", "yukata", "浴衣を着て出かける。", "穿着浴衣出门。"],
  ["fireworks", "烟花", 300, "花火", "はなび", "hanabi", "夜空に花火が上がる。", "烟花升上夜空。"]
];

Festival.pictures=({repeat,flower,burst})=>({
    fish:`<path stroke="#77c5ca" fill="#d4f4f5" d="M8 55Q8 16 54 16T104 55T54 90T8 55Z"/>
     <path fill="#ff9462" d="M66 50Q106 12 97 46L90 53Q105 82 86 76L65 61Z"/>
     <path fill="#ff5b41" d="M21 53Q24 32 48 34L63 22Q71 28 65 38Q81 54 61 67T27 65Z"/>
     <path fill="#fff8d9" stroke="none" d="M30 65Q43 51 65 60Q47 78 30 65Z"/>
     <circle fill="#2e333c" cx="36" cy="50" r="4"/><path fill="#ffac5b" d="M52 51Q70 43 66 57L55 62Z"/>
     <g fill="#fff" stroke="#66b5c7"><circle cx="18" cy="37" r="4"/><circle cx="29" cy="22" r="6"/></g>`,
    drum:`<path fill="#ed563b" d="M23 35V69C23 94 89 94 89 69V35Z"/>
     <path fill="#ffe5a8" d="M23 35C23 12 89 12 89 35S23 58 23 35Z"/>
     <path fill="none" stroke-dasharray="1 7" stroke-width="4" d="M27 52Q56 69 85 52M27 68Q56 86 85 68"/>
     <path stroke="#623c2a" stroke-width="9" d="M12 10L44 36M101 11L68 34"/><path stroke="#ffcc70" stroke-width="5" d="M12 10L44 36M101 11L68 34"/>`,
    robe:`<path fill="#556bbb" d="M36 12L8 28 14 61 32 55 26 87H86L80 55 98 61 104 28 76 12Z"/>
     <path fill="#fff3de" d="M36 12L56 43 76 12Z"/><path fill="#ffc6d6" d="M42 12L56 32 70 12H77L55 47 35 12Z"/>
     <path fill="#ffbc49" d="M30 41H82V57H30Z"/><path stroke="#d85146" d="M32 49H80"/>`+flower(24,34,9)+flower(72,75,10)+flower(46,65,7,"#fff2eb"),
    fireworks:`<rect x="10" y="5" width="92" height="86" rx="27" fill="#32386c" stroke="#34315a"/>
     <path stroke="#ffeea7" fill="none" stroke-width="2" d="M47 82Q47 60 38 48M73 83L76 67"/>`+burst(40,36,23,"#ff9476")+burst(76,55,19,"#ffe173")+burst(77,22,10,"#70eeea")
});

if(typeof module!=="undefined")module.exports=Festival;
