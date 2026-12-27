"use strict";

const Festival = (() => {
  const toKatakana = text => text.replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+96));
  // Word, kana, romaji, translation. A dot keeps the original katakana spelling.
  const lexicon = new Map();
  for(const line of `
学生 がくせい gakusei 学生
元気 げんき genki 精神好
午後 ごご gogo 下午
道具 どうぐ dōgu 工具
右 みぎ migi 右边
座席 ざせき zaseki 座位
火事 かじ kaji 火灾
水 みず mizu 水
全部 ぜんぶ zenbu 全部
家族 かぞく kazoku 家人
地図 ちず chizu 地图
窓 まど mado 窗户
大好き だいすき daisuki 非常喜欢
鼻血 はなぢ hanaji 鼻血
続く つづく tsuzuku 继续
電車 でんしゃ densha 电车
旅 たび tabi 旅行
食べる たべる taberu 吃
便利 べんり benri 方便
僕 ぼく boku 我
言葉 ことば kotoba 话语
豚 ぶた buta 猪
花火 はなび hanabi 烟花
風 かぜ kaze 风
虹 にじ niji 彩虹
気付く きづく kizuku 察觉
近づく ちかづく chikazuku 靠近
縮まる ちぢまる chijimaru 缩短
先輩 せんぱい senpai 前辈
鉛筆 えんぴつ enpitsu 铅笔
切符 きっぷ kippu 车票
一遍 いっぺん ippen 一次
散歩 さんぽ sanpo 散步
脚本 きゃくほん kyakuhon 剧本
九 きゅう kyū 九
今日 きょう kyō 今天
牛肉 ぎゅうにく gyūniku 牛肉
金魚 きんぎょ kingyo 金鱼
写真 しゃしん shashin 照片
歌手 かしゅ kashu 歌手
図書館 としょかん toshokan 图书馆
忍者 にんじゃ ninja 忍者
彼女 かのじょ kanojo 她
授業 じゅぎょう jugyō 课
紅茶 こうちゃ kōcha 红茶
宇宙 うちゅう uchū 宇宙
蝶 ちょう chō 蝴蝶
夢中 むちゅう muchū 入迷
貯金 ちょきん chokin 储蓄
百 ひゃく hyaku 一百
入学 にゅうがく nyūgaku 入学
病院 びょういん byōin 医院
発表 はっぴょう happyō 发表
牛乳 ぎゅうにゅう gyūnyū 牛奶
妙 みょう myō 奇妙
竜 りゅう ryū 龙
旅行 りょこう ryokō 旅行
料理 りょうり ryōri 料理
全力 ぜんりょく zenryoku 全力
学校 がっこう gakkō 学校
結果 けっか kekka 结果
日記 にっき nikki 日记
切手 きって kitte 邮票
絶対 ぜったい zettai 绝对
一体 いったい ittai 到底
雑誌 ざっし zasshi 杂志
一緒 いっしょ issho 一起
一冊 いっさつ issatsu 一本
失敗 しっぱい shippai 失败
出発 しゅっぱつ shuppatsu 出发
一歩 いっぽ ippo 一步
結婚 けっこん kekkon 结婚
楽器 がっき gakki 乐器
お母さん おかあさん okāsan 妈妈
お兄さん おにいさん onīsan 哥哥
お姉さん おねえさん onēsan 姐姐
大きい おおきい ōkii 大的
小さい ちいさい chiisai 小的
先生 せんせい sensei 老师
時計 とけい tokei 钟表
勇気 ゆうき yūki 勇气
太陽 たいよう taiyō 太阳
高校 こうこう kōkō 高中
お父さん おとうさん otōsan 爸爸
空港 くうこう kūkō 机场
有名 ゆうめい yūmei 有名
理由 りゆう riyū 理由
平和 へいわ heiwa 和平
雪 ゆき yuki 雪
医者 いしゃ isha 医生
神社 じんじゃ jinja 神社
社会 しゃかい shakai 社会
住所 じゅうしょ jūsho 地址
一匹 いっぴき ippiki 一只
一瞬 いっしゅん isshun 一瞬间
一杯 いっぱい ippai 一杯
旅館 りょかん ryokan 日式旅馆
病気 びょうき byōki 生病
音楽 おんがく ongaku 音乐
浴衣 ゆかた yukata 浴衣
太鼓 たいこ taiko 太鼓
ラーメン . rāmen 拉面
ギター . gitā 吉他
ゲーム . gēmu 游戏
ロボット . robotto 机器人
ピアノ . piano 钢琴
アニメ . anime 动画
ファン . fan 粉丝
カフェ . kafe 咖啡馆
フォーク . fōku 叉子
フィート . fīto 英尺
パーティー . pātī 派对
コメディ . komedi 喜剧
チェス . chesu 国际象棋
ケーキ . kēki 蛋糕
プロジェクト . purojekuto 项目
`.trim().split("\n")){
    const [word,reading,roman,meaning] = line.split(" ");
    lexicon.set(word,{word,kana:reading==="."?word:reading,roman,meaning});
  }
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
if(typeof module!=="undefined") module.exports=Festival;

