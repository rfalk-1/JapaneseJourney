"use strict";

const Coast=(()=>{
  const vocab=typeof Vocabulary!=="undefined"?Vocabulary:require("../../data/vocabulary.js");
  const {verbs}=vocab;
  const pages=["动词分类","ます形","ます形变化","日常会话"];
  const groups=["一类 · 五段","二类 · 一段","三类 · 不规则"];
  const endings=["ます","ません","ました","ませんでした"];
  const labels=["非过去肯定","非过去否定","过去肯定","过去否定"];
  const stages=[];
  function unit(title,pattern,rule,words,mode,form=0){
    const pool=words.split(" ").map((word,i)=>({v:verbs.get(word),form:Array.isArray(form)?form[i]:form}));
    stages.push({title,pattern,rule,pool,mode});
  }
  unit("找出动词的词尾","词典形的最后一拍","动词原形也叫词典形，最后一个假名都在う段。这一关只看最后一拍。比如「書く・食べる」，按顺序就选「く・る」。","書く 食べる 来る 飲む 見る する","tail");
  unit("一类动词 · 五段","先看词尾，再看「る」前一拍","以 う、く、ぐ、す、つ、ぬ、ぶ、む 结尾的一定是五段。排除来る和する等不规则动词后，「る」前是あ、う、お段的也归五段，如分かる（わかる）、作る（つくる）、守る（まもる）。","買う 泳ぐ 話す 待つ 死ぬ 遊ぶ","godan");
  unit("二类动词 · 一段","い段或え段 ＋ る","「る」前是い段或え段的动词，多数归二类。本关的例词都属于二类。看「る」前一拍，い段叫上一段，え段叫下一段。两者的变形方法相同。","起きる 信じる 生きる 出る 寝る 助ける","ichidan");
  unit("辨别五段例外","一类还是二类？","「る」前是い段或え段，也可能是五段。把帰る、入る、走る、知る记作一类。对照出る、見る，它们是二类。","帰る 出る 入る 見る 走る 知る","exceptions");
  unit("三类动词 · 不规则","カ变「来る」与サ变「する」","来る（くる，来）是カ变，する（做）是サ变。勉強、参加等表示动作的名词可以接する，整个词跟着する一起变形。查词典时可留意「自サ」「他サ」等标记。","する 来る 勉強する 参加する 寝坊する 掃除する","irregular");
  unit("三类动词综合辨析","认出类别，再按类别选词","先认出第三类，如来る、する、勉強する。其余词中，い段或え段＋る 通常归二类，记得排除帰る等五段例外。其他都归一类。","分かる 忘れる 寝坊する 考える 作る 伝える","group");
  unit("五段动词的ます形①","う → い　く → き　ぐ → ぎ","ます形是动词的礼貌形，和老师或不熟悉的人说话时常用。五段动词把词尾换成同行的い段假名，再加 ます。例如，書く → 書きます。","買う 行く 泳ぐ 使う 聞く 歩く","form");
  unit("五段动词的ます形②","す → し　つ → ち　ぬ → に","把 す、つ、ぬ 分别换成 し、ち、に，再加 ます。例如，待つ → 待ちます。","話す 待つ 死ぬ 歌う 書く 思う","form");
  unit("五段动词的ます形③","ぶ → び　む → み　る → り","把 ぶ、む、る 分别换成 び、み、り，再加 ます。注意五段动词要保留 り，如 帰る → 帰ります。","遊ぶ 読む 帰る 叫ぶ 飲む 守る","form");
  unit("一段动词的ます形","去掉 る ＋ ます","去掉词典形最后的 る，直接接 ます。例如，起きる → 起きます。","食べる 見る 寝る 起きる 覚える 信じる","form");
  unit("不规则动词的ます形","する → します　来る → 来ます","来る 读 くる，来ます 读 きます。名词后面的 する 也换成 します。","する 来る 勉強する 寝坊する 参加する 掃除する","form");
  stages.push({boss:true,title:"中场挑战",pattern:"动词分类 · ます形 · 六选一"});
  unit("ます · 非过去肯定","习惯或计划　行く → 行きます","ます形可以礼貌地表达平时的习惯或将来的计划。「毎日行きます」是每天都去，「明日行きます」是明天去。","走る 起きる 読む 作る 行く 来る","form");
  unit("ません · 非过去否定","行きます → 行きません","把 ます 换成 ません，表示平时不做或将不做。比如「明日行きません」是明天不去。","買う 食べる 行く 見る する 来る","form",1);
  unit("ました · 过去肯定","書きます → 書きました","把 ます 换成 ました，礼貌地叙述过去发生的事。比如「昨日書きました」是昨天写了。","書く 泳ぐ 出る 覚える 使う 勉強する","form",2);
  unit("ませんでした · 过去否定","聞きます → 聞きませんでした","把 ます 换成 ませんでした，表示过去没有做某件事。比如「昨日聞きませんでした」是昨天没听。","聞く 帰る 寝る 忘れる 参加する 来る","form",3);
  unit("ます形的四种变化","非过去与过去 · 肯定与否定","只换礼貌词尾，前面的部分保持不变。","行く 読む 見る 来る 食べる する","contrast",[0,1,2,3,1,3]);
  unit("还原词典形","読みました → 読む","先去掉礼貌词尾，再根据原来的类别还原。五段换回う段，一段加る，し和き要留意不规则动词。","笑う 泣く 助ける 伝える 変わる 来る","reverse",[0,2,3,1,2,1]);
  function scene(title,pattern,rule,lines){
    const pool=lines.trim().split("\n").map(row=>{
      const [word,n,left,reading,zh]=row.split(" ");
      return {v:verbs.get(word),form:Number(n),left,reading,zh};
    });
    stages.push({title,pattern,rule,pool,mode:"scene"});
  }
  scene("每天的习惯","毎日・毎朝 ＋ ます／ません","说惯常的事用非过去形。毎日 是每天，毎朝 是每天早晨。を 标出动作的对象，读 o。",`
読む 0 毎日本を まいにちほんを 每天读书。
飲む 1 毎朝牛乳を まいあさぎゅうにゅうを 每天早上都不喝牛奶。
歩く 0 毎朝 まいあさ 每天早晨走路。
見る 1 夜はテレビを よるはテレビを 晚上不看电视。
勉強する 0 毎日 まいにち 每天学习。
食べる 1 朝は肉を あさはにくを 早上不吃肉。`);
  scene("明天的计划","明日 ＋ ます／ません","明日 读 あした。说计划时也用非过去形。地点后的 へ 读 e，表示方向。",`
行く 0 明日学校へ あしたがっこうへ 明天去学校。
来る 1 明日、先生は あした、せんせいは 明天老师不来。
買う 0 明日切符を あしたきっぷを 明天买车票。
泳ぐ 1 明日は あしたは 明天不游泳。
作る 0 明日ご飯を あしたごはんを 明天做饭。
参加する 1 明日は あしたは 明天不参加。`);
  scene("昨天做了什么","昨日 ＋ ました／ませんでした","昨日 读 きのう，提示动作发生在过去。留意中文里的“做了”和“没做”。",`
書く 2 昨日手紙を きのうてがみを 昨天写了信。
行く 3 昨日学校へ きのうがっこうへ 昨天没去学校。
話す 2 昨日先生と きのうせんせいと 昨天和老师说了话。
来る 3 昨日友達は きのうともだちは 昨天朋友没来。
食べる 2 昨日魚を きのうさかなを 昨天吃了鱼。
寝坊する 3 昨日は きのうは 昨天没睡过头。`);
  scene("ますか・ましたか","用ます形提问","在礼貌形后加 か 就能提问。明天的计划用 ますか，昨天的事用 ましたか。",`
行く 0 明日学校へ あしたがっこうへ 明天去学校吗？
読む 2 昨日本を きのうほんを 昨天读书了吗？
来る 0 明日も あしたも 明天也来吗？
見る 2 昨日映画を きのうえいがを 昨天看电影了吗？
飲む 0 紅茶を こうちゃを 要喝红茶吗？
勉強する 2 昨日も きのうも 昨天也学习了吗？`);
  scene("海边的一天","看时间，辨肯定与否定","回答肯定问句时，はい 表示肯定，いいえ 表示否定。",`
行く 0 明日海へ あしたうみへ 明天去海边吗？
行く 1 いいえ、 いいえ、 不，不去。
泳ぐ 2 昨日海で きのううみで 昨天在海里游泳了吗？
泳ぐ 3 いいえ、 いいえ、 不，没游泳。
買う 2 昨日切符を きのうきっぷを 昨天买了车票。
帰る 0 明日家に あしたいえに 明天回家。`);
  stages.push({boss:true,title:"海风终点站",pattern:"动词变形 · 情境填空 · 六选一"});
  stages.forEach((s,i)=>Object.assign(s,{grammar:true,verb:true,advanced:true,script:pages[Math.floor(i/6)],review:!!s.boss,
    tip:s.pattern,count:s.boss?(i===11?24:30):12,limit:s.boss?(i===11?91:121):[42,47,51,55][Math.floor(i/6)]}));


  const all=[...verbs.values()];
  const groupName=v=>groups[v.g];
  const polite=(v,n)=>v.stem+endings[n];
  const reading=(v,n)=>v.sound+endings[n];
  const tail=v=>v.kana.at(-1);
  const rows=["あかがさざただなはばぱまやらわ","いきぎしじちぢにひびぴみり","うくぐすずつづぬふぶぷむゆる","えけげせぜてでねへべぺめれ","おこごそぞとどのほぼぽもよろを"];
  const segment=v=>rows.find(row=>row.includes(v.kana.at(-2)))[0]+"段";
  function reason(v){
    if(v.g===2)return v.word==="来る"?"来る（くる）是カ变动词":v.word==="する"?"する 是サ变动词":v.word.slice(0,-2)+" ＋ する，按サ变规则变形";
    if(tail(v)!=="る")return "词尾是「"+tail(v)+"」，可直接判断为五段";
    const row=segment(v);
    const clue="「"+v.kana.at(-2)+"」在"+row;
    if(v.g===1)return clue+"，属于"+(row==="い段"?"上一段":"下一段");
    return clue+(row==="い段"||row==="え段"?"，这个词是五段例外":"，加「る」归五段");
  }
  const classification=`<details class="verbGuide">
    <summary>动词分类速查</summary>
    <p>先读词典形。末尾假名都在う段，元音都是 u，如「く」读 ku，「む」读 mu。</p>
    <ol>
      <li><b>先认三类 · 不规则动词</b>
        来る（くる）是カ变。する 和 勉強する、掃除する 等是サ变。只有部分名词能这样接 する。</li>
      <li><b>再看哪些一定是一类 · 五段动词</b>
        以 う、く、ぐ、す、つ、ぬ、ぶ、む 结尾，如書く、飲む。<br>
        排除三类后，あ段、う段、お段 ＋ る 也归一类，如分かる（わかる）、作る（つくる）、守る（まもる）。</li>
      <li><b>い段或え段 ＋ る，多数归二类 · 一段动词</b>
        い段 ＋ る → 上一段，如見る（みる）。<br>
        え段 ＋ る → 下一段，如食べる（たべる）。<br>
        按「あいうえお」的顺序，い在う之前，え在う之后。上一段和下一段的变形方法相同。</li>
    </ol>
    <p><b>记住五段例外</b>　切る（きる，切断）、帰る（かえる，回去）、走る（はしる，跑）都归一类。和切る同音的着る（きる，穿）归二类。</p>
  </details>`;
  const first=s=>["tail","godan","ichidan","exceptions","irregular","group"].includes(s.mode);
  function example(s,line){
    const {v,form:n,zh,left}=line;
    const audio=v.clip?button("listen",icon("speaker"),"listen",`data-clip="${v.clip}" aria-label="播放词典形${v.word}"`):"";
    const base=`<section><b lang="ja">${v.word}</b>${audio}<span>${v.kana} · ${v.meaning}</span></section>`;
    if(s.mode==="tail"){
      return `<div class="grammarExample verbExample">${base}
        <div><mark>词尾「${tail(v)}」</mark><small>${v.kana.slice(0,-1)} ＋ ${tail(v)}　·　最后一拍在う段</small></div></div>`;
    }
    if(s.mode==="contrast"){
      return `<div class="grammarExample verbExample">${base}<div class="fourForms">
        ${labels.map((label,j)=>`<div><small>${label}</small><b lang="ja">${v.word==="来る"?"<ruby>来<rt>き</rt></ruby>":v.stem}<mark>${endings[j]}</mark></b></div>`).join("")}
      </div></div>`;
    }
    const gloss=first(s)?reason(v):reading(v,n);
    const end=zh?.endsWith("？")?"か。":"。";
    return `<div class="grammarExample verbExample">
      ${base}
      <div>${first(s)?`<mark>${groupName(v)}</mark>`:`<b lang="ja">${v.stem}<mark>${endings[n]}</mark></b>`}<small>${gloss}</small></div>
      ${left?`<p><strong lang="ja">${left}${polite(v,n)}${end}</strong><br>${line.reading}${reading(v,n)}${end}<br>${zh}</p>`:
      first(s)? "":`<span>${groupName(v)}　·　${labels[n]}</span>`}</div>`;
  }
  // Each introductory lesson tests its own rule in two rounds. Keep the original
  // word pools intact because learned() also validates existing review records.
  function classificationQuestions(s,shuffle,bank){
    function quiz(line,mode,prompt,hint,answer,others,correction,cue=""){
      const choices=[...new Set(others)].filter(x=>x!==answer);
      const options=shuffle([answer,...shuffle(choices).slice(0,3)]);
      return {grammar:true,verb:true,mode,prompt,cue,hint,options,answer:options.indexOf(answer),correction,line};
    }
    const round=fn=>shuffle(s.pool).map(line=>fn(line,line.v));
    const pick=(line,pool)=>ask(line,"pick",4,shuffle,pool);
    if(s.mode==="tail"){
      const single=round(line=>ask(line,"tail",4,shuffle));
      const pairs=round((line,v)=>{
        const other=shuffle(s.pool).find(l=>tail(l.v)!==tail(v)).v;
        const a=tail(v),b=tail(other),prompt=v.word+"・"+other.word;
        return quiz(line,"tailPair",prompt,"按顺序选出两个词尾",a+"・"+b,
          [b+"・"+a,a+"・"+a,b+"・"+b],prompt+" → "+a+"・"+b);
      });
      return [...single,...pairs];
    }
    if(s.mode==="godan"){
      const simple=round((line,v)=>quiz(line,"nonRu","一类 · 五段","选出词尾不是「る」的动词",v.word,
        bank.filter(a=>tail(a)==="る").map(a=>a.word),v.word+" · 词尾「"+tail(v)+"」"));
      const examples=["分かる","作る","守る"].map(word=>({v:verbs.get(word),form:0}));
      const vowels=shuffle(examples).map(line=>ask(line,"vowel",4,shuffle));
      const match=shuffle(examples).map(line=>quiz(line,"matchVowel",segment(line.v)+" ＋ る",
        "选出符合这个词尾的五段动词",line.v.kana,examples.map(l=>l.v.kana),line.v.kana+" · "+reason(line.v)));
      return [...simple,...vowels,...match];
    }
    if(s.mode==="ichidan"){
      const vowels=round(line=>ask(line,"vowel",4,shuffle));
      const match=round((line,v)=>quiz(line,"ichidanType",segment(v)==="い段"?"い段 ＋ る（上一段）":"え段 ＋ る（下一段）",
        "选出对应的一段动词",v.kana,s.pool.filter(l=>segment(l.v)!==segment(v)).map(l=>l.v.kana),
        v.kana+" · "+reason(v)));
      return [...vowels,...match];
    }
    if(s.mode==="exceptions"){
      const compare=bank.filter(v=>v.g!==2 && tail(v)==="る" && ["い段","え段"].includes(segment(v)));
      return [...round((line,v)=>quiz(line,"compare",v.word,"这个动词是一类还是二类？",
        groupName(v),groups.slice(0,2),v.word+" · "+groupName(v),v.kana+" · "+v.meaning)),
        ...round(line=>pick(line,compare))];
    }
    if(s.mode==="irregular"){
      const types=round((line,v)=>quiz(line,"irregularType",v.word,"这个动词属于哪种不规则变化？",
        v.word==="来る"?"カ变":"サ变",["カ变","サ变"],reason(v),v.kana+" · "+v.meaning));
      return [...types,...round(line=>pick(line,bank))];
    }
    // Revisit a regular godan, an exception, two ichidan and both irregular patterns.
    const sample=stage=>shuffle(stages[stage].pool)[0];
    const review=[sample(1),shuffle(stages[3].pool).find(l=>l.v.g===0),
      ...shuffle(stages[2].pool).slice(0,2),stages[4].pool.find(l=>l.v.word==="来る"),
      shuffle(stages[4].pool).find(l=>l.v.word!=="来る")];
    return [...round(line=>ask(line,"group",3,shuffle)),...shuffle(review).map(line=>pick(line,bank))];
  }
  function ask(line,mode,size,shuffle,bank=all,known=4){
    const {v,form:n}=line;
    const target=polite(v,n);
    let prompt=v.word,cue=v.kana+" · "+v.meaning,answer,others,hint;
    if(mode==="group"){
      answer=groupName(v);others=groups;hint="这个动词属于哪一类？";
    }else if(mode==="pick"){
      prompt=groupName(v);cue="";answer=v.word;others=bank.filter(a=>a.g!==v.g).map(a=>a.word);hint="选出属于这一类的动词";
    }else if(mode==="tail"){
      answer=tail(v);others=[..."うくぐすつぬぶむる"];hint="找出词典形的最后一拍";cue=v.meaning;
    }else if(mode==="vowel"){
      answer=segment(v);others=["あ段","い段","う段","え段","お段"];hint="る 前一拍的元音在哪一段？";
    }else if(mode==="reverse"){
      prompt=target;cue=reading(v,n);answer=v.word;others=bank.filter(a=>a.word!==answer).map(a=>a.word);
      hint="还原词典形";
    }else if(mode==="meaning"){
      prompt=target;cue=v.word+" · "+v.meaning;answer=labels[n];others=labels;hint="判断时态和肯否";
    }else{
      const kana=mode==="kana";
      const scene=mode==="scene";
      answer=kana?reading(v,n):target;
      if(scene){
        prompt=line.left+"＿"+(line.zh.endsWith("？")?"か。":"。");
        cue=line.zh+"（"+v.word+"）";hint="用合适的ます形补全句子";
      }else{
        hint=kana?"选择变形后的假名读音":"选择符合提示的ます形";
        cue=v.meaning+" · "+labels[n];
      }
      const base=kana?v.kana:v.word,root=base.slice(0,-1);
      const variants=[base,root,root+"り",root+"い",root+"し",root+"き",root+"ち",root+"み"];
      const errors=variants.map(a=>a+endings[n]).filter(a=>a!==answer);
      const forms=endings.slice(0,known).map((_,j)=>kana?reading(v,j):polite(v,j)).filter(a=>a!==answer);
      const choices=scene||mode==="contrast"||n!==0||size===6?[...forms,...shuffle(errors)]:shuffle(errors);
      others=[...new Set(choices)].slice(0,size-1);
    }
    const options=shuffle([answer,...shuffle(others.filter(a=>a!==answer)).slice(0,size-1)]);
    const correction=mode==="group"||mode==="pick"?v.word+" · "+groupName(v):
      mode==="tail"||mode==="vowel"?v.kana+" · "+answer:
      mode==="meaning"?target+" · "+answer:v.word+" → "+target+"（"+reading(v,n)+"）";
    return {grammar:true,verb:true,mode,prompt,cue,hint,options,answer:options.indexOf(answer),correction,line};
  }
  function questions(s,shuffle){
    const index=stages.indexOf(s);
    const bank=[...new Set(stages.slice(0,index+1).flatMap(stage=>stage.pool?.map(line=>line.v)||[]))];
    if(first(s))return classificationQuestions(s,shuffle,bank);
    const known=Math.max(1,Math.min(4,index-11));
    if(s.boss){
      const pool=stages.slice(0,index).filter(g=>!g.boss);
      const more=[];
      while(pool.length+more.length<s.count)more.push(...shuffle(pool).slice(0,s.count-pool.length-more.length));
      const decks=new Map(pool.map(unit=>[unit,shuffle(unit.pool)]));
      return shuffle([...pool,...more].map((g,i)=>{
        const line=decks.get(g).pop();
        let mode=i%3===1?"kana":"contrast";
        if(first(g))mode="pick";
        else if(g.mode==="scene")mode="scene";
        else if(g.mode==="reverse")mode="reverse";
        return ask(line,mode,6,shuffle,bank,known);
      }));
    }
    const modes={
      form:["form","kana"],contrast:["contrast","meaning"],reverse:["reverse","contrast"],scene:["scene","contrast"]
    }[s.mode];
    return modes.flatMap(mode=>shuffle(s.pool).map(line=>ask(line,mode,4,shuffle,bank,known)));
  }
  const themes=["三类动词","分类速选","ます形","假名变换","非过去否定","过去表达","时态肯否","还原原形","会话填空","综合变形"];
  function wrongStem(v){
    if(v.g===2)return v.word==="来る"?"来り":v.word.slice(0,-1);
    if(v.g===1)return v.stem+"り";
    return tail(v)==="る"?v.word.slice(0,-1):v.word;
  }
  function challenge(tier,shuffle){
    if(tier>10){
      return Array.from({length:9},()=>{
        const pairs=[],size=tier-5,answer=Math.floor(Math.random()*size);
        const deck=shuffle(all.filter(v=>v.word.length<=3));
        for(let i=0;i<size;i++){
          const v=deck[i%deck.length], n=Math.floor(Math.random()*4);
          const roman=polite(v,n);
          pairs.push({text:v.word,roman,reading:i===answer?wrongStem(v)+endings[n]:roman});
        }
        const a=pairs[answer];
        return {pairs,answer,correction:a.text+" → "+a.roman};
      });
    }
    const mode=["group","pick","form","kana","form","contrast","meaning","reverse","scene","contrast"][tier-1];
    const bank=tier===9?stages.slice(18,23).flatMap(s=>s.pool):all.map((v,i)=>({v,form:tier<=4?0:tier===5?1:tier===6?2+i%2:i%4}));
    return shuffle(bank).slice(0,9).map(line=>ask(line,mode,tier>=8?6:4,shuffle));
  }
  function learned(count){
    const words=stages.slice(0,count).flatMap(s=>s.boss?[]:s.pool.map(l=>l.v));
    return [...new Set(words)];
  }
  return {stages,pages,questions,challenge,themes,classification,example,all,learned};
})();

Coast.emblem=`<svg class="towerIcon" viewBox="0 0 100 100" aria-hidden="true" stroke="#25495d" stroke-width="3" stroke-linejoin="round">
      <circle cx="50" cy="50" r="45" fill="#88e1f4"/><path d="M16 44L46 38 50 10 56 38 85 44 56 48 50 76 46 48Z" fill="#fff1bf" stroke="none"/>
      <path d="M32 81L42 36H59L68 81Z" fill="#fff9d9"/><path fill="#f26043" d="M37 59L40 45H61L64 59ZM32 82L35 70H66L68 82Z"/>
      <path d="M37 37V21H63V37Z" fill="#ffb437"/><path d="M31 22L50 8 69 22Z" fill="#f75e46"/><path d="M31 36H69M50 22V36"/>
      <path d="M12 74Q24 63 37 76T63 76T89 74Q81 92 50 96Q23 93 12 74" fill="#2887be" stroke="#fff8de" stroke-width="4"/></svg>`;
Coast.souvenirs=[
  ["train", "电车", 300, "電車", "でんしゃ", "densha", "明日、電車に乗ります。", "明天坐电车。"],
  ["waves", "海浪", 200, "海", "うみ", "umi", "昨日、海で泳ぎました。", "昨天在海里游了泳。"],
  ["ticket", "车票", 250, "切符", "きっぷ", "kippu", "もう切符を買いましたか。", "已经买车票了吗？"],
  ["camera", "相机", 250, "カメラ", "カメラ", "kamera", "今日はカメラを使いません。", "今天不用相机。"]
];

Coast.pictures=({repeat,flower,burst})=>({
    train:`<rect x="22" y="6" width="68" height="72" rx="15" fill="#168779"/><path d="M22 24H90V57H22Z" fill="#fff0ba"/><rect x="29" y="28" width="54" height="23" rx="5" fill="#9cd9eb"/><path d="M56 28V51M39 79L28 92M73 79L84 92M34 86H78M46 16H66"/><circle cx="37" cy="66" r="5" fill="#ffe87b"/><circle cx="75" cy="66" r="5" fill="#ffe87b"/>`,
    waves:`<circle cx="56" cy="48" r="42" fill="#a0e4ff"/><circle cx="66" cy="29" r="13" stroke="none" fill="#ffaf5e"/><path d="M13 68Q28 74 36 46Q44 15 80 47Q51 40 57 65Q61 80 97 60Q70 114 13 68Z" fill="#3982c5"/><path d="M25 64Q40 64 44 43Q52 27 78 46" fill="none" stroke="#fff" stroke-width="6"/>`,
    ticket:`<g transform="rotate(-17 56 48)"><path d="M8 18H104V37Q89 48 104 59V78H8V59Q22 48 8 37Z" fill="#ffbd59"/><path d="M77 18V78" stroke-dasharray="5 4"/><path d="M27 37H60L51 28M60 37L51 46M27 58H60" fill="none" stroke-width="5"/></g>`,
    camera:`<path d="M9 25H32L39 12H74L80 25H103V83H9Z" fill="#405b7c"/><rect x="10" y="36" width="92" height="36" fill="#f4c991"/><circle cx="56" cy="53" r="25" fill="#fff3df"/><circle cx="56" cy="53" r="17" fill="#377d9d"/><circle cx="51" cy="47" r="6" fill="white" stroke="none"/>`
});

if(typeof module!=="undefined")module.exports=Coast;
