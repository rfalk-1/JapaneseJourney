"use strict";

const Furano=(()=>{
  const pages=["一类形容词","二类形容词","喜好与能力","比较句"];
  const lessons=[];
  // A bracket marks both the highlighted phrase on the card and the target in a gap.
  function unit(title,pattern,rule,lines,choices){
    const pool=lines.trim().split("\n").map(row=>{
      const [,left,focus,right,zh]=row.match(/^(.*?)\[(.+?)\](.*?) (.+)$/);
      return {left,focus,right,ja:left+focus+right,zh};
    });
    const options=choices?choices.split(" "):pool.map(l=>l.focus);
    if(pool.length!==6||new Set(options).size!==6||pool.some(l=>!options.includes(l.focus)))throw Error(title);
    lessons.push({title,pattern,rule,pool,options,unitIndex:lessons.length});
  }
  unit("认识一类形容词","名词 は い形容词 です","一类形容词也叫 い形容词，词典形以 い 结尾。描述事物时，保留 い 再加 です。比如「山は高いです」。",`
山は[高い]です。 山很高。
この駅は[大きい]です。 这座车站很大。
この花は[小さい]です。 这朵花很小。
道は[長い]です。 路很长。
今日は[暑い]です。 今天很热。
部屋は[明るい]です。 房间很明亮。`);
  unit("くないです · 非过去否定","高い → 高くないです","把末尾的 い 换成 くない，再加 です。小さい 只换最后一个 い，变成 小さくないです。也可以用 くありません。",`
山は[高くない]です。 山不高。
この駅は[大きくない]です。 这座车站不大。
この花は[小さくない]です。 这朵花不小。
道は[長くない]です。 路不长。
今日は[暑くない]です。 今天不热。
部屋は[明るくない]です。 房间不明亮。`);
  unit("かったです · 过去肯定","暑い → 暑かったです","描述过去的情况，把末尾的 い 换成 かった，再接 です。注意小写的「っ」也占一拍。",`
昨日は[暑かった]です。 昨天很热。
朝は[寒かった]です。 早上很冷。
旅行は[楽しかった]です。 旅行很愉快。
道は[長かった]です。 当时路很长。
部屋は[明るかった]です。 当时房间很明亮。
駅は[大きかった]です。 当时车站很大。`);
  unit("くなかったです · 过去否定","寒くない → 寒くなかった","先变成 くない，再把 ない 的 い 换成 かった。寒い → 寒くない → 寒くなかったです，表示当时不冷。",`
昨日は[暑くなかった]です。 昨天不热。
朝は[寒くなかった]です。 早上不冷。
旅行は[楽しくなかった]です。 旅行并不愉快。
道は[長くなかった]です。 当时路不长。
部屋は[明るくなかった]です。 当时房间不明亮。
駅は[大きくなかった]です。 当时车站不大。`);
  unit("いい 的特殊变化","いい → よくない・よかった","いい 表示好。否定和过去形式都从 よい 变来。过去否定是 よくなかったです。对比 高い，它按普通规则变化。",`
今日は天気が[いい]です。 今天天气很好。
今日は天気が[よくない]です。 今天天气不好。
昨日は天気が[よかった]です。 昨天天气很好。
昨日は天気が[よくなかった]です。 昨天天气不好。
この本は[高い]です。 这本书很贵。
この本は[高くない]です。 这本书不贵。`);
  unit("い形容词修饰名词","い形容词 ＋ 名词","把形容词直接放在名词前。比一比「山は高いです」是说山很高，「高い山」是高山。",`
[高い]山です。 是一座高山。
[白い]花です。 是一朵白花。
[長い]道です。 是一条长路。
[小さい]駅です。 是一座小车站。
[新しい]本です。 是一本新书。
[古い]時計です。 是一块旧表。`);

  unit("认识二类形容词","名词 は 二类形容词 です","二类形容词也叫 な形容词。放在 です 前时直接接 です。きれい（漂亮、干净）和 嫌い（讨厌）虽然以 い 结尾，也属于二类。",`
この町は[静か]です。 这座小镇很安静。
駅は[にぎやか]です。 车站很热闹。
この地図は[便利]です。 这张地图很方便。
花は[きれい]です。 花很漂亮。
母は[元気]です。 妈妈身体很好。
時間は[大切]です。 时间很宝贵。`);
  unit("ではありません · 非过去否定","静か → 静かではありません","和名词句的否定一样，把 です 换成 ではありません。口语也常说 じゃありません。きれい 的 い 要保留。",`
この町は[静かではありません]。 这座小镇不安静。
駅は[にぎやかではありません]。 车站不热闹。
この地図は[便利ではありません]。 这张地图不方便。
部屋は[きれいではありません]。 房间不干净。
今日は[元気ではありません]。 今天精神不好。
この問題は[簡単ではありません]。 这道题不简单。`);
  unit("でした 与 ではありませんでした","过去肯定／过去否定","二类形容词的过去肯定用 でした，过去否定用 ではありませんでした。形容词本身保持不变。",`
昨日は静か[でした]。 昨天很安静。
昨日は静か[ではありませんでした]。 昨天不安静。
駅はにぎやか[でした]。 当时车站很热闹。
駅はにぎやか[ではありませんでした]。 当时车站不热闹。
部屋はきれい[でした]。 当时房间很干净。
部屋はきれい[ではありませんでした]。 当时房间不干净。`,"です ではありません でした ではありませんでした かったです くなかったです");
  unit("な形容词修饰名词","二类形容词 ＋ な ＋ 名词","修饰名词时，二类形容词后加 な，一类形容词直接接名词。注意 きれいな花 和 白い花 的区别。",`
[静かな]町です。 是一座安静的小镇。
[にぎやかな]駅です。 是一座热闹的车站。
[きれいな]花です。 是一朵漂亮的花。
[便利な]地図です。 是一张方便的地图。
[白い]花です。 是一朵白花。
[新しい]駅です。 是一座新车站。`);
  unit("怎样和什么样","どうですか／どんな ＋ 名词","问感受用 どうですか，过去用 どうでしたか。问是什么样的事物时，用 どんな 接名词。",`
この町は[どう]ですか。 这座小镇怎么样？
旅行は[どう]でしたか。 旅行怎么样？
この本は[どう]ですか。 这本书怎么样？
富良野は[どんな]町ですか。 富良野是怎样的小镇？
これは[どんな]本ですか。 这是一本什么样的书？
田中さんは[どんな]人ですか。 田中是个怎样的人？`,"どう どんな どの どれ どこ いつ");


  unit("喜欢与讨厌","人 は 对象 が 好きです／嫌いです","用 は 引出说话的主角，用 が 标记喜欢或讨厌的事物。好き 和 嫌い 都是二类形容词。问喜欢什么可以说「何が好きですか」。",`
私は猫が[好き]です。 我喜欢猫。
私は犬が[嫌い]です。 我讨厌狗。
妹は音楽[が]好きです。 妹妹喜欢音乐。
兄は魚[が]嫌いです。 哥哥讨厌鱼。
私は旅行が[好き]です。 我喜欢旅行。
[何]が好きですか。 你喜欢什么？`,"好き 嫌い が を に 何");
  unit("擅长与能力","～が 上手です／下手です／できます","上手、下手 表示做得好或不好。できます 表示有能力做，分かります 表示懂。能力涉及的事物用 が 标出来。",`
姉は歌が[上手です]。 姐姐擅长唱歌。
弟は料理が[下手です]。 弟弟不擅长做饭。
私はテニスが[できます]。 我会打网球。
英語が[分かります]。 我懂英语。
私は料理が[できません]。 我不会做饭。
日本語が[分かりません]。 我不懂日语。`);
  unit("频率与程度","よく・時々・あまり・全然","よく 表示经常，時々 表示有时。あまり 接否定表示不太，全然 接否定表示完全不。いつも 是总是，毎日 是每天。",`
[よく]本を読みます。 经常读书。
[時々]映画を見ます。 有时看电影。
[あまり]肉を食べません。 不太吃肉。
[全然]泳ぎません。 完全不游泳。
[いつも]電車で行きます。 总是坐电车去。
[毎日]日記を書きます。 每天写日记。`);
  unit("列举几个例子","名词 や 名词 など","列举一部分事物时用 や，末尾可以加 など，表示“……等”。列出全部用 と，二选一用 か。",`
本[や]雑誌などを読みます。 读书、杂志等。
水[や]紅茶などを買います。 买水、红茶等。
猫や犬[など]が好きです。 喜欢猫、狗等。
パンや卵[など]を食べます。 吃面包、鸡蛋等。
本[と]雑誌を買います。 书和杂志两样都买。
水[か]紅茶を飲みます。 喝水或者红茶。`,"や など と か で を");
  unit("说明原因","原因 から、结果","在完整的句子后加 から，表示“因为……”。先说原因，再说结果。这里的 から 和表示时间起点的 から 用法不同。",`
[暑い]ですから、水を飲みます。 因为热，所以喝水。
[寒い]ですから、家にいます。 因为冷，所以待在家。
[便利]ですから、電車で行きます。 因为方便，所以坐电车去。
[静か]ですから、ここで読みます。 因为安静，所以在这里读书。
[安い]ですから、これを買います。 因为便宜，所以买这个。
[眠い]ですから、もう寝ます。 因为困了，所以这就睡觉。`);
  unit("问为什么","どうして ～ か／～ ですから","用 どうして 问原因。直接回答时，可以在 です 或 ます 后加 から。比如「どうして帰りますか」「眠いですから」。",`
[どうして]行きませんか。 为什么不去？
[どうして]ここで勉強しますか。 为什么在这里学习？
[どうして]電車で行きますか。 为什么坐电车去？
寒いです[から]。 因为天气冷。
静かです[から]。 因为这里安静。
便利です[から]。 因为方便。`,"どうして いつ どこへ から か どんな");

  unit("谁比谁更……","A は B より 形容词です","より 前面放比较的基准 B，真正描述的是 A。「山は丘より高いです」说的是山比丘陵高。",`
山は丘[より]高いです。 山比丘陵高。
今日は昨日[より]暑いです。 今天比昨天热。
兄は弟[より]背が高いです。 哥哥比弟弟个子高。
この本はあの本[より]安いです。 这本书比那本书便宜。
電車はバス[より]速いです。 电车比公交车快。
駅は学校[より]にぎやかです。 车站比学校热闹。`,"より から まで で に を");
  unit("强调更突出的一方","B より A のほうが ～","先说比较的基准，再用 のほうが 突出更符合描述的一方。左右顺序和上一关相反。「昨日より今日のほうが暑いです」仍然是今天更热。",`
昨日より今日[のほうが]暑いです。 比起昨天，今天更热。
今日より昨日[のほうが]寒かったです。 比起今天，昨天更冷。
バス[より]電車のほうが速いです。 比起公交车，电车更快。
電車[より]バスのほうが安いです。 比起电车，公交车更便宜。
駅より学校[のほうが]静かです。 比起车站，学校更安静。
学校[より]駅のほうが近いです。 比起学校，车站更近。`,"より のほうが から まで に を");
  unit("没有那么……","A は B ほど ＋ 否定","表示 A 不如 B 时，B 后用 ほど，句末用否定。比较「昨日より暑い」和「昨日ほど暑くない」。",`
今日は昨日ほど[暑くない]です。 今天没有昨天热。
バスは電車ほど[速くない]です。 公交车没有电车快。
丘は山ほど[高くない]です。 丘陵没有山高。
この道はあの道ほど[長くない]です。 这条路没有那条路长。
この駅は東京駅ほど[大きくない]です。 这座车站没有东京站大。
この本はあの本ほど[安くない]です。 这本书没有那本书便宜。`);
  unit("两者选哪一个","A と B と どちらが ～ か","比较两者时用 どちらが 提问。回答可以说「A のほうが ～」，也可以用 どちらも 表示两者都符合。",`
猫と犬と[どちらが]好きですか。 猫和狗更喜欢哪个？
夏と冬と[どちらが]好きですか。 夏天和冬天更喜欢哪个？
猫[のほうが]好きです。 我更喜欢猫。
夏[のほうが]好きです。 我更喜欢夏天。
[どちらも]好きです。 两个都喜欢。
[どちらも]便利です。 两个都方便。`,"どちらが のほうが どちらも から どんな どうして");
  unit("哪一个最……","范围 の中で ～ が 一番 ～","用 の中で 划出范围，が 标出最突出的一项，一番 表示最。三个以上的选项用 どれ 提问，问地点用 どこ。",`
季節の中で[春]が一番好きです。 四季里最喜欢春天。
季節の中で[冬]が一番寒いです。 四季里冬天最冷。
日本で[富士山]が一番高いです。 日本最高的是富士山。
この中で[どれ]が一番安いですか。 这些里哪个最便宜？
日本で[どこ]が一番好きですか。 在日本最喜欢哪里？
花の中で[桜]が一番好きです。 在花里最喜欢樱花。`);

  // Read the relationship in both directions. The first label is the answer.
  const comparisons=[
    [["哪里更高","山","丘陵"],["哪天更热","今天","昨天"],["谁个子更高","哥哥","弟弟"],
     ["哪本更便宜","这本书","那本书"],["哪个更快","电车","公交车"],["哪里更热闹","车站","学校"]],
    [["哪天更热","今天","昨天"],["哪天更冷","昨天","今天"],["哪个更快","电车","公交车"],
     ["哪个更便宜","公交车","电车"],["哪里更安静","学校","车站"],["哪里更近","车站","学校"]],
    [["哪天更热","昨天","今天"],["哪个更快","电车","公交车"],["哪里更高","山","丘陵"],
     ["哪条更长","那条路","这条路"],["哪座车站更大","东京站","这座车站"],["哪本更便宜","那本书","这本书"]]
  ];
  comparisons.forEach((set,i)=>set.forEach((pair,j)=>lessons[17+i].pool[j].comparison=pair));
  const readings={
    山:"やま",高:"たか",駅:"えき",大:"おお",花:"はな",小:"ちい",道:"みち",長:"なが",今日:"きょう",昨日:"きのう",
    暑:"あつ",部屋:"へや",明:"あか",朝:"あさ",寒:"さむ",旅行:"りょこう",楽:"たの",天気:"てんき",本:"ほん",白:"しろ",
    新:"あたら",古:"ふる",時計:"とけい",町:"まち",静:"しず",地図:"ちず",便利:"べんり",母:"はは",元気:"げんき",
    時間:"じかん",大切:"たいせつ",問題:"もんだい",簡単:"かんたん",富良野:"ふらの",田中:"たなか",人:"ひと",
    私:"わたし",猫:"ねこ",犬:"いぬ",好:"す",嫌:"きら",妹:"いもうと",兄:"あに",音楽:"おんがく",魚:"さかな",
    何:"なに",姉:"あね",歌:"うた",上手:"じょうず",弟:"おとうと",料理:"りょうり",下手:"へた",英語:"えいご",
    日本語:"にほんご",分:"わ",読:"よ",時々:"ときどき",映画:"えいが",見:"み",肉:"にく",食:"た",全然:"ぜんぜん",
    泳:"およ",電車:"でんしゃ",行:"い",毎日:"まいにち",日記:"にっき",書:"か",雑誌:"ざっし",水:"みず",紅茶:"こうちゃ",
    買:"か",卵:"たまご",飲:"の",家:"いえ",安:"やす",眠:"ねむ",寝:"ね",勉強:"べんきょう",丘:"おか",背:"せ",
    速:"はや",学校:"がっこう",近:"ちか",東京駅:"とうきょうえき",夏:"なつ",冬:"ふゆ",季節:"きせつ",中:"なか",
    春:"はる",一番:"いちばん",日本:"にほん",富士山:"ふじさん",桜:"さくら"
  };
  const lookup=new RegExp(Object.keys(readings).sort((a,b)=>b.length-a.length).join("|"),"g");
  const ruby=text=>text.replace(lookup,key=>"<ruby>"+key+"<rt>"+readings[key]+"</rt></ruby>");
  const stages=[];
  for(const [i,lesson] of lessons.entries()){
    const page=Math.floor(stages.length/6);
    stages.push({...lesson,advanced:true,grammar:true,script:pages[page],tip:lesson.pattern,
      count:12,limit:[47,51,55,61][page]});
    if(i===10||i===21){
      const mid=i===10;
      const tip=mid?"两类形容词 · 时态与修饰 · 六选一":"形容词、喜好与比较 · 六选一";
      stages.push({title:mid?"中场挑战":"花田之约",script:pages[page],pattern:tip,tip,boss:true,
        advanced:true,grammar:true,review:true,count:mid?24:30,limit:mid?99:135,groups:lessons.slice(0,i+1)});
    }
  }

  // Keep the adjective fixed in a form exercise. Only introduce forms up to the current lesson.
  function alternatives(group,line){
    const f=line.focus;
    const index=group.unitIndex;
    let forms=[];
    if([1,2,3,19].includes(index)){
      const stem=f.replace(/(?:くなかった|かった|くない)$/,"");
      const endings=["い","くない","かった","くなかった"];
      forms=endings.slice(0,Math.min(4,index+1)).map(e=>stem+e);
      if(index===1)forms.push(stem+"いくない",stem+"ない");
      if(index===2)forms.push(stem+"いかった");
    }else if(index===7){
      const word=f.replace("ではありません","");
      forms=[word+"です",word+"くないです",word+"なです"];
    }else if(index===9){
      const root=f.replace(/な$/,"");
      forms=[root,root+"な",root+"の",root+"です"];
    }else if(index===14 && (f==="と" || f==="や")){
      // と can also list examples before など. Avoid competing valid readings.
      const other=f==="や"?"と":"や";
      return group.options.map(x=>x===other?"に":x).filter(x=>x!==f);
    }else if(index===12 && line.left.includes("語")){
      return group.options.map(x=>x==="できます"?"読みます":x==="できません"?"読みません":x).filter(x=>x!==f);
    }
    const distractors=[...new Set([...forms,...group.options])].filter(x=>x!==f);
    return distractors;
  }
  function ask(group,line,mode,size,shuffle){
    if(mode==="compare"){
      const [question,correct,other]=line.comparison;
      const options=shuffle([correct,other,"两者一样","无法判断"]);
      return {grammar:true,mode:"zh",prompt:line.ja,cue:question+"？",hint:"根据句意判断",
        options,answer:options.indexOf(correct),correction:line.ja+" "+line.zh};
    }
    const gap=mode==="gap",toJa=mode==="ja";
    const prompt=gap?line.left+"＿"+line.right:toJa?line.zh:line.ja;
    const key=gap?"focus":toJa?"ja":"zh";
    const answer=line[key];
    let wrong;
    if(gap){
      const pool=alternatives(group,line);
      const same=pool.filter(v=>!group.options.includes(v));
      const more=shuffle(pool.filter(v=>group.options.includes(v)));
      wrong=[...same,...more];
    }else{
      wrong=shuffle(group.pool.filter(l=>l!==line).map(l=>l[key]));
    }
    const options=shuffle([answer,...wrong.slice(0,size-1)]);
    return {grammar:true,mode,prompt,cue:gap?line.zh:"",options,answer:options.indexOf(answer),
      hint:gap?"按中文补全句子":toJa?"选择对应的日语":"选择对应的中文",correction:line.ja+" "+line.zh};
  }
  function questions(stage,shuffle){
    if(stage.boss){
      const topics=stage.groups;
      const order=[...topics];
      while(order.length<stage.count)order.push(...shuffle(topics).slice(0,stage.count-order.length));
      const decks=new Map(topics.map(g=>[g,shuffle(g.pool)]));
      return shuffle(order).map((g,j)=>ask(g,decks.get(g).pop(),["gap","ja","gap","zh"][j%4],6,shuffle));
    }
    const first=shuffle(stage.pool).map((line,i)=>ask(stage,line,line.comparison&&i%2===0?"compare":"gap",4,shuffle));
    const second=shuffle(stage.pool).map((line,i)=>ask(stage,line,i%2?"ja":"zh",4,shuffle));
    return [...first,...second];
  }
  const themes=["い形容词","过去与否定","特殊变化","な形容词","名词修饰","喜好与能力","频率与原因","比较方向","两者与最","综合辨析"];
  const topics=[
    [["高い","高"],["高くない","不高"],["高かった","以前高"],["高くなかった","以前不高"]],
    [["いい","好"],["よくない","不好"],["よかった","以前好"],["よくなかった","以前不好"]],
    [["静かな町","安静的小镇"],["白い花","白花"],["長い道","长路"],["古い本","旧书"],["新しい駅","新车站"]],
    [["好き","喜欢"],["嫌い","讨厌"],["上手","擅长"],["下手","不擅长"],["できます","能够"]],
    [["よく読む","经常读"],["時々読む","有时读"],["毎日読む","每天读"],["全然読みません","完全不读"]],
    [["より","比"],["どちらも","两者都"],["どちらが","两者中哪个"],["一番","最"],["どうして","为什么"]]
  ];
  const bank=topics.flat();
  function spot(tier,shuffle){
    const size=tier-5,answer=Math.floor(Math.random()*size),pairs=[];
    let deck=[];
    for(let i=0;i<size;i++){
      if(!deck.length)deck=shuffle(bank);
      const item=deck.pop(),[text,roman]=item;
      const group=topics.find(t=>t.includes(item));
      const reading=i===answer?shuffle(group.filter(p=>p!==item))[0][1]:roman;
      pairs.push({text,roman,reading});
    }
    return {pairs,answer,correction:pairs[answer].text+" · "+pairs[answer].roman};
  }
  function challenge(tier,shuffle){
    if(tier>10)return Array.from({length:9},()=>spot(tier,shuffle));
    const [from,to,...modes]=[
      [0,2,"gap","zh"],[2,4,"gap","zh"],[4,6,"gap","ja"],[6,9,"gap","zh"],
      [5,11,"gap","ja"],[11,13,"gap","zh","ja"],[13,17,"gap","ja"],
      [17,20,"gap","zh"],[20,22,"gap","ja"],[0,22,"gap","zh","ja"]
    ][tier-1];
    const pool=lessons.slice(from,to).flatMap(g=>g.pool.map(l=>[g,l]));
    return shuffle(pool).slice(0,9).map(([g,line],j)=>ask(g,line,modes[j%modes.length],tier>=8?6:4,shuffle));
  }
  return {pages,stages,ruby,questions,themes,challenge};
})();

Furano.emblem=`<svg class="towerIcon" viewBox="0 0 100 100" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
  <circle cx="50" cy="50" r="46" fill="#a3dfef" stroke="#483869" stroke-width="4"/>
  <path d="M10 68Q31 55 50 66Q73 50 91 68Q80 94 50 94T10 68" fill="#9fc951"/>
  <path d="M29 83L39 34H61L71 83Z" fill="#fff4cb" stroke="#5d3852" stroke-width="3"/>
  <path d="M32 35L50 16 68 35Z" fill="#ec5946" stroke="#5d3852" stroke-width="3"/>
  <path d="M43 83V70A7 7 0 0 1 57 70V83Z" fill="#935249"/>
  <g stroke="#5d3852" stroke-width="3">
    ${[32,122,212,302].map(deg=>`<path transform="rotate(${deg} 50 42)" d="M50 42V9H61L57 32H50" fill="#fffbea"/>`).join("")}
    <circle cx="50" cy="42" r="6" fill="#ffc75c"/>
  </g>
  <path d="M17 78Q34 73 52 81Q72 74 83 78Q69 95 50 94Q32 94 17 78" fill="#9468cd"/>
  <path stroke="#eac7ff" stroke-width="4" d="M26 81L40 85M56 87L70 82"/>
</svg>`;
Furano.souvenirs=[
  ["lavender","花",200,"花","はな","hana","白い花が好きです。","我喜欢白花。"],
  ["butterfly","蝴蝶",250,"蝶","ちょう","chō","きれいな蝶です。","是只漂亮的蝴蝶。"],
  ["breeze","风",250,"風","かぜ","kaze","今日は風が強いです。","今天风很大。"],
  ["rainbow","彩虹",300,"虹","にじ","niji","虹がきれいでした。","彩虹很漂亮。"]
];
Furano.pictures=()=>({
  lavender:'<path d="M55 86Q54 57 56 24M55 83L31 46M56 85L79 42" stroke="#49875b" stroke-width="5"/><path fill="#8ac75c" d="M54 84Q29 84 23 63Q48 61 54 84ZM57 85Q61 63 91 63Q83 85 57 85Z"/>'+
    [[55,10,0],[25,25,-28],[85,20,28]].map(([x,y,a])=>`<g transform="translate(${x} ${y}) rotate(${a})" fill="#b79aef"><ellipse rx="6" ry="8"/><path fill="#9370d7" d="M0 24Q-17 18-11 7Q-1 6 0 12Q9 3 12 9Q18 18 0 24Z"/><path fill="#8059c6" d="M0 36Q-19 32-13 20Q-9 16 0 24Q8 16 13 21Q17 32 0 36Z"/></g>`).join(""),
  butterfly:'<path fill="#9c82ea" d="M54 45C38 5 2 1 9 32Q12 51 34 54C4 73 34 103 55 64C77 101 105 74 78 54Q103 49 104 24C105 2 74 9 59 45Z"/><path fill="#ffb0ad" d="M44 47Q18 41 18 22Q34 21 44 47ZM67 47Q78 20 95 21Q94 42 67 47Z"/><path d="M55 42Q56 18 40 20M58 40Q63 16 73 22"/><ellipse cx="56" cy="53" rx="6" ry="18" fill="#694366"/><g fill="#ffde82"><circle cx="36" cy="69" r="7"/><circle cx="76" cy="69" r="7"/></g>',
  breeze:'<g stroke="#427599" stroke-width="6"><path d="M10 40H60C88 40 80 3 60 13Q52 17 54 25M23 54H87C111 54 101 22 87 32M13 68H58C87 68 68 104 52 83"/></g><path fill="#92cb5c" d="M14 13Q40 10 41 32Q18 35 14 13ZM83 77Q81 61 104 63Q104 80 83 77Z"/>',
  rainbow:'<path fill="#fe7166" d="M8 69A48 48 0 0 1 104 69Z"/><path fill="#ffd45e" d="M17 69A39 39 0 0 1 95 69Z"/><path fill="#65c788" d="M26 69A30 30 0 0 1 86 69Z"/><path fill="#76b9e3" d="M35 69A21 21 0 0 1 77 69Z"/><path fill="#fffdf5" d="M44 69A12 12 0 0 1 68 69M11 82C-3 82 3 61 13 65C18 47 37 49 39 66C56 62 58 82 45 82ZM71 82C57 82 56 64 74 65C79 46 98 52 99 66C112 66 111 82 101 82Z"/>'
});
if(typeof module!=="undefined")module.exports=Furano;
