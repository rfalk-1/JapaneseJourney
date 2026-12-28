"use strict";

// Only identifiers and the chapter accent pool are needed to open a save.
const JLPT=(()=>{
  const {ids,pitch,chapterPitch}=typeof JLPTData!=="undefined"?JLPTData:require("../data/jlpt.js");
  const levels=Object.keys(ids);
  const valid=new Set(levels.flatMap(l=>ids[l].map(id=>l+":"+id)));
  const banks=new Map();
  const pool=level=>banks.get(level)||[];
  const size=level=>ids[level].length;
  function register(level,rows){
    if(banks.has(level))return;
    if(rows.length!==size(level))throw Error("词库不完整");
    const words=rows.map(([word,kana,accent,meaning,example,translation,relation,recorded],index)=>({
      word,kana,accent,meaning,example,translation,relation,recorded,level,index,
      id:level+":"+ids[level][index],clip:level+"w"+index,sentence:level+"s"+index
    }));
    // Hearing alone cannot distinguish homophones. Prefer a written clue for these.
    const unique=new Set(),repeated=new Set();
    for(const w of words){
      const senses=w.meaning.replace(/（[^）]*）/g,"").split("；").filter(Boolean);
      w.gloss=w.meaning.length<=13?w.meaning:senses.find(s=>s.length<=13)||senses[0]||w.meaning;
      for(const k of [w.kana,"字"+w.word,"义"+w.gloss]){
        if(unique.has(k))repeated.add(k);
        unique.add(k);
      }
    }
    for(const w of words){
      w.homophone=repeated.has(w.kana);
      w.multiple=repeated.has("字"+w.word);
      w.sharedGloss=repeated.has("义"+w.gloss);
    }
    banks.set(level,words);
  }
  function pack(key){
    const match=/^(N[1-5])([ws])(\d+)$/.exec(key);
    if(!match)return null;
    const [,level,type,index]=match;
    return "jlpt/"+level+"/"+type+Math.floor(index/(type==="w"?100:200));
  }
  function ask(w,mode,shuffle){
    // Keep five-second prompts short. Omit long definitions from the distractors.
    const readable=w.word!==w.kana && !w.multiple;
    if(mode==="build")mode="meaning";
    if(mode==="listen" && w.homophone)mode="meaning";
    if(mode==="translate" && w.sharedGloss)mode="meaning";
    if(mode==="read" && !readable)mode="meaning";
    if(w.gloss.length>13)mode=readable?"read":"translate";
    const audio=mode==="listen";
    const key=mode==="translate"?"word":mode==="read"?"kana":"gloss";
    const prompt=mode==="translate"?w.gloss:w.multiple?w.word+"（"+w.kana+"）":w.word;
    const terms=new Set([...w.meaning.split(/[、，；]/),...w.gloss.split(/[、，；]/)]);
    const options=[w[key]];
    for(const other of shuffle(pool(w.level))){
      if(other.word===w.word || other.kana===w.kana || options.includes(other[key]) ||
          other[key].length>13 || [...other.meaning.split(/[、，；]/),...other.gloss.split(/[、，；]/)].some(t=>terms.has(t)))continue;
      options.push(other[key]);
      if(options.length===4)break;
    }
    const choices=shuffle(options);
    return {vocab:true,word:w,mode,options:choices,answer:choices.indexOf(w[key]),
      prompt,promptLong:!audio && prompt.length>7,sound:audio?w.clip:null,
      hint:(audio?"听音，":"")+"选择"+({kana:"假名读音",word:"日语词汇",gloss:"中文释义"}[key])};
  }
  function pitchPool(chapter){
    return (chapterPitch[chapter]||[]).map(clip=>{
      const [word,kana,pitchNumber,type]=pitch[clip];
      return {clip,word,kana,pitch:pitchNumber,noun:type==="noun"};
    });
  }
  return {levels,pool,register,size,pack,ask,pitch,pitchPool,validId:id=>valid.has(id)};
})();
if(typeof module!=="undefined")module.exports=JLPT;
