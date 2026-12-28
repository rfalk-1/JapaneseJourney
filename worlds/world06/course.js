"use strict";

const Tokyo=(()=>{
  const pages=["时间与出行","交通路线","日常活动","工具与授受"];
  const lessons=[];
  // Each group has six distinct bilingual examples. A bracket marks the tested expression.
  function unit(title,pattern,rule,choices,lines){
    const options=choices.split(" ");
    const pool=lines.trim().split("\n").map(row=>{
      const [,left,focus,right,zh]=row.match(/^(.*?)\[(.+?)\](.*?) (.+)$/);
      if(!options.includes(focus))throw Error(title+" 缺少选项 "+focus);
      return {left,focus,right,zh,ja:left+focus+right};
    });
    lessons.push({title,pattern,rule,options,pool});
  }
  // Specific times, intervals and questions before combining time and movement.
  unit("几点做什么","具体时刻 に 动词","数字加 時（じ）表示几点，再加 半（はん）表示半点。具体时刻后用 に，如 六時に起きます。今日、明日、毎日 后通常省去 に。","に で へ を の と",`
六時[に]起きます。 六点起床。
七時半[に]起きます。 七点半起床。
八時[に]勉強します。 八点学习。
十時[に]寝ます。 十点睡觉。
十一時[に]寝ました。 十一点睡了。
毎朝七時[に]起きます。 每天早上七点起床。`);
  unit("从几点到几点","时间 から 时间 まで","から 表示开始，まで 表示结束。两者可以分开用。说课程的起止时间，可以直接用 です 结句。","から まで の と へ を",`
九時[から]勉強します。 从九点开始学习。
十時[まで]勉強します。 学习到十点。
授業は八時[から]です。 课从八点开始。
授業は三時[まで]です。 课到三点结束。
九時[から]十時まで読みます。 从九点读到十点。
二時から五時[まで]勉強しました。 从两点学到了五点。`);
  unit("问时间","何時に・何時から・何時まで","何時（なんじ）问几点。问动作发生的时刻用 何時に，问起止时间用 何時から 或 何時まで。いつ 问什么时候，范围更广。","何時に 何時から 何時まで いつ 何時 どこ",`
毎朝[何時に]起きますか。 每天早上几点起床？
[何時に]寝ましたか。 几点睡的？
授業は[何時から]ですか。 课从几点开始？
授業は[何時まで]ですか。 课到几点结束？
試験は[いつ]ですか。 考试是什么时候？
今[何時]ですか。 现在几点？`);
  unit("去、来、回","地点 へ 行きます／来ます／帰ります","助词 へ 读 e，标出移动的方向。行きます 是去，来ます 是向说话人所在的一方来，帰ります 是回到家等原来的地方。","へ で を の と から",`
学校[へ]行きます。 去学校。
駅[へ]行きます。 去车站。
図書館[へ]行きました。 去了图书馆。
友達が家[へ]来ます。 朋友来我家。
家[へ]帰ります。 回家。
明日東京[へ]帰ります。 明天回东京。`);
  unit("从哪里来","出发地 から 来ます","から 也能标出出发地。比如「大阪から来ました」是从大阪来的。问从哪里来，用 どこから。","から へ を で と の",`
大阪[から]来ました。 从大阪来的。
東京[から]来ました。 从东京来的。
どこ[から]来ましたか。 从哪里来的？
母は京都[から]来ます。 妈妈从京都来。
学校[から]帰りました。 从学校回来了。
明日大阪[から]帰ります。 明天从大阪回来。`);
  unit("和谁一起","人 と 动词","と 放在人后面表示一起做某事。问和谁一起用 誰と（だれと）。一个人做某事可以说 一人で（ひとりで）。","と で の から を へ",`
友達[と]学校へ行きます。 和朋友一起去学校。
母[と]東京へ行きます。 和妈妈一起去东京。
兄[と]家へ帰ります。 和哥哥一起回家。
誰[と]来ましたか。 和谁一起来的？
一人[で]来ました。 一个人来的。
一人[で]旅行します。 独自旅行。`);
  unit("乘什么去","交通工具 で 动词","交通工具后用 で，表示乘坐或使用它出行。电车是 電車，公交车是 バス，自行车是 自転車。","で と へ の を から",`
電車[で]学校へ行きます。 乘电车去学校。
バス[で]駅へ行きます。 坐公交车去车站。
車[で]家へ帰ります。 坐汽车回家。
自転車[で]来ました。 骑自行车来的。
タクシー[で]空港へ行きます。 坐出租车去机场。
飛行機[で]大阪へ行きました。 坐飞机去了大阪。`);
  unit("从这里到那里","起点 から 终点 まで","地名后也可以用 から 和 まで。先说从哪里出发，再说到哪里为止。交通工具后用 で。","から まで で と の を",`
家[から]駅まで行きます。 从家到车站去。
駅から学校[まで]行きます。 从车站到学校去。
東京[から]京都まで行きます。 从东京到京都去。
空港からホテル[まで]行きます。 从机场到酒店去。
駅から家までバス[で]帰ります。 从车站坐公交车回家。
大阪から東京まで電車[で]行きます。 从大阪坐电车去东京。`);
  unit("问出行安排","いつ・どこへ・誰と・何で","问交通方式用 何で（なんで）。这里的意思是乘什么。看中文提示，分清问的是时间、目的地、同伴还是交通方式。","いつ どこへ 誰と 何で どこから 何時に",`
[いつ]京都へ行きますか。 什么时候去京都？
明日[どこへ]行きますか。 明天去哪里？
[誰と]東京へ行きましたか。 和谁一起去了东京？
[何で]学校へ行きますか。 乘什么去学校？
[どこから]来ましたか。 从哪里来的？
[何時に]家へ帰りますか。 几点回家？`);
  unit("安排一天的行程","时间 に ＋ 交通工具 で ＋ 地点 へ","把要说的内容分开。八時に 是八点，電車で 是乘电车，学校へ 是去学校。同行的人后面用 と。","に と で から まで の",`
八時[に]電車で行きます。 八点坐电车去。
七時半[に]家へ帰ります。 七点半回家。
友達[と]バスで行きます。 和朋友一起坐公交车去。
母[と]空港へ行きました。 和妈妈一起去了机场。
明日車[で]学校へ行きます。 明天坐汽车去学校。
九時に電車[で]来ます。 九点坐电车来。`);
  unit("哪一趟行程","行きます・来ます・帰ります","结合方向和时态判断行程。留意 ました 表示过去，ません 表示否定，ませんでした 表示过去否定。","行きます 来ます 帰ります 行きました 来ません 帰りませんでした",`
明日京都へ[行きます]。 明天去京都。
友達が家へ[来ます]。 朋友来我家。
六時に家へ[帰ります]。 六点回家。
昨日大阪へ[行きました]。 昨天去了大阪。
先生は今日[来ません]。 老师今天不来。
昨日家へ[帰りませんでした]。 昨天没回家。`);

  unit("动作的对象","名词 を 动词","を 作助词读 o。吃什么、喝什么、读什么，动作直接涉及的事物后面用 を。","を へ に と から の",`
パン[を]食べます。 吃面包。
紅茶[を]飲みます。 喝红茶。
本[を]読みます。 读书。
手紙[を]書きます。 写信。
切符[を]買いました。 买了车票。
テレビ[を]見ません。 不看电视。`);
  unit("在哪里做","地点 で ＋ 名词 を 动词","做动作的地方用 で。「図書館で本を読みます」里，图书馆是读书的地方，书是读的对象。","で へ に の と まで",`
家[で]ご飯を食べます。 在家吃饭。
学校[で]勉強します。 在学校学习。
駅[で]切符を買います。 在车站买车票。
図書館[で]本を読みます。 在图书馆读书。
教室[で]手紙を書きました。 在教室写了信。
カフェ[で]紅茶を飲みました。 在咖啡馆喝了红茶。`);
  unit("在、去、做","地点 に います／へ 行きます／で 动词","人在某处用 に，去某处可以用 へ 或 に，在某处做事用 で。比较同一个地点后面的助词。","に へ で を と の",`
学校[に]います。 在学校。
学校[へ]行きます。 去学校。
学校[で]本を読みます。 在学校读书。
駅[に]います。 在车站。
駅[へ]行きました。 去了车站。
駅[で]切符を買いました。 在车站买了车票。`);
  unit("问做什么","何を・どこで・誰と","何を（なにを）问动作的对象，どこで 问动作发生的地点。「何をしますか」是问做什么。","何を どこで 誰と 何時に いつ どこへ",`
朝[何を]食べますか。 早上吃什么？
明日[何を]しますか。 明天做什么？
[どこで]本を買いましたか。 在哪里买的书？
[どこで]勉強しますか。 在哪里学习？
[誰と]ご飯を食べますか。 和谁一起吃饭？
[何時に]朝ご飯を食べますか。 几点吃早饭？`);
  unit("选一样东西","名词 か 名词","两个名词之间的 か 表示“或者”，从中选一项。对比 と，它可以把两样东西一起列出来。","か と に の で へ",`
水[か]紅茶を飲みます。 喝水或者红茶。
水[と]紅茶を買います。 水和红茶都买。
パン[か]ご飯を食べます。 吃面包或者米饭。
パン[と]卵を食べます。 面包和鸡蛋都吃。
本[か]雑誌を読みます。 读书或者杂志。
本[と]雑誌を買いました。 书和杂志都买了。`);
  unit("点单与购物","名词 を ください","向店员点单或要东西，可以说「～をください」。这里把 ください 作为固定表达，前面接想要的物品。","水 紅茶 パン 地図 切符 雑誌",`
[水]をください。 请给我水。
[紅茶]をください。 请给我红茶。
[パン]をください。 请给我面包。
[地図]をください。 请给我地图。
[切符]をください。 请给我车票。
[雑誌]をください。 请给我杂志。`);

  unit("用什么做","工具或语言 で 动词","で 除了标出地点和交通方式，还可以表示工具或语言。比如 鉛筆で 是用铅笔，日本語で 是用日语。","で と から に の へ",`
鉛筆[で]名前を書きます。 用铅笔写名字。
ペン[で]手紙を書きます。 用笔写信。
はし[で]ご飯を食べます。 用筷子吃饭。
日本語[で]話します。 用日语说话。
中国語[で]手紙を書きました。 用中文写了信。
電話[で]友達と話します。 在电话里和朋友交谈。`);
  unit("把东西送给别人","人 に 物 を あげます","从送出者的角度说。に 前面是收礼人，を 前面是送出的物品。あげます 表示给别人。","に を で と の まで",`
友達[に]本をあげます。 送书给朋友。
妹[に]花をあげました。 送了花给妹妹。
弟[に]切符をあげます。 把车票给弟弟。
友達に写真[を]あげます。 把照片送给朋友。
姉に地図[を]あげました。 把地图给了姐姐。
弟に鉛筆[を]あげました。 把铅笔给了弟弟。`);
  unit("从别人那里收到","人 に／から 物 を もらいます","もらいます 表示收到。送出者后用 に 或 から，两种说法都可以。收到的物品后用 を。","に から を で の へ",`
友達[に]花をもらいました。 从朋友那里收到了花。
姉[から]本をもらいました。 从姐姐那里收到了书。
兄[に]切符をもらいます。 从哥哥那里拿到车票。
母から写真[を]もらいました。 从妈妈那里收到了照片。
父に時計[を]もらいました。 从爸爸那里收到了手表。
友達から地図[を]もらいます。 从朋友那里拿到地图。`);
  unit("谁送给谁","あげます 与 もらいます","看 は 前面的人。这个人送出东西用 あげます，收到东西用 もらいます。もう 和 ました 搭配时表示“已经做了”。","あげます もらいます あげました もらいました あげません もらいません",`
兄は妹に本を[あげます]。 哥哥要送书给妹妹。
妹は兄から本を[もらいます]。 妹妹将从哥哥那里收到书。
父は母に花を[あげました]。 爸爸送了花给妈妈。
母は父から花を[もらいました]。 妈妈从爸爸那里收到了花。
私はもう弟に切符を[あげました]。 我已经把车票给了弟弟。
私はもう姉から切符を[もらいました]。 我已经从姐姐那里拿到了车票。`);
  unit("约在哪里见面","地点 で 人 に 会います","会います（あいます）表示见面。见面地点用 で，见到的人可以用 に。双方约好相见时也常用 と。","で に を の へ から",`
駅[で]友達に会います。 在车站见朋友。
学校[で]先生に会いました。 在学校见到了老师。
図書館[で]先輩に会います。 在图书馆见前辈。
明日友達[に]会います。 明天见朋友。
昨日先生[に]会いました。 昨天见到了老师。
七時に駅で姉[に]会います。 七点在车站见姐姐。`);

  const readings={
    "一人":"ひとり","何時":"なんじ","何で":"なんで","何":"なに","今":"いま","毎朝":"まいあさ","今日":"きょう",
    "昨日":"きのう","明日":"あした","二時":"にじ","三時":"さんじ","五時":"ごじ","六時":"ろくじ","七時":"しちじ",
    "八時":"はちじ","九時":"くじ","十時":"じゅうじ","十一時":"じゅういちじ","半":"はん","試験":"しけん","授業":"じゅぎょう",
    "朝":"あさ","誰":"だれ","母":"はは","父":"ちち","兄":"あに","姉":"あね","私":"わたし","友達":"ともだち",
    "先生":"せんせい","先輩":"せんぱい","妹":"いもうと","弟":"おとうと","家":"いえ","学校":"がっこう","図書館":"としょかん",
    "駅":"えき","東京":"とうきょう","大阪":"おおさか","京都":"きょうと","空港":"くうこう","教室":"きょうしつ",
    "旅行":"りょこう","自転車":"じてんしゃ","電車":"でんしゃ","車":"くるま","飛行機":"ひこうき",
    "切符":"きっぷ","地図":"ちず","花":"はな","写真":"しゃしん","時計":"とけい","鉛筆":"えんぴつ","名前":"なまえ",
    "日本語":"にほんご","中国語":"ちゅうごくご","電話":"でんわ","手紙":"てがみ","本":"ほん","雑誌":"ざっし",
    "水":"みず","紅茶":"こうちゃ","朝ご飯":"あさごはん","ご飯":"ごはん","卵":"たまご",
    "起":"お","寝":"ね","勉強":"べんきょう","行":"い","来":"き","帰":"かえ","食":"た","飲":"の",
    "読":"よ","書":"か","買":"か","見":"み","話":"はな","会":"あ"
  };
  const lookup=new RegExp(Object.keys(readings).sort((a,b)=>b.length-a.length).join("|"),"g");
  const ruby=text=>text.replace(lookup,key=>"<ruby>"+key+"<rt>"+readings[key]+"</rt></ruby>");
  const stages=[];
  for(const [i,unit] of lessons.entries()){
    stages.push({...unit,advanced:true,grammar:true,tip:unit.pattern,count:12,limit:i<6?48:i<11?53:i<17?55:62});
    if(i===10||i===21){
      const mid=i===10;
      const tip=mid?"时间与路线 · 六选一":"全章助词与授受 · 六选一";
      stages.push({title:mid?"中场挑战":"东京暮色",pattern:tip,tip,boss:true,review:true,grammar:true,advanced:true,
        count:mid?24:30,limit:mid?102:138,groups:lessons.slice(0,i+1)});
    }
  }
  stages.forEach((s,i)=>s.script=pages[Math.floor(i/6)]);

  // Exclude other natural readings of the same cue before choosing distractors.
  function gapChoices(group,line){
    const options=group.options.slice();
    const exclude=(a,b,replace)=>{
      if(line.focus===a && options.includes(b))options[options.indexOf(b)]=replace;
    };
    if(/^(行|帰|来)/.test(line.right))exclude("へ","に","か");
    if(line.right.includes("もらい")){
      exclude("から","に","まで");
      exclude("に","から","まで");
    }
    exclude("何時に","いつ","誰の");
    exclude("何時に","何時","誰と");
    exclude("いつ","何時に","誰の");
    exclude("いつ","何時","どれ");
    return options;
  }
  function ask(group,line,mode,size,shuffle){
    const gap=mode==="gap",toJa=mode==="ja";
    const prompt=gap?line.left+"＿"+line.right:toJa?line.zh:line.ja;
    const cue=gap?line.zh:"";
    const key=gap?"focus":toJa?"ja":"zh",correct=line[key];
    const choices=gap?gapChoices(group,line):group.pool.map(l=>l[key]);
    const options=shuffle([correct,...shuffle(choices.filter(x=>x!==correct)).slice(0,size-1)]);
    const hint=gap?"按中文补全句子":toJa?"选择对应的日语":"选择对应的中文";
    return {grammar:true,mode,prompt,cue,hint,options,answer:options.indexOf(correct),correction:line.ja+" "+line.zh};
  }
  function questions(stage,shuffle){
    if(stage.boss){
      // Include every lesson once before drawing extra examples without replacement.
      const groups=stage.groups;
      const order=[...groups];
      while(order.length<stage.count)order.push(...shuffle(groups).slice(0,stage.count-order.length));
      const decks=new Map(groups.map(g=>[g,shuffle(g.pool)]));
      return shuffle(order).map((g,j)=>ask(g,decks.get(g).pop(),["gap","zh","ja"][j%3],6,shuffle));
    }
    const lines=shuffle(stage.pool);
    const modes=["gap","zh","ja"];
    const round=n=>shuffle(lines.map((line,i)=>ask(stage,line,modes[(i+n)%3],4,shuffle)));
    return [...round(0),...round(1)];
  }
  const themes=["时刻速读","方向与同伴","交通方式","起点和终点","动作与地点","点单与选择","工具与授受","助词速选","句意辨析","综合会话"];
  const pairsByTopic=[
    [["六時に","在六点"],["六時から","从六点起"],["六時まで","到六点为止"],["六時半","六点半"],["何時に","在几点"]],
    [["駅から","从车站出发"],["駅まで","到车站为止"],["駅で会う","在车站见面"],["家にいる","人在家里"],["家で読む","在家读"]],
    [["友達と","和朋友一起"],["誰と","和谁一起"],["一人で","独自一人"],["電車で","乘电车"],["車で","坐汽车"]],
    [["何を","什么东西"],["何時から","从几点开始"],["何時まで","到几点为止"],["どこから","从哪里来"],["どこへ","去哪里"]],
    [["あげました","送出了"],["もらいました","收到了"],["会いました","见面了"],["帰りました","回去了"],["来ました","来了"]],
    [["日本語で","用日语"],["鉛筆で","用铅笔"],["はしで","用筷子"],["水か紅茶","水或红茶"],["水と紅茶","水和红茶"]]
  ];
  const pairsBank=pairsByTopic.flat();
  function spot(tier,shuffle){
    const size=tier-5,answer=Math.floor(Math.random()*size),pairs=[];
    let deck=[];
    for(let i=0;i<size;i++){
      if(!deck.length)deck=shuffle(pairsBank);
      const item=deck.pop(),[text,roman]=item;
      const topic=pairsByTopic.find(group=>group.includes(item));
      const reading=i===answer?shuffle(topic.filter(p=>p!==item))[0][1]:roman;
      pairs.push({text,roman,reading});
    }
    return {pairs,answer,correction:pairs[answer].text+" · "+pairs[answer].roman};
  }
  function challenge(tier,shuffle){
    if(tier>10)return Array.from({length:9},()=>spot(tier,shuffle));
    const [start,end,...modes]=[
      [0,3,"gap","zh"],[3,6,"gap","zh"],[6,8,"gap","zh","ja"],[7,11,"gap","ja"],
      [11,15,"gap","zh"],[15,17,"gap","zh","ja"],[17,22,"gap","zh","ja"],
      [0,22,"gap"],[0,22,"zh","ja"],[0,22,"gap","zh","ja"]
    ][tier-1];
    const bank=lessons.slice(start,end).flatMap(g=>g.pool.map(line=>[g,line]));
    return shuffle(bank).slice(0,9).map(([g,l],j)=>ask(g,l,modes[j%modes.length],tier>=8?6:4,shuffle));
  }
  return {stages,pages,ruby,questions,themes,challenge};
})();

Tokyo.emblem=`<svg class="towerIcon" viewBox="0 0 100 100" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="50" cy="50" r="46" fill="#754477" stroke="#4c315c" stroke-width="3"/>
  <circle cx="36" cy="45" r="20" fill="#ffd68b"/>
  <path fill="#ff8b6a" d="M8 62H92Q80 94 50 94T8 62"/>
  <path stroke="#fff4ce" stroke-width="3" d="M12 57H33M70 51H87M21 68H36M62 75H82M72 21V31M67 26H77"/>
  <path d="M51 14L48 43 42 61 30 81H41Q52 60 63 81H74L62 61 56 43 53 14Z" fill="#ff5c46" stroke="#55294c" stroke-width="3"/>
  <path d="M49 32H55M47 41H57M43 55H61M39 63H65" stroke="#fff4da" stroke-width="5"/>
  <path d="M37 52H67V59H37ZM45 33H59V38H45Z" fill="#ffcf58" stroke="#5c3153" stroke-width="2.8"/>
  <path d="M52 8V15" stroke="#fff4da" stroke-width="3"/></svg>`;
Tokyo.souvenirs=[
  ["cityMap","地图",200,"地図","ちず","chizu","駅で地図をもらいました。","在车站拿到了地图。"],
  ["postage","邮票",250,"切手","きって","kitte","切手をください。","请给我邮票。"],
  ["letter","信",250,"手紙","てがみ","tegami","日本語で手紙を書きます。","用日语写信。"],
  ["sunset","照片",300,"写真","しゃしん","shashin","友達に写真をあげました。","把照片送给了朋友。"]
];
Tokyo.pictures=()=>({
  cityMap:'<path fill="#fce6a7" d="M6 21L38 9 73 21 106 9V76L73 88 38 76 6 88Z"/><path fill="#84d9b4" d="M7 21L38 9V76L7 87ZM73 22L106 9V76L73 88Z"/><path stroke="#fff8d7" stroke-width="6" d="M10 50L38 38 73 53 104 42M25 17V79"/><path fill="#ee544b" d="M58 60Q22 12 58 10Q94 12 58 60Z"/><circle cx="58" cy="28" r="7" fill="#fff9e4"/>',
  postage:'<g transform="rotate(10 56 48)"><rect x="22" y="6" width="68" height="84" rx="5" fill="#fff6da" stroke-dasharray="4 4"/><rect x="29" y="13" width="54" height="70" fill="#fa9894"/><circle fill="#ffed94" cx="44" cy="36" r="10"/><path fill="#8e578a" d="M29 76L45 47 51 57 65 35 83 75Z"/><path stroke="#fff" d="M39 23H73M47 67H66"/></g>',
  letter:'<rect x="7" y="19" width="98" height="63" rx="6" fill="#fff1cb"/><path fill="#fff8de" d="M10 79L56 41 102 79Z"/><path fill="#ffc77b" d="M9 21L56 61 103 21Z"/><circle cx="56" cy="55" r="13" fill="#ec5151"/><path fill="#fff3df" stroke="none" d="M56 63Q39 48 51 48L56 52 61 48Q73 48 56 63"/>',
  sunset:'<g transform="rotate(-9 56 48)"><rect x="15" y="8" width="82" height="80" fill="#fffaeb" rx="3"/><path fill="#ee8c8f" d="M22 15H90V69H22Z"/><circle cx="44" cy="40" r="15" fill="#ffe985" stroke="none"/><path fill="#715583" d="M22 69V52H34V59H44V50H51V56H60L68 22 76 55H83V43H90V69Z"/><path stroke="#ffd797" d="M62 45H74M28 58V62M49 56V60"/></g>'
});
if(typeof module!=="undefined")module.exports=Tokyo;
