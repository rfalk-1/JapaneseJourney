"use strict";

const Kyoto = (() => {
  const pages=["数字与时间","日常生活","高频动词","描述与表达"];
  const titles=["数字 · 一到七","大数与一半","一天的时间","日历与日期","星期","称呼与伙伴","家人","校园","身边物品","饮食","出行","中场挑战",
    "移动","生活动作","交流","思考与记忆","情感与行动","大小与形状","环境与时间","感受与性格","状态与喜好","歌里的心情","故事里的词","红叶之约"];
  const vocab=typeof Vocabulary!=="undefined"?Vocabulary:require("../../data/vocabulary.js");
  const {lessons}=vocab;
  function accent(w){
    const beats=w.kana.match(/.[ゃゅょぁぃぅぇぉ]?/gu);
    const n=w.pitch;
    const type=n===0?"平板型":n===1?"头高型":n===beats.length?"尾高型":"中高型";
    const high=beats.map((_,i)=>n===1?i===0:i>0 && (n===0 || i<n));
    return {beats,high,type};
  }
  const all=lessons.flat();
  const stages=titles.map((title,i)=>{
    const boss=i===11 || i===23;
    const pool=boss?lessons.slice(0,i===11?11:22).flat():lessons[i<11?i:i-1];
    return {title,script:pages[Math.floor(i/6)],vocab:true,advanced:true,boss,review:boss,pool,
      tip:boss?"词义 · 读音 · 听辨　六选一":pool.map(w=>w.word).join("　"),
      count:boss?(i===11?24:30):14,limit:boss?(i===11?77:91):i<5?46:i<12?50:53};
  });

  function ask(w,mode,size,bank,shuffle){
    const sound=mode==="listen" || mode==="dictation";
    // Use kana for both directions of translation so shared kanji can't give away the answer.
    const key=mode==="read"||mode==="translate"?"kana":mode==="meaning"||mode==="listen"?"meaning":"word";
    const prompt=mode==="translate"?w.meaning:mode==="meaning"?w.kana:w.word;
    const label={word:"日语词汇",meaning:"中文释义",kana:"假名读音"}[key];
    const peers=lessons.find(group=>group.includes(w)) || bank;
    const candidates=[...shuffle(peers),...shuffle(bank)].filter(other=>other!==w && other.kana!==w.kana);
    const options=shuffle([w[key],...[...new Set(candidates.map(o=>o[key]))].filter(v=>v!==w[key]).slice(0,size-1)]);
    return {vocab:true,word:w,mode,prompt,options,answer:options.indexOf(w[key]),target:label,
      hint:(sound?"听音，":"")+"选择"+label,sound:sound?w.clip:null,
      correction:w.word+" · "+w.kana+" · "+w.meaning};
  }
  function questions(stage,shuffle){
    const pool=stage.pool;
    const modes=["translate","meaning","read","listen","dictation"];
    if(stage.boss){
      const sample=lessons.slice(0,stage===stages[11]?11:22).map(group=>shuffle(group)[0]);
      const words=[...new Set([...sample,...shuffle(pool)])].slice(0,stage.count);
      return shuffle(words.map((w,i)=>ask(w,modes[i%modes.length],6,pool,shuffle)));
    }
    const first=shuffle(pool).map((w,i)=>ask(w,i%2?"meaning":"translate",4,pool,shuffle));
    const second=shuffle(pool).map((w,i)=>ask(w,["listen","read","dictation"][i%3],4,pool,shuffle));
    return [...first,...second];
  }
  function challenge(tier,shuffle){
    const [from,to,...modes]=[
      [0,3,"meaning","translate"],
      [3,6,"read","translate","meaning"],
      [6,11,"translate","read","listen"],
      [0,11,"listen","dictation","listen"],
      [0,16,"meaning","listen","read","dictation"],
      [11,16,"read","dictation","translate"],
      [0,22,"listen","read","dictation"],
      [0,22,"translate","meaning","listen"],
      [0,22,"listen","dictation"],
      [0,22,"listen","translate","dictation","meaning","read"]
    ][tier-1];
    const pool=shuffle(lessons.slice(from,to).flat());
    const words=tier>=9?pool.filter(w=>w.kana.length>=4):pool;
    return words.slice(0,9).map((w,i)=>ask(w,modes[i%modes.length],tier>=5?6:4,pool,shuffle));
  }
  const learned=count=>stages.slice(0,count).filter(s=>!s.boss).flatMap(s=>s.pool);
  return {stages,pages,all,learned,questions,challenge,accent,ask};
})();

Kyoto.emblem=`<svg class="towerIcon maple" viewBox="0 0 100 100" stroke="#983726" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path fill="#f65522" d="M50 4L61 39 84 18 73 49 96 43 75 67 85 75 54 73 50 85 46 73 15 75 26 67 4 43 28 49 16 18 40 39Z"/>
      <path fill="#ff902e" stroke="none" d="M50 11V71L38 51 24 30 42 44Z"/>
      <path fill="none" stroke="#ffce5e" d="M50 28V73M28 37L50 68 72 37M22 55L50 69 78 55"/>
      <path d="M50 70Q50 89 42 96" fill="none" stroke-width="5"/></svg>`;
Kyoto.themes=["数字时间","日历与人称","生活词汇","听音辨义","六选一","动词辨析","综合听辨","词义速选","长词听辨","综合词汇"];
Kyoto.souvenirs=[
  ["leaf", "秋叶", 200, "秋", "あき", "aki", "京都の秋は美しい。", "京都的秋天很美。"],
  ["fan", "折扇", 250, "扇子", "せんす", "sensu", "扇子を広げる。", "展开折扇。"],
  ["hills", "山景", 250, "山", "やま", "yama", "山が赤く染まる。", "群山染上红色。"],
  ["temple", "古寺", 300, "寺", "てら", "tera", "古い寺を訪ねる。", "探访古寺。"]
];

Kyoto.pictures=({repeat,flower,burst})=>({
    leaf:`<path fill="#ff6138" d="M56 5L65 40 94 18 82 48 105 42 79 68 87 76 56 72 23 77 32 67 6 41 30 48 18 18 46 40Z"/>
      <path d="M56 65Q55 81 48 91"/><path stroke="#ffda64" d="M56 24V66M33 38L56 66 79 38M28 56L56 67 84 56"/>`,
    fan:`<path fill="#ffc65a" d="M7 39Q56-11 105 39L71 68Q56 58 41 68Z"/>
      ${repeat(7,i=>`<path stroke="#aa5b30" d="M56 85L${10+15.3*i} ${40-19*Math.sin(i*Math.PI/6)}"/>`)}
      ${flower(42,39,11)}${flower(62,32,8)}<circle fill="#ffd572" cx="56" cy="85" r="5"/>`,
    hills:`<circle cx="76" cy="27" r="20" fill="#ff784b" stroke="none"/><path fill="#de6437" d="M6 80L44 17 84 80Z"/><path fill="#ffa635" d="M38 80L76 37 106 80Z"/><path stroke="#973a28" d="M12 87H99"/>`,
    temple:`<path fill="#ed5931" d="M26 27H86V84H26Z"/><path stroke="#ffeaa4" stroke-width="6" d="M36 27V81M50 27V81M63 27V81M76 27V81"/>
      ${repeat(3,i=>`<path fill="#45425c" transform="translate(0 ${i*23})" d="M10 27Q36 26 56 6Q76 26 102 27L89 34H23Z"/>`)}<path d="M16 88H96"/>`
});

if(typeof module!=="undefined")module.exports=Kyoto;
