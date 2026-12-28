"use strict";

const Yokohama=(()=>{
  const pages=["物品与人数","时间与频率","て形变化","动作与路线"];
  const lessons=[];
  const readings={};
  function annotate(list){
    for(const pair of list.trim().split(/\s+/)){
      const [word,kana]=pair.split(":");
      readings[word]=kana;
    }
  }
  annotate(`
    一つ:ひとつ 二つ:ふたつ 三つ:みっつ 四つ:よっつ 五つ:いつつ 六つ:むっつ 七つ:ななつ 八つ:やっつ 九つ:ここのつ 十:とお
    一人:ひとり 二人:ふたり 三人:さんにん 四人:よにん 五人:ごにん 何人:なんにん
    一枚:いちまい 二枚:にまい 三枚:さんまい 一冊:いっさつ 二冊:にさつ 三冊:さんさつ
    一本:いっぽん 二本:にほん 三本:さんぼん 一杯:いっぱい 二杯:にはい 三杯:さんばい
    一台:いちだい 二台:にだい 三台:さんだい 一匹:いっぴき 二匹:にひき 三匹:さんびき
    一時間:いちじかん 二時間:にじかん 三時間:さんじかん 五分:ごふん 十分:じゅっぷん 三十分:さんじゅっぷん
    一日:いちにち 二日:ふつか 三日:みっか 一週間:いっしゅうかん 二週間:にしゅうかん 一か月:いっかげつ
    一回:いっかい 二回:にかい 三回:さんかい 四回:よんかい 五回:ごかい 何回:なんかい
    百円:ひゃくえん 二百円:にひゃくえん 三百円:さんびゃくえん 四百円:よんひゃくえん 五百円:ごひゃくえん 六百円:ろっぴゃくえん
    友達:ともだち 子供:こども 先生:せんせい 学生:がくせい 家族:かぞく 港:みなと 切符:きっぷ 鍵:かぎ
    帽子:ぼうし 卵:たまご 本:ほん 紙:かみ 雑誌:ざっし 写真:しゃしん 鉛筆:えんぴつ 水:みず 紅茶:こうちゃ
    牛乳:ぎゅうにゅう 車:くるま 自転車:じてんしゃ 猫:ねこ 犬:いぬ 魚:さかな 図書館:としょかん 学校:がっこう
    船:ふね 灯台:とうだい 橋:はし 道:みち 公園:こうえん 部屋:へや 家:いえ 窓:まど 店:みせ
    横浜:よこはま 日本:にほん 音楽:おんがく 映画:えいが 漢字:かんじ 駅:えき 名前:なまえ 朝:あさ 手:て
    買:か 食:た 見:み 聞:き 読:よ 書:か 待:ま 笑:わら 帰:かえ 取:と 立:た 会:あ 走:はし
    出:で 起:お 寝:ね 開:あ 閉:し 教:おし 話:はな 飲:の 遊:あそ 休:やす 呼:よ 死:し 飛:と
    歩:ある 泳:およ 急:いそ 働:はたら 行:い 消:け 貸:か 返:かえ 渡:わた 通:とお 降:お 乗:の
    撮:と 洗:あら 着:き 座:すわ 曲:ま 右:みぎ 左:ひだり 電気:でんき 朝ご飯:あさごはん ご飯:ごはん
    勉強:べんきょう 掃除:そうじ 散歩:さんぽ 旅行:りょこう 電話:でんわ 買い物:かいもの 料理:りょうり
    顔:かお 宿題:しゅくだい 手紙:てがみ
    来ます:きます 来ました:きました 来て:きて 来る:くる
  `);
  const lookup=new RegExp(Object.keys(readings).sort((a,b)=>b.length-a.length).join("|"),"g");
  const ruby=text=>text.replace(lookup,k=>"<ruby>"+k+"<rt>"+readings[k]+"</rt></ruby>");
  const kana=text=>text.replace(lookup,k=>readings[k]);
  function unit(title,pattern,rule,rows,kind="gap"){
    const pool=rows.trim().split("\n").map(row=>{
      const [,left,focus,right,zh]=row.trim().match(/^(.*?)\[(.+?)\](.*?) (.+)$/);
      return {left,focus,right,ja:left+focus+right,zh};
    });
    const choices=pool.map(l=>l.focus);
    if(pool.length!==6||new Set(choices).size!==6)throw Error(title);
    lessons.push({title,pattern,rule,pool,kind});
  }
  const count=(title,pattern,rule,rows)=>unit(title,pattern,rule,rows,"counter");
  count("数到五","名词 を ＋ 数量 ＋ 动词","数一般物品可以用「つ」。数量通常放在动词前，后面不加助词。问几个用「いくつ」。注意三つ、四つ的小っ。",`
パンを[一つ]買います。 买一个面包。
りんごを[二つ]食べます。 吃两个苹果。
ケーキを[三つ]買います。 买三块蛋糕。
卵を[四つ]買いました。 买了四个鸡蛋。
みかんを[五つ]買います。 买五个橘子。
パンを[いくつ]買いますか。 买几个面包？`);
  count("从六到十","名词 が ＋ 数量 ＋ あります","表示有几个东西时，把数量放在 あります 前。六至九也用「つ」，十读 とお，末尾没有「つ」。",`
りんごが[六つ]あります。 有六个苹果。
パンが[七つ]あります。 有七个面包。
卵が[八つ]あります。 有八个鸡蛋。
みかんが[九つ]あります。 有九个橘子。
ケーキが[十]あります。 有十块蛋糕。
卵が[いくつ]ありますか。 有几个鸡蛋？`);
  count("一人和两人","人数 ＋ います","数人用「人」。一人、二人分别读 ひとり、ふたり。从三人起通常读 にん，四人读 よにん。问几个人用 何人。",`
先生が[一人]います。 有一位老师。
友達が[二人]来ます。 有两位朋友要来。
学生が[三人]います。 有三名学生。
子供が[四人]います。 有四个孩子。
学生が[五人]来ました。 来了五名学生。
学生が[何人]いますか。 有几名学生？`);
  count("票和书怎么数","薄片用 枚 · 书刊用 冊","票、纸和照片按张数，用 枚（まい）。书和杂志按册数，用 冊（さつ）。一冊读 いっさつ。",`
切符を[一枚]買います。 买一张票。
写真を[二枚]撮ります。 拍两张照片。
紙が[三枚]あります。 有三张纸。
本を[一冊]読みます。 读一本书。
雑誌を[二冊]買います。 买两本杂志。
本が[三冊]あります。 有三本书。`);
  count("铅笔和饮料","细长物用 本 · 杯装用 杯","数细长物品用 本，瓶装饮料也可以按瓶数。杯装用 杯。注意一本、三本的 ぽん／ぼん 和一杯、三杯的 ぱい／ばい。",`
鉛筆を[一本]買います。 买一支铅笔。
水を[二本]買いました。 买了两瓶水。
鉛筆が[三本]あります。 有三支铅笔。
紅茶を[一杯]飲みます。 喝一杯红茶。
水を[二杯]飲みました。 喝了两杯水。
牛乳を[三杯]飲みました。 喝了三杯牛奶。`);
  count("车辆和小动物","车辆用 台 · 小动物用 匹","车辆、机器常用 台（だい）。猫、狗等小动物用 匹。对比一匹、二匹、三匹的 ぴき／ひき／びき。",`
車が[一台]あります。 有一辆汽车。
自転車が[二台]あります。 有两辆自行车。
カメラが[三台]あります。 有三台相机。
猫が[一匹]います。 有一只猫。
犬が[二匹]います。 有两只狗。
魚が[三匹]います。 有三条鱼。`);
  count("时刻和时长","時間／分 ＋ 动词","二時に 是在两点，二時間 是持续两小时。时长后加 ぐらい 表示大约。问多久用 どのぐらい。十分（十分钟）也可读 じっぷん。",`
[一時間]歩きました。 走了一小时。
[二時間]勉強します。 学习两小时。
[三時間]働きました。 工作了三小时。
[五分]休みます。 休息五分钟。
[十分]待ちました。 等了十分钟。
[三十分]ぐらい泳ぎました。 游了大约三十分钟。`);
  count("持续了多久","日・週間・か月","这里的一日指一天，读 いちにち。二日、三日也可以表示天数。用 週間 表示几周，用 か月 表示几个月。",`
[一日]休みます。 休息一天。
[二日]働きました。 工作了两天。
[三日]旅行しました。 旅行了三天。
[一週間]休みました。 休息了一周。
[二週間]日本にいました。 在日本待了两周。
[一か月]勉強しました。 学习了一个月。`);
  count("一周几次","时段 に ＋ 次数 ＋ 动词","に 表示统计次数的时间范围。回 用来数次数，一回读 いっかい，问几次用 何回（なんかい）。",`
一週間に[一回]泳ぎます。 每周游一次泳。
一日に[二回]散歩します。 每天散步两次。
一週間に[三回]走ります。 每周跑三次步。
一か月に[四回]映画を見ます。 每月看四次电影。
一週間に[五回]働きます。 每周工作五次。
一週間に[何回]泳ぎますか。 每周游几次泳？`);
  count("合起来多少钱","数量 で ＋ 总价","で 表示按这一组的数量合计。りんごは三つで百円です 表示三个苹果一共一百日元。说一个的价格时常省略 で。",`
みかんは二つで[百円]です。 两个橘子共100日元。
鉛筆は三本で[二百円]です。 三支铅笔共200日元。
パンは二つで[三百円]です。 两个面包共300日元。
水は三本で[四百円]です。 三瓶水共400日元。
切符は二枚で[五百円]です。 两张票共500日元。
本は二冊で[六百円]です。 两本书共600日元。`);
  unit("去做什么","地点 へ ＋ 动词ます形去掉ます ＋ に行きます","へ 标出目的地，に 前面是去做的事。買います 去掉 ます 得到 買い。也可以用 に来ます、に帰ります。",`
店へパンを[買い]に行きます。 去店里买面包。
港へ船を[見]に行きます。 去港口看船。
公園へ写真を[撮り]に行きます。 去公园拍照。
図書館へ本を[読み]に行きます。 去图书馆看书。
家へご飯を[食べ]に帰ります。 回家吃饭。
横浜へ友達に[会い]に来ました。 来横滨见朋友。`);
  // Each conversion card stores the dictionary form, the complete answer and its reading.
  function forms(title,pattern,rule,rows){
    const pool=rows.trim().split("\n").map(row=>{
      const [base,focus,meaning]=row.trim().split(" ");
      return {base,focus,meaning,left:base+" → ",right:"",ja:base+" → "+focus,zh:meaning+" · "+kana(focus)};
    });
    lessons.push({title,pattern,rule,kind:"te",pool});
  }
  forms("て形 · 二类动词","二类动词去掉 る，加 て","て形可以连接动作，也能用来提出请求。先从词典形出发，确认是二类动词（一段）再去掉 る。食べる → 食べて。",`
食べる 食べて 吃
見る 見て 看
起きる 起きて 起床
寝る 寝て 睡觉
開ける 開けて 打开
閉める 閉めて 关上`);
  forms("て形 · 三类动词","する → して　来る → 来て","する 变 して，前面的名词不变。来る（くる）变 来て（きて），注意「来」的读音。",`
する して 做
来る 来て 来
勉強する 勉強して 学习
掃除する 掃除して 打扫
散歩する 散歩して 散步
電話する 電話して 打电话`);
  forms("て形 · う、つ、る","一类动词的 う／つ／る → って","一类动词（五段）按词典形的最后一拍分组。う、つ、る 都换成 って，小っ占一拍。帰る 是一类，不能像 見る 一样直接去 る 加 て。",`
買う 買って 买
会う 会って 见面
待つ 待って 等待
立つ 立って 站起来
帰る 帰って 回去
取る 取って 拿`);
  forms("て形 · む、ぶ、ぬ","一类动词的 む／ぶ／ぬ → んで","把词尾换成 んで。这里写浊音 で，整个形式仍叫て形。ぬ 结尾的常用动词有 死ぬ。",`
読む 読んで 读
飲む 飲んで 喝
休む 休んで 休息
遊ぶ 遊んで 玩
呼ぶ 呼んで 叫
死ぬ 死んで 死亡`);
  forms("て形 · く、ぐ","く → いて　ぐ → いで","一类动词以 く 结尾通常变 いて，以 ぐ 结尾变 いで。例外要单记，行く → 行って。",`
書く 書いて 写
聞く 聞いて 听
歩く 歩いて 走路
泳ぐ 泳いで 游泳
急ぐ 急いで 赶快
行く 行って 去`);
  forms("て形 · す 与综合辨析","一类动词的 す → して","話す、貸す 这类一类动词把 す 换成 して。复习时先判断动词类别，再看一类动词的词尾。来て 读 きて，行く 的て形是 行って。",`
話す 話して 说话
貸す 貸して 借出
帰る 帰って 回去
見る 見て 看
読む 読んで 读
行く 行って 去`);
  unit("动作接力","动词て形 ＋ 动词ます形","用て形把动作连起来，按先后顺序说。最后的动词表示整句的时态。前面的动词即使表示过去的动作，也用て形。",`
朝[起きて]、顔を洗います。 早上起床后洗脸。
手を[洗って]、ご飯を食べます。 洗手后吃饭。
店で本を[買って]、家に帰りました。 在店里买了书后回了家。
港へ[行って]、写真を撮りました。 去了港口拍了照。
水を[飲んで]、休みます。 喝水后休息。
本を[読んで]、寝ました。 看了书后睡了。`);
  unit("做完之后","动词て形 ＋ から ＋ 后续动作","てから 强调前一件事做完后再做下一件事。注意 んで 结尾的て形直接接 から，如 読んでから。",`
朝ご飯を[食べて]から、出かけます。 吃完早饭再出门。
宿題を[して]から、遊びます。 做完作业再玩。
映画を[見て]から、帰りました。 看完电影才回去的。
手紙を[書いて]から、寝ます。 写完信再睡觉。
紅茶を[飲んで]から、出ます。 喝完红茶再出发。
切符を[買って]から、休みます。 买好票再休息。`);
  unit("请做某事","动词て形 ＋ ください","请对方做某事时，在て形后加 ください。名词 ＋ をください 是请给我某物。水をください 是请给我水，水を飲んでください 是请喝水。",`
窓を[開けて]ください。 请打开窗户。
ドアを[閉めて]ください。 请关门。
ここで[待って]ください。 请在这里等。
名前を[書いて]ください。 请写名字。
この本を[読んで]ください。 请读这本书。
ゆっくり[話して]ください。 请慢慢说。`);
  unit("经过与离开","场所 を ＋ 移动动词","を 也可以标出经过的地方或离开的地点。橋を渡る 是过桥，家を出る 是离开家。对比 バスに乗る（上车）和 バスを降りる（下车）。",`
橋を[渡ります]。 过桥。
公園を[通ります]。 穿过公园。
この道を[歩きます]。 沿这条路走。
家を[出ます]。 离开家。
バスを[降ります]。 下公交车。
バスに[乗ります]。 上公交车。`);
  unit("港口问路","て／てから ＋ てください","把经过地点、动作顺序和请求连起来。前面的动作可以用 て 或 てから，最后用 てください 告诉对方怎么走。",`
駅を[出て]、左に曲がってください。 请出站后左转。
橋を[渡って]、右に曲がってください。 请过桥后右转。
バスを[降りて]から、歩いてください。 请下公交车后再步行。
公園を[通って]、港へ行ってください。 请穿过公园去港口。
切符を[買って]から、船に乗ってください。 请买好票再上船。
灯台まで[歩いて]、写真を撮ってください。 请走到灯塔拍照。`);
  const stages=[];
  lessons.forEach((group,i)=>{
    const script=pages[Math.floor(stages.length/6)];
    stages.push({...group,advanced:true,grammar:true,script,tip:group.pattern,count:12});
    if(i===10||i===21){
      const mid=i===10,tip=mid?"量词、时长、频率与目的 · 六选一":"数量表达与て形运用 · 六选一";
      stages.push({title:mid?"中场挑战":"横滨启航",script,tip,pattern:tip,boss:true,review:true,
        advanced:true,grammar:true,count:mid?24:30,groups:lessons.slice(0,i+1)});
    }
  });
  // Keep the number fixed when contrasting counter sounds. Do not offer
  // alternate accepted readings such as じっぷん alongside じゅっぷん.
  const similarReadings={
    一つ:["いちつ"],二つ:["につ"],三つ:["みつ","さんつ"],四つ:["よつ","よんつ"],
    六つ:["むつ"],八つ:["やつ"],四人:["しにん"],
    一冊:["いちさつ","いっざつ"],一本:["いちほん","いっほん"],二本:["にぼん","にぽん"],
    三本:["さんほん","さんぽん"],一杯:["いちはい","いっはい"],二杯:["にばい","にぱい"],
    三杯:["さんはい","さんぱい"],一匹:["いちひき","いっひき"],二匹:["にびき","にぴき"],
    三匹:["さんひき","さんぴき"],五分:["ごぷん"],十分:["じゅうふん"],三十分:["さんじゅうふん"],
    二日:["ににち"],三日:["さんにち"],一週間:["いちしゅうかん"],一か月:["いちかげつ"],
    一回:["いちかい"],三百円:["さんひゃくえん"],六百円:["ろくひゃくえん"]
  };
  // Target the connecting expression as well as the numbers or verbs.
  function connector(group,line){
    const gap=(left,focus,right,choices)=>({left,focus,right,choices:choices.split(" ")});
    if(group===lessons[8])return gap(line.left.slice(0,-1),"に",line.focus+line.right,"を へ と が から");
    if(group===lessons[9])return gap(line.left.slice(0,-1),"で",line.focus+line.right,"を に が へ から");
    if(group===lessons[10])return gap(line.left+line.focus,"に",line.right.slice(1),"を が で と も");
    if(group===lessons[18])return gap(line.left+line.focus,"から",line.right.slice(2),"まで を に が へ");
    if(group===lessons[19])return gap(line.left+line.focus,"ください","。","ます です ました ません でした");
    if(group===lessons[20])return gap(line.left.slice(0,-1),line.left.at(-1),line.focus+line.right,
      line.left.endsWith("に")?"を が で と の":"が で と の か");
    return null;
  }
  function ask(group,line,mode,size,shuffle){
    const part=mode==="link" && connector(group,line);
    if(part){
      const options=shuffle([part.focus,...shuffle(part.choices).slice(0,size-1)]);
      return {grammar:true,mode:"gap",prompt:part.left+"＿"+part.right,cue:line.zh,
        hint:"按中文补全句子",options,answer:options.indexOf(part.focus),correction:line.ja+" "+line.zh};
    }
    if(mode==="link")mode="gap";
    const te=group.kind==="te";
    const reading=group.kind==="counter" && mode==="read";
    const reverse=te && mode==="ja";
    const gap=!te && !reading && mode==="gap";
    const field=te?(reverse?"base":"focus"):gap?"focus":mode==="ja"?"ja":"zh";
    const value=l=>reading?kana(l.focus):l[field];
    const answer=value(line);
    let wrong=shuffle(group.pool.filter(l=>l!==line).map(value));
    if(reading)wrong=[...new Set([...(similarReadings[line.focus]||[]),...wrong])];
    if(gap && group.kind==="counter"){
      wrong.sort((a,b)=>Number(b[0]===answer[0])-Number(a[0]===answer[0]));
    }
    if(gap && group===lessons[10]){
      wrong.unshift(answer+"ます",answer+"ました");
    }
    if(te && !reverse){
      // Make the learner choose a suffix, not simply match the kanji.
      const root=line.base.replace(/(?:する|.)$/u,"");
      const variants=["て","って","んで","いて","いで","して"].map(e=>root+e);
      if(line.base.endsWith("する"))variants.splice(0,6,root+"して",root+"すて",root+"するて",root+"しって",root+"しで",root+"すって");
      wrong=shuffle([...new Set(variants)].filter(v=>v!==answer));
    }
    const options=shuffle([answer,...wrong.slice(0,size-1)]);
    const prompt=te?(reverse?line.focus:line.base):reading?line.focus:gap?line.left+"＿"+line.right:mode==="ja"?line.zh:line.ja;
    const hint=te?(reverse?"选出词典形":"选出て形"):reading?"选择数量的读音":gap?"按中文补全句子":mode==="ja"?"选择对应的日语":"选择对应的中文";
    return {grammar:true,verb:te,mode:te?(reverse?"base":"te"):reading?"counter":mode,
      prompt,cue:gap?line.zh:te?line.meaning:reading?line.zh:"",options,answer:options.indexOf(answer),hint,
      correction:reading?line.focus+" · "+answer:line.ja+" "+line.zh};
  }
  function questions(stage,shuffle){
    if(stage.boss){
      const order=[...stage.groups];
      while(order.length<stage.count)order.push(...shuffle(stage.groups).slice(0,stage.count-order.length));
      const decks=new Map(stage.groups.map(g=>[g,shuffle(g.pool)]));
      return shuffle(order).map((g,i)=>ask(g,decks.get(g).pop(),g.kind==="counter"&&i%3===0?"read":["gap","ja","link","zh"][i%4],6,shuffle));
    }
    const group=lessons.find(g=>g.pool===stage.pool);
    const gapRound=shuffle(stage.pool).map((l,i)=>ask(group,l,i%2?"gap":"link",4,shuffle));
    const mixRound=shuffle(stage.pool).map((l,i)=>ask(stage,l,stage.kind==="te"?"ja":
      stage.kind==="counter" && i%3!==2?"read":i%2?"ja":"zh",4,shuffle));
    return [...gapRound,...mixRound];
  }
  const themes=["表达填空","句意理解","基础互译","读音辨析","日语填空","数量与变形","综合互译","句意速选","日语速选","综合辨析"];
  const topics=[
    [["一つ","一个"],["二つ","两个"],["三つ","三个"],["四つ","四个"],["五つ","五个"]],
    [["二人","两人"],["二冊","两本"],["二匹","两只小动物"],["二枚","两张"],["二杯","两杯"]],
    [["一週間","一周"],["一時間","一小时"],["一か月","一个月"],["一回","一次"]],
    ...lessons.filter(g=>g.kind==="te").map(g=>g.pool.map(l=>[l.base,l.focus])),
    [["見に行く","去看"],["見てから","看完后"],["見てください","请看"],["見に来る","来看"]],
    [["橋を渡る","过桥"],["家を出る","离家"],["船に乗る","上船"],["駅を出る","出站"]]
  ];
  function spot(tier,shuffle){
    const size=tier-5,answer=Math.floor(Math.random()*size),pairs=[];
    const bank=topics.flat();
    let deck=[];
    for(let i=0;i<size;i++){
      if(!deck.length)deck=shuffle(bank);
      const item=deck.pop(),[text,roman]=item;
      const other=topics.find(t=>t.includes(item)).filter(p=>p[1]!==roman);
      pairs.push({text,roman,reading:i===answer?shuffle(other)[0][1]:roman});
    }
    const bad=pairs[answer];
    return {pairs,answer,correction:bad.text+" · "+bad.roman};
  }
  function challenge(tier,shuffle){
    if(tier>10)return Array.from({length:9},()=>spot(tier,shuffle));
    const modes=[["gap"],["zh"],["zh","ja"],["gap","zh"],["gap","ja"],["gap","zh","ja"],["zh","ja"],["gap","zh"],["gap","ja"],["gap","zh","ja"]][tier-1];
    return shuffle(lessons).slice(0,9).map((g,i)=>ask(g,shuffle(g.pool)[0],
      tier>=4 && g.kind==="counter" && i%2===0?"read":i%3===1?"link":modes[i%modes.length],tier>=8?6:4,shuffle));
  }
  return {pages,stages,ruby,questions,themes,challenge};
})();

Yokohama.emblem=`<svg class="towerIcon" viewBox="0 0 100 100" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="50" cy="50" r="46" fill="#ffdf94" stroke="#28537a" stroke-width="3"/>
  <g stroke="#225073" stroke-width="3">
    <path fill="#fff6db" d="M33 84L39 36H61L67 84Z"/>
    <path fill="#fa6451" d="M38 46H62L64 57H36ZM35 68H65L67 80H33Z"/>
    <path fill="#346391" d="M31 38H69V32H31Z"/>
    <path fill="#fffdf4" d="M39 32V18H61V32Z"/>
    <path fill="#ef5042" d="M34 19L50 7L66 19Z"/>
    <path d="M50 22V29M45 22V29M55 22V29M50 61V64"/>
    <path fill="#59c9ca" d="M9 72Q21 83 32 74Q43 86 55 75Q67 87 77 75Q85 81 91 72A46 46 0 0 1 9 72Z"/>
  </g>
  <path d="M33 25L16 22M34 29L13 34M67 25L84 22M67 29L87 34" stroke="#fffdf1" stroke-width="4"/>
</svg>`;
Yokohama.souvenirs=[
  ["keyring","钥匙",200,"鍵","かぎ","kagi","鍵が二つあります。","有两把钥匙。"],
  ["harborHat","帽子",250,"帽子","ぼうし","bōshi","帽子を買いに行きます。","去买帽子。"],
  ["sailboat","船",250,"船","ふね","fune","切符を買って、船に乗ります。","买票后上船。"],
  ["beacon","灯塔",300,"灯台","とうだい","tōdai","灯台まで歩いてください。","请走到灯塔。"]
];
Yokohama.pictures=()=>({
  keyring:'<g transform="rotate(36 56 48)"><path fill="#ffcd59" fill-rule="evenodd" d="M49 45a21 21 0 1 1 14 0V58H77V69H63V74H73V85H49ZM56 16a9 9 0 1 0 .1 0Z"/><path d="M54 45V78" stroke="#fff2ad" stroke-width="4"/></g><path fill="#50c1bc" d="M68 19L85 8L101 19V40H68Z"/><circle cx="84" cy="18" r="3" fill="white"/><path d="M59 25C50 3 83 -6 84 17" fill="none"/>',
  harborHat:'<path fill="#efbd69" d="M8 54Q57 25 104 54C113 83 9 87 8 54Z"/><ellipse cx="56" cy="55" rx="49" ry="16" fill="#ffe6a2"/><path fill="#fcd886" d="M24 51Q27 13 56 14Q85 13 88 51Q58 69 24 51Z"/><path fill="#3e81aa" d="M25 42Q55 55 87 42L88 52Q56 68 24 52Z"/><path fill="#ff8362" d="M75 52L64 43L62 64L76 57L89 64L88 43Z"/><circle cx="75" cy="54" r="5" fill="#ffe479"/>',
  sailboat:'<path fill="#fffbdb" d="M52 9L15 58H52Z"/><path fill="#ff9d64" d="M60 19L95 57H60Z"/><path d="M56 7V70M28 42H51" stroke-width="4"/><path fill="#f56350" d="M56 7L77 11L56 17ZM8 64H104L84 84H28Z"/><path stroke="#368cb0" stroke-width="5" d="M8 82Q20 92 32 82Q44 92 56 82Q68 92 80 82Q92 92 104 82"/>',
  beacon:'<path fill="#fff8dd" d="M34 85L43 36H69L78 85Z"/><path fill="#f56754" d="M41 48H71L73 60H39ZM37 72H75L78 85H34Z"/><path fill="#ffe570" d="M43 36V18H69V36Z"/><path fill="#ef644d" d="M36 19L56 5L76 19Z"/><path fill="#487798" d="M33 32H79V39H33ZM51 85V72Q56 65 61 72V85Z"/><path d="M56 20V31M24 85H88"/><path d="M35 25L12 20M35 29L8 36M77 25L100 20M77 29L104 36" stroke="#f9b940" stroke-width="5"/>'
});
if(typeof module!=="undefined")module.exports=Yokohama;
