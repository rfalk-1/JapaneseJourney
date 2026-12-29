"use strict";

const Okinawa=(()=>{
  const pages=["た形","经历与建议","简体句尾","朋友间的会话"];
  const readings=Object.fromEntries(`
    来る:くる 来ました:きました 来ません:きません 来ます:きます 来て:きて 来た:きた 来なかった:こなかった 来ない:こない
    今日:きょう 昨日:きのう 明日:あした 今:いま 早:はや 雨:あめ 沖縄:おきなわ 日本語:にほんご
    家:いえ 駅:えき 学校:がっこう 教室:きょうしつ 会社:かいしゃ 店:みせ 部屋:へや 公園:こうえん
    山:やま 海:うみ 島:しま 波:なみ 空:そら 亀:かめ 貝:かい 前:まえ 後:あと 一度:いちど 一緒:いっしょ
    お母:おかあ 学生:がくせい
    医者:いしゃ 人:ひと 電話:でんわ 仕事:しごと 宿題:しゅくだい 休み:やすみ 旅行:りょこう 勉強:べんきょう 掃除:そうじ
    運転:うんてん 料理:りょうり 散歩:さんぽ 写真:しゃしん 音楽:おんがく 映画:えいが 本:ほん 手紙:てがみ
    荷物:にもつ 傘:かさ 窓:まど 電気:でんき 車:くるま 自転車:じてんしゃ 船:ふね 切符:きっぷ
    薬:くすり 時間:じかん 水:みず お茶:おちゃ 魚:さかな 朝ご飯:あさごはん ご飯:ごはん 食事:しょくじ
    天気:てんき 元気:げんき 便利:べんり 簡単:かんたん 静:しず 暇:ひま 好:す 楽:たの 忙:いそが 暑:あつ 高:たか 安:やす
    大:おお 小:ちい 青:あお 強:つよ 遠:とお 行:い 帰:かえ 見:み 食:た 起:お 寝:ね 開:あ 閉:し
    読:よ 書:か 聞:き 飲:の 話:はな 泳:およ 買:か 会:あ 使:つか 歌:うた 貸:か
    取:と 乗:の 走:はし 待:ま 立:た 遊:あそ 休:やす 持:も 撮:と 呼:よ 住:す 死:し 飛:と
    急:いそ 消:け 作:つく 歩:ある 洗:あら 選:えら 弾:ひ 出:で 泊:と 予約:よやく
    脱:ぬ 登:のぼ 手:て 目:め 少:すこ 降:ふ 拾:ひろ 浴:あ 終:お 病院:びょういん 明後日:あさって 授業:じゅぎょう 何:なに 日曜日:にちようび 週末:しゅうまつ
  `.trim().split(/\s+/).map(x=>x.split(":")));
  const lookup=new RegExp(Object.keys(readings).sort((a,b)=>b.length-a.length).join("|"),"g");
  const ruby=s=>s.replace(lookup,k=>"<ruby>"+k+"<rt>"+readings[k]+"</rt></ruby>");
  const kana=s=>s.replace(lookup,k=>readings[k]);
  const lessons=[];
  // Keep each polite/plain pair together so both directions preserve tense and polarity.
  function forms(title,pattern,rule,rows,kind="ta"){
    const pool=rows.trim().split("\n").map(row=>{
      const [source,focus,meaning,...near]=row.trim().split(" ");
      const te=kind==="ta"?focus.replace(/た$/,"て").replace(/だ$/,"で"):"";
      const left=source+" → "+(te?te+" → ":"");
      return {source,focus,meaning,near,te,left,right:"",ja:left+focus,
        zh:meaning+" · "+kana(focus),base:te?source:undefined};
    });
    lessons.push({title,pattern,rule,pool,kind});
  }
  function unit(title,pattern,rule,rows,bank=""){
    const pool=rows.trim().split("\n").map(row=>{
      const [,left,focus,right,zh]=row.trim().match(/^(.*?)\[(.+?)\](.*?) (.+)$/);
      return {left,focus,right,ja:left+focus+right,zh};
    });
    const choices=bank?bank.split(" "):pool.map(l=>l.focus);
    if(new Set(choices).size!==6||pool.some(l=>!choices.includes(l.focus)))throw Error(title);
    lessons.push({title,pattern,rule,pool,choices,kind:"sentence"});
  }

  forms("从て形到た形","て → た　で → だ","た形可以表示动作已经发生。把第 7 章学过的て形末尾的 て 换成 た，で 换成 だ。二类去 る 加 た，三类的 する 变 した，来る 变 来た（きた）。",`
食べる 食べた 吃 食べった
見る 見た 看 見った
起きる 起きた 起床 起きった
寝る 寝た 睡觉 寝った
する した 做 すった
来る 来た 来 来った`);
  forms("促音 · った","一类动词　う、つ、る → った","小写的 っ 占一拍。買う → 買って → 買った。帰る 是一类动词，变成 帰った。对比二类的 見る → 見た。",`
買う 買った 买 買いた
会う 会った 见面 会いた
待つ 待った 等待 待ちた
持つ 持った 拿 持ちた
帰る 帰った 回去 帰た
乗る 乗った 乘坐 乗た`);
  forms("拨音 · んだ","一类动词　む、ぶ、ぬ → んだ","这三种词尾的て形都以 んで 收尾。把 で 换成浊音 だ，保留前面的 ん。読む → 読んで → 読んだ。",`
読む 読んだ 读 読んた
飲む 飲んだ 喝 飲んた
休む 休んだ 休息 休んた
遊ぶ 遊んだ 玩 遊んた
飛ぶ 飛んだ 飞 飛んた
死ぬ 死んだ 死亡 死んた`);
  forms("いた、いだ、した","く → いた　ぐ → いだ　す → した","注意 く 和 ぐ 的清浊区别。書く → 書いた，泳ぐ → 泳いだ。す 结尾变 した，如 話す → 話した。行く 的特殊变化下一关学。",`
書く 書いた 写 書いだ
聞く 聞いた 听 聞いだ
泳ぐ 泳いだ 游泳 泳いた
急ぐ 急いだ 赶忙 急いた
話す 話した 说话 話いた
貸す 貸した 借出 貸いた`);
  forms("例外与混合变形","行く → 行って → 行った","行く 虽以 く 结尾，却和 買う 一样变成 った。复习时先分动词类别，再想て形。勉強する 只需变化末尾的 する。",`
行く 行った 去 行いた
歩く 歩いた 走路 歩った
撮る 撮った 拍摄 撮た
選ぶ 選んだ 选择 選った
開ける 開けた 打开 開けった
勉強する 勉強した 学习 勉強すった`);
  unit("有过这样的经历","动词た形 ＋ ことがあります","谈过去的经历用た形接 ことがあります。对比 泳ぐことができます（会游泳）和 泳いだことがあります（游过泳）。说昨天游了泳，用 昨日泳ぎました。",`
沖縄へ[行った]ことがあります。 去过冲绳。
海で[泳いだ]ことがあります。 在海里游过泳。
船に[乗った]ことがあります。 坐过船。
この魚を[食べた]ことがあります。 吃过这种鱼。
海で亀を[見た]ことがあります。 在海里见过海龟。
島でキャンプを[した]ことがあります。 在岛上露营过。`);
  unit("一次也没有","～たことがありますか ／ ありません","询问经历在句末加 か。回答没做过时，前面依然用た形，否定放在 ありません 上。一度も 配合否定，强调一次也没有。",`
沖縄へ行ったことが[ありますか]。 你去过冲绳吗？
一度も行ったことが[ありません]。 一次也没去过。
この島に泊まったことが[あります]。 在这个岛上住过。
ここで泳いだことが[ありますか]。 你在这里游过泳吗？
船に乗ったことが[ありません]。 没坐过船。
この映画を見たことが[あります]。 看过这部电影。`,"ありますか ありません あります できます できません できますか");
  unit("做完以后","动词た形 ＋ 後で","A た後で B 表示做完 A 再做 B，读作 あとで。即使说的是明天的计划，後で 前也用た形。名词后用 の，如 食事の後で。",`
ご飯を[食べた]後で、散歩します。 吃完饭后去散步。
海で[泳いだ]後で、シャワーを浴びます。 在海里游完泳后冲澡。
写真を[撮った]後で、帰りました。 拍完照后回家了。
宿題を[した]後で、遊びます。 做完作业后去玩。
映画を[見た]後で、お茶を飲みました。 看完电影后喝了茶。
明日は仕事が[終わった]後で、会いましょう。 明天下班后见吧。`);
  unit("之前还是之后","基本形 ＋ 前に ／ た形 ＋ 後で","用同一个动作比较先后顺序。寝る前に 是睡前，寝た後で 是睡着以后。看清中文里哪件事先发生，再选动词形式和连接词。",`
[泳ぐ前に]、水を飲みます。 游泳前喝水。
[泳いだ後で]、水を飲みます。 游泳后喝水。
[食べる前に]、手を洗います。 吃饭前洗手。
[食べた後で]、手を洗います。 吃饭后洗手。
[帰る前に]、電話します。 回家前打电话。
[帰った後で]、電話します。 回家后打电话。`);
  unit("最好怎么做","た形 ／ ない形 ＋ ほうがいいです","建议对方做某事用た形，这里的 た 没有过去的意思。建议别做用ない形。早く寝たほうがいいです 表示最好早点睡。",`
今日は早く[寝た]ほうがいいです。 今天最好早点睡。
今は[寝ない]ほうがいいです。 现在最好别睡。
水を[飲んだ]ほうがいいです。 最好喝水。
この水は[飲まない]ほうがいいです。 最好别喝这水。
病院へ[行った]ほうがいいです。 最好去医院。
今日は海へ[行かない]ほうがいいです。 今天最好别去海边。`);
  unit("主动帮忙","ます 去掉 ます ＋ ましょうか","看到对方提着行李时，荷物を持ちましょうか 是主动问「我来拿吧？」。如果说 一緒に行きましょうか，则是提议一起去。",`
荷物を[持ちましょうか]。 我来拿行李吧？
窓を[開けましょうか]。 我来开窗吧？
写真を[撮りましょうか]。 我帮你拍照吧？
タクシーを[呼びましょうか]。 我来叫出租车吧？
店を[予約しましょうか]。 我来预订餐厅吧？
一緒に[帰りましょうか]。 一起回去好吗？`);

  forms("动词简体 · 非过去","ます → 基本形　ません → ない形","和熟悉的朋友聊天常用简体。把礼貌体（敬体）换成简体时，保持原来的时间和肯定、否定。非过去也能说将来，如 明日行く。",`
行きます 行く 去 行かない 行って
行きません 行かない 不去 行く 行きない
食べます 食べる 吃 食べない 食べ
食べません 食べない 不吃 食べる 食べらない
来ます 来る 来 来ない 来て
来ません 来ない 不来 来る 来らない`,"verb");
  forms("动词简体 · 过去","ました → た形","动词过去肯定的简体就是本章学过的た形。先还原基本形，再变た形。読みました → 読む → 読んだ。动词作谓语时，简体句末不再加 だ。",`
読みました 読んだ 读了 読む 読みた
泳ぎました 泳いだ 游了泳 泳ぐ 泳ぎた
会いました 会った 见了面 会う 会いた
見ました 見た 看了 見る 見ただ
しました した 做了 する しった
来ました 来た 来了 来る 来ただ`,"verb");
  forms("动词简体 · 过去否定","ませんでした → なかった","先变ない形，把词尾 い 换成 かった。買わない → 買わなかった。注意 来なかった 读 こなかった。ある 的过去否定直接用 なかった。",`
買いませんでした 買わなかった 没买 買わない 買わないだった
飲みませんでした 飲まなかった 没喝 飲まない 飲んだ
食べませんでした 食べなかった 没吃 食べない 食べた
しませんでした しなかった 没做 しない した
来ませんでした 来なかった 没来 来ない 来た
ありませんでした なかった 当时没有 ない あらなかった`,"verb");
  forms("一类形容词的简体","暑い ／ 暑くない ／ 暑かった ／ 暑くなかった","一类形容词（い形容词）这四种形式后面如果有 です，去掉它就是简体，词尾不加 だ。いい 的变化从 よい 来，过去说 よかった。",`
暑いです 暑い 热 暑いだ 暑かった
暑くないです 暑くない 不热 暑い 暑くなかった
暑かったです 暑かった 当时很热 暑い 暑いだった
暑くなかったです 暑くなかった 当时不热 暑くない 暑かった
よかったです よかった 当时很好 いいかった いい
よくないです よくない 不好 いくない よかった`,"plain");
  forms("二类形容词的简体","静かだ ／ 静かじゃない ／ 静かだった ／ 静かじゃなかった","二类形容词（な形容词）作谓语时，肯定用 だ 或 だった。否定常用 じゃない，过去否定用 じゃなかった。きれい 虽以 い 结尾，也按二类变。",`
静かです 静かだ 安静 静かな 静かだった
静かではありません 静かじゃない 不安静 静かくない 静かじゃなかった
静かでした 静かだった 当时很安静 静かだ 静かかった
静かではありませんでした 静かじゃなかった 当时不安静 静かじゃない 静かだった
きれいです きれいだ 漂亮 きれいな きれいだった
きれいでした きれいだった 当时很漂亮 きれかった きれいだ`,"plain");
  forms("名词句的简体","学生だ ／ 学生じゃない ／ 学生だった ／ 学生じゃなかった","名词句和二类形容词句的句尾相同。ではない 和 ではなかった 也可以用作简体。这里先练会话中常用的缩略说法，把 では 说成 じゃ。",`
学生です 学生だ 是学生 学生な 学生だった
学生ではありません 学生じゃない 不是学生 学生だ 学生じゃなかった
学生でした 学生だった 曾是学生 学生だ 学生でしただ
学生ではありませんでした 学生じゃなかった 当时不是学生 学生だった 学生じゃない
休みです 休みだ 放假 休みな 休みだった
休みでした 休みだった 当时放假 休みだ 休みた`,"plain");

  unit("和朋友提问","行く？　暑い？　元気？　学生？","朋友之间提问时，常省去 か，用上扬语调。名词和二类形容词的非过去肯定问句还要去掉 だ。比如 元気ですか → 元気？",`
明日も海へ[行く]？ 明天也去海边吗？
もうご飯を[食べた]？ 已经吃过饭了吗？
今日は[暑い]？ 今天热吗？
旅行は[楽しかった]？ 旅行开心吗？
お母さんは[元気]？ 你妈妈身体好吗？
あの人は[学生]？ 那个人是学生吗？`);
  unit("简短的回答","はい → うん　いいえ → ううん","熟人之间，肯定回答可以说 うん，否定回答可以说 ううん。注意长短。回答时常省去话题，二类形容词和名词后面的 だ 也常省去。",`
[うん、行く]。 嗯，我去。
[ううん、行かない]。 不，我不去。
[うん、見た]。 嗯，看了。
[ううん、見なかった]。 不，没看。
[うん、元気]。 嗯，身体很好。
[ううん、学生じゃない]。 不，我不是学生。`);
  unit("口语里的转折","简体小句 ＋ けど、～","第 8 章学过用 が 表示转折。和朋友说话时常用 けど。名词和二类形容词的非过去肯定形式接 けど 时，保留 だ，如 好きだけど。",`
海は[好きだ]けど、泳がない。 喜欢大海，但不游泳。
この店は[安い]けど、遠い。 这家店便宜，但很远。
明日は[休みだ]けど、忙しい。 明天放假，但很忙。
昨日は[雨だった]けど、楽しかった。 昨天下了雨，但玩得很开心。
船に[乗った]けど、亀は見なかった。 坐了船，但没见到海龟。
この島は[小さい]けど、便利だ。 这个岛很小，但很方便。`);
  unit("交换旅行感想","～ね 寻求认同　～よ 提醒对方","一起看风景时，用 ね 邀对方认同。想告诉对方一件事或提醒对方，用 よ。看清对话里是谁知道这件事。",`
海が[青いね]。 海好蓝啊，对吧？
この島は[静かだね]。 这座岛很安静，对吧？
昨日は[楽しかったね]。 昨天玩得很开心，对吧？
今日は波が[高いよ]。 提醒你，今天浪很高哦。
もう船が[出たよ]。 告诉你，船已经开了。
明日は店が[休みだよ]。 提醒你，明天店里休息哦。`);
  unit("再去一次冲绳","在会话中用简体谈经历和计划","把前半章的句型放进朋友间的对话。行ったことがありますか 变成 行ったことがある？建议句末的 いいです 变成 いい，前面的动词形式不变。",`
沖縄へ[行ったことがある]？ 你去过冲绳吗？
ううん、一度も[行ったことがない]。 不，一次也没去过。
海で[泳いだ後で]、何をする？ 在海里游完泳后做什么？
[帰る前に]、貝を拾う。 回去前捡贝壳。
今日は[泳がないほうがいい]よ。 今天最好别游泳哦。
明日は早く[起きたほうがいい]ね。 明天最好早点起床，对吧？`);

  const stages=[];
  for(const [i,group] of lessons.entries()){
    const script=pages[Math.floor(stages.length/6)];
    const common={advanced:true,grammar:true,script};
    stages.push({...group,...common,count:12,tip:group.pattern});
    if(i===10||i===21){
      const mid=i===10,tip=mid?"た形、经历与建议 · 六选一":"た形与简体会话 · 六选一";
      stages.push({...common,title:mid?"中场挑战":"海岛重逢",boss:true,review:true,tip,pattern:tip,
        count:mid?24:30,groups:lessons.slice(0,i+1)});
    }
  }

  function conversion(g,line,reverse,n,shuffle){
    const {source,focus,meaning,te,near}=line;
    const answer=reverse?source:focus;
    const similar=reverse?[]:[...near,te||source];
    const wrong=[...new Set([...similar,...shuffle(g.pool.map(l=>reverse?l.source:l.focus))])].filter(v=>v!==answer);
    const options=shuffle([answer,...wrong.slice(0,n-1)]);
    const target=te?(reverse?"基本形":"た形"):(reverse?"礼貌体":"简体");
    return {grammar:true,verb:g.kind!=="plain",mode:reverse?"source":g.kind,
      prompt:reverse?focus:source,cue:meaning,hint:"选出"+target,
      options,answer:options.indexOf(answer),correction:line.ja+" · "+kana(focus)+"（"+meaning+"）"};
  }

  // Alternatives for the same verb test conjugation even when the meaning is obvious.
  const contrasts={
    行った:"行く 行って",泳いだ:"泳ぐ 泳いで",乗った:"乗る 乗って",食べた:"食べる 食べて",
    見た:"見る 見て",した:"する して",撮った:"撮る 撮って",終わった:"終わる 終わって",
    寝た:"寝ない 寝て",寝ない:"寝た 寝て",飲んだ:"飲まない 飲んで",飲まない:"飲んだ 飲んで",
    行かない:"行った 行って",行く:"行った 行って",暑い:"暑いだ 暑かった",楽しかった:"楽しいだった 楽しい",
    元気:"元気な 元気だった",学生:"学生な 学生だった",好きだ:"好きな 好きく",安い:"安いだ 安いな",
    休みだ:"休みな 休みた",雨だった:"雨かった 雨だ",小さい:"小さいだ 小さな",
    泳ぐ前に:"泳いだ後で 泳いだ前に",泳いだ後で:"泳ぐ前に 泳ぐ後で",
    帰る前に:"帰った後で 帰った前に",帰った後で:"帰る前に 帰る後で",
    食べる前に:"食べた後で 食べた前に",食べた後で:"食べる前に 食べる後で",
    行ったことがある:"行くことがある 行ったことがない",行ったことがない:"行くことがない 行ったことがある",
    泳がないほうがいい:"泳いだほうがいい 泳いでほうがいい",起きたほうがいい:"起きないほうがいい 起きてほうがいい",
    青いね:"青いよ 青いだね",静かだね:"静かだよ 静かなね",楽しかったね:"楽しかったよ 楽しいね",
    高いよ:"高いね 高いだよ",出たよ:"出たね 出るよ",休みだよ:"休みだね 休みなよ"
  };
  function ask(g,line,mode,n,shuffle){
    if(g.kind!=="sentence")return conversion(g,line,mode==="ja",n,shuffle);
    const gap=mode==="gap";
    const key=mode==="zh"?"zh":"ja";
    const answer=gap?line.focus:line[key];
    const bank=gap?g.choices:g.pool.map(l=>l[key]);
    const close=gap&&contrasts[answer]?contrasts[answer].split(" "):[];
    const wrong=[...new Set([...close,...shuffle(bank.filter(v=>v!==answer))])];
    const options=shuffle([answer,...wrong.slice(0,n-1)]);
    return {grammar:true,mode:gap?"gap":mode,options,answer:options.indexOf(answer),
      prompt:gap?line.left+"＿"+line.right:mode==="ja"?line.zh:line.ja,
      cue:gap?line.zh:"",hint:gap?"按中文补全句子":mode==="ja"?"选择对应的日语":"选择对应的中文",
      correction:line.ja+" "+line.zh};
  }
  function questions(stage,shuffle){
    if(stage.boss){
      const groups=[...stage.groups];
      while(groups.length<stage.count)groups.push(...shuffle(stage.groups).slice(0,stage.count-groups.length));
      const decks=new Map(stage.groups.map(g=>[g,shuffle(g.pool)]));
      return shuffle(groups).map((g,i)=>ask(g,decks.get(g).pop(),["gap","zh","ja"][i%3],6,shuffle));
    }
    const first=shuffle(stage.pool).map(line=>ask(stage,line,"gap",4,shuffle));
    const mix=shuffle(stage.pool).map((line,i)=>ask(stage,line,stage.kind==="sentence"&&i%2?"zh":"ja",4,shuffle));
    return [...first,...mix];
  }
  const themes=["变形与填空","理解句意","双向互译","句尾变化","时态辨析","综合练习","语境辨析","六选填空","快速互译","综合挑战"];
  const pairs=[
    ["行った","去了"],["行かなかった","没去"],["行く","去"],["行かない","不去"],
    ["泳ぐ前に","游泳前"],["泳いだ後で","游泳后"],["泳いだことがある","游过泳"],["泳いだほうがいい","最好游泳"],
    ["暑い","热"],["暑くない","不热"],["暑かった","当时热"],["暑くなかった","当时不热"],
    ["静かだ","安静"],["静かじゃない","不安静"],["静かだった","当时安静"],["静かじゃなかった","当时不安静"],
    ["休みだ","放假"],["休みじゃない","不放假"],["休みだった","当时放假"],["休みじゃなかった","当时不放假"],
    ["来た","来了"],["来なかった","没来"],["来る","来"],["来ない","不来"]
  ];
  function spot(tier,shuffle){
    const size=tier-5,answer=Math.floor(Math.random()*size);
    const rows=[];
    while(rows.length<size)rows.push(...shuffle(pairs).slice(0,size-rows.length));
    const [bad,correct]=rows[answer];
    const start=Math.floor(pairs.indexOf(rows[answer])/4)*4;
    const similar=pairs.slice(start,start+4);
    const wrong=shuffle(similar.filter(p=>p[1]!==correct))[0][1];
    return {pairs:rows.map(([text,roman],i)=>({text,roman,reading:i===answer?wrong:roman})),answer,correction:bad+" · "+correct};
  }
  function challenge(tier,shuffle){
    if(tier>10)return Array.from({length:9},()=>spot(tier,shuffle));
    const modes=[["gap"],["zh"],["zh","ja"],["gap","ja"],["zh","gap"],["zh","ja","gap"],["gap","ja"],["gap"],["zh","ja"],["gap","zh","ja"]][tier-1];
    return shuffle(lessons).slice(0,9).map((g,i)=>ask(g,shuffle(g.pool)[0],modes[i%modes.length],tier<8?4:6,shuffle));
  }
  return {stages,pages,ruby,questions,challenge,themes};
})();

Okinawa.emblem=`<svg class="towerIcon" viewBox="0 0 100 100" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
  <circle cx="50" cy="50" r="46" fill="#128b98" stroke="#8ee7dc" stroke-width="3"/>
  <path fill="#fcb645" d="M14 65Q42 95 83 69L60 85H37Z"/>
  <g fill="#ff5956" stroke="#bf3647" stroke-width="2.5">${[0,72,144,216,288].map(a=>'<path transform="rotate('+a+' 50 52)" d="M50 53Q17 32 32 21Q32 12 45 15Q58 5 65 21Q73 36 50 53Z"/>').join("")}</g>
  <circle cx="50" cy="52" r="11" fill="#c22a47"/><path d="M50 52Q68 37 78 24" stroke="#ffe28b" stroke-width="4" fill="none"/>
  <g fill="#ffbf3e"><circle cx="78" cy="23" r="5"/><circle cx="71" cy="21" r="3"/><circle cx="81" cy="31" r="3"/></g>
</svg>`;
Okinawa.souvenirs=[
  ["islandShell","贝壳",200,"貝","かい","kai","海で貝を拾った。","在海边捡了贝壳。"],
  ["beachShades","太阳镜",250,"サングラス","サングラス","sangurasu","サングラスを持って行ったほうがいいよ。","最好带上太阳镜哦。"],
  ["pineapple","菠萝",250,"パイナップル","パイナップル","painappuru","沖縄のパイナップルを食べたことがある？","吃过冲绳的菠萝吗？"],
  ["seaTurtle","海龟",300,"亀","かめ","kame","海で亀を見たよ。","我在海里看到海龟了哦。"]
];
Okinawa.pictures=()=>({
  islandShell:'<path fill="#f58d6f" d="M45 63L28 81Q40 89 56 82Q72 89 84 81L67 63Z"/><path fill="#ffcf9a" d="M53 80Q1 55 9 34Q10 27 20 27Q19 13 35 16Q42 4 56 12Q70 4 77 16Q93 13 92 27Q103 27 103 37Q105 57 59 80Z"/><path fill="none" stroke="#ef8667" stroke-width="4" d="M20 29Q29 51 51 75M35 18Q41 49 54 75M56 14V74M77 18Q71 49 58 75M92 29Q83 51 61 75"/>',
  beachShades:'<path d="M8 36L29 12H42M104 36L83 12H70" fill="none" stroke-width="7"/><path fill="#ee583f" d="M4 30Q28 22 50 31H62Q84 22 108 30V43L104 45Q100 82 72 69Q61 63 61 45H51Q51 63 40 69Q12 82 8 45L4 43Z"/><path fill="#284977" d="M15 38Q29 33 44 39Q44 63 29 63Q16 63 15 38ZM68 39Q83 33 97 38Q96 63 83 63Q68 63 68 39Z"/><path stroke="#8be7ed" stroke-width="5" d="M22 49L30 41M75 49L83 41"/>',
  pineapple:'<path fill="#3ab886" d="M49 38Q31 22 23 22Q32 16 45 21L40 6L53 18L61 3L65 19L81 10L74 24L90 25L66 39Z"/><rect x="29" y="29" width="54" height="60" rx="23" fill="#ffbd39"/><path stroke="#d57a25" stroke-width="3" d="M44 36L78 70M34 48L69 83M35 65L53 83M62 35L78 51M68 36L34 70M78 48L43 83M77 65L59 83M50 35L34 51"/>',
  seaTurtle:'<g transform="rotate(-22 56 46)"><path fill="#64c9a1" d="M18 45Q0 25 11 27L37 33Q61 -3 79 9L66 37V57L79 85Q61 97 37 60L11 66Q0 68 18 45Z"/><ellipse cx="89" cy="46" rx="20" ry="15" fill="#8adfa7"/><circle cx="96" cy="43" r="3"/><ellipse cx="46" cy="46" rx="34" ry="25" fill="#259688"/><path fill="#79cd78" d="M28 46L37 33H55L64 46L55 59H37Z"/><path d="M13 46H28M64 46H79M37 33L31 24M55 33L61 24M37 59L31 68M55 59L61 68"/></g>'
});
if(typeof module!=="undefined")module.exports=Okinawa;
