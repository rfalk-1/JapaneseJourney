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
      tip:boss?"词义 · 读音 · 听辨 · 看图选词　六选一":pool.map(w=>w.word).join("　"),
      count:boss?(i===11?24:30):14,limit:boss?(i===11?77:91):i<5?46:i<12?50:53};
  });

  const drawings={
    朝:'<path fill="#ffbb45" d="M17 64a33 33 0 0 1 66 0"/><path d="M50 8v12M12 24l10 9M88 24l-10 9M6 64h88M20 74h60M38 84h24"/>',
    夜:'<path fill="#ffd35e" d="M50 10A39 39 0 1 0 90 60Q39 73 50 10Z"/><path fill="#ffb651" d="M75 10l5 12 12 3-12 5-5 12-4-12-12-5 12-3Z"/>',
    時計:'<circle cx="50" cy="50" r="41" fill="#62b2af"/><circle cx="50" cy="50" r="33" fill="#fffcf1"/><path d="M50 25V50L68 63"/><circle cx="50" cy="50" r="4" fill="#fc6b41"/>',
    鉛筆:'<path fill="#ffd55e" d="M13 88l7-26 52-52 19 19-52 52Z"/><path fill="#ffe8c0" d="M13 88l7-26 19 19Z"/><path d="M28 71l44-44M62 20l19 19M15 82l5 4"/>',
    本:'<path fill="#f16b4f" d="M18 77V15Q18 9 26 9H81V73H28Q18 73 18 82Q18 91 28 91H81V73"/><path fill="#fffcde" d="M28 74H80V90H28Q10 82 28 74"/><path d="M30 10V72M43 28H68M43 37H59"/>',
    手紙:'<rect x="6" y="20" width="88" height="60" rx="8" fill="#fff3da"/><path d="M9 25l41 32 41-32M8 78l32-28M92 78L60 50"/><circle fill="#ef5261" cx="50" cy="54" r="9"/>',
    傘:'<path d="M49 7V78Q49 98 67 83"/><path fill="#fa6758" d="M6 53Q10 14 50 14T94 53Q84 44 72 53Q50 42 28 53Q18 44 6 53Z"/><path d="M28 51Q29 22 50 14Q71 22 72 51"/>',
    窓:'<rect fill="#97d8ec" x="11" y="12" width="78" height="72" rx="3"/><path d="M50 12v72M11 48h78M6 85h88"/><path stroke="white" d="M24 38l10-12M66 72l9-10"/>',
    机:'<path fill="#c88458" d="M15 36H26V87H15ZM74 36H85V87H74Z"/><rect x="7" y="20" width="86" height="20" rx="4" fill="#f9bc72"/><path fill="#e99a61" d="M49 40h26v21H49Z"/><path d="M58 49h8"/>',
    水:'<path fill="#68c7eb" d="M50 7C36 30 16 48 19 65A32 32 0 0 0 82 61C82 45 60 24 50 7Z"/><path stroke="#fff" d="M32 57Q28 69 41 77"/>',
    牛乳:'<path fill="#fffdf0" d="M22 34L34 14V7H70V14L81 34V91H22Z"/><path fill="#9cd9ec" d="M59 34L70 14L81 34V91H59Z"/><path d="M34 14H70M22 34H81"/><path fill="#6fb6d8" d="M24 54h33v19H24Z"/>',
    紅茶:'<path d="M75 43Q108 43 78 65M10 82H87M36 9q-7 7 0 15M54 9q-7 7 0 15"/><path fill="#fff" d="M13 39H79Q76 83 46 81T13 39Z"/><ellipse fill="#be6237" cx="46" cy="39" rx="33" ry="9"/>',
    ご飯:'<path fill="#fffdf0" d="M12 47Q7 30 21 30Q22 12 39 16Q53 2 65 17Q83 15 84 33Q95 30 89 47Z"/><rect x="36" y="73" width="28" height="15" fill="#67a8c2"/><path fill="#85c8d6" d="M8 44H92Q85 79 50 79T8 44Z"/><path d="M33 30l4 2M52 21l4 1M66 33l3-3"/>',
    魚:'<path fill="#51b4c6" d="M72 50Q87 31 94 30L90 50 94 70 72 54Q37 95 6 52Q36 7 72 50Z"/><circle cx="24" cy="47" r="3"/><path d="M36 34Q45 54 36 70M52 45l7 6-7 6"/>',
    肉:'<path fill="#f28c81" d="M9 58Q8 15 49 18Q95 24 91 63Q87 91 57 76Q11 98 9 58Z"/><path stroke="#ffefda" stroke-width="7" d="M25 68Q56 50 50 28"/><ellipse cx="68" cy="55" rx="10" ry="8" fill="#ffefda"/>',
    卵:'<path fill="#fff6dc" d="M7 62Q6 36 25 32Q32 7 58 14Q89 16 83 42C111 82 57 91 45 82Q6 92 7 62Z"/><circle cx="49" cy="49" r="20" fill="#ffbe2f"/><path stroke="#fff" d="M38 45l5-6"/>',
    電車:'<rect x="17" y="9" width="66" height="70" rx="13" fill="#70bca9"/><rect x="25" y="22" width="50" height="28" rx="4" fill="#fff5d3"/><path d="M50 22v28M33 80L21 94M67 80L79 94M29 88h42"/><path stroke="#fff2af" stroke-width="7" d="M31 63h4M65 63h4"/>',
    地図:'<path fill="#b5db90" d="M7 24L34 12 65 25 93 12V76L65 89 34 76 7 89Z"/><path d="M34 13V76M65 25V89"/><path stroke="#fffdf1" stroke-width="6" d="M15 72L47 34 67 56 86 34"/>',
    涙:'<path fill="white" d="M6 35Q50-12 94 35Q50 77 6 35Z"/><circle cx="50" cy="35" r="15" fill="#655365"/><path fill="#72caeb" d="M68 54Q44 86 68 91Q92 86 68 54Z"/>',
    笑顔:'<circle cx="50" cy="50" r="41" fill="#ffda72"/><path d="M23 43Q31 29 39 43M61 43Q69 29 77 43M29 60Q50 83 71 60"/>',
    世界:'<circle cx="50" cy="50" r="42" fill="#79cce4"/><path fill="#b5d586" d="M15 31L37 13 52 24 40 42 16 40ZM22 57L45 53 57 66 39 87 30 70ZM64 26L78 24 90 47 70 52 60 45Z"/>'
  };
  const illustration=word=>`<svg class="vocabArt" viewBox="0 0 100 100" fill="none" stroke="#563c49" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawings[word]}</svg>`;
  function ask(w,mode,size,bank,shuffle){
    const sound=mode==="listen" || mode==="dictation", image=mode==="picture";
    // Use kana for both directions of translation so shared kanji can't give away the answer.
    const key=mode==="read"||mode==="translate"?"kana":mode==="meaning"||mode==="listen"?"meaning":"word";
    const prompt=image?illustration(w.word):mode==="translate"?w.meaning:mode==="meaning"?w.kana:w.word;
    const label={word:"日语词汇",meaning:"中文释义",kana:"假名读音"}[key];
    const peers=lessons.find(group=>group.includes(w)) || bank;
    const candidates=[...shuffle(peers),...shuffle(bank)].filter(other=>other!==w && other.kana!==w.kana);
    const options=shuffle([w[key],...[...new Set(candidates.map(o=>o[key]))].filter(v=>v!==w[key]).slice(0,size-1)]);
    return {vocab:true,word:w,mode,prompt,options,answer:options.indexOf(w[key]),target:label,
      hint:(sound?"听音，":image?"看图，":"")+"选择"+label,sound:sound?w.clip:null,
      correction:w.word+" · "+w.kana+" · "+w.meaning};
  }
  function questions(stage,shuffle){
    const pool=stage.pool;
    const modes=["translate","meaning","read","listen","dictation"];
    if(stage.boss){
      const sample=lessons.slice(0,stage===stages[11]?11:22).map(group=>shuffle(group)[0]);
      const images=shuffle(pool.filter(w=>drawings[w.word])).slice(0,3);
      const words=[...new Set([...images,...sample,...shuffle(pool)])].slice(0,stage.count);
      return shuffle(words.map((w,i)=>ask(w,i<3?"picture":modes[i%modes.length],6,pool,shuffle)));
    }
    const illustrated=shuffle(pool.filter(w=>drawings[w.word])).slice(0,2);
    const first=shuffle(pool).map((w,i)=>ask(w,i%2?"meaning":"translate",4,pool,shuffle));
    const second=shuffle(pool).map((w,i)=>ask(w,illustrated.includes(w)?"picture":["listen","read","dictation"][i%3],4,pool,shuffle));
    if(!second.some(q=>q.sound)){
      const j=second.findIndex(q=>q.mode==="read");
      second[j]=ask(second[j].word,"listen",4,pool,shuffle);
    }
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
  return {stages,pages,all,learned,questions,challenge,drawings,illustration,accent,ask};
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
