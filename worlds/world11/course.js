"use strict";

const Otaru=(()=>{
  const pages=["ない形","请求与义务","基本形与能力","爱好与顺序"];
  const readings=Object.fromEntries(`
    来:こ 来ました:きました 来ない:こない 来ます:きます 来る:くる 来て:きて 来なく:こなく 来なければ:こなければ
    何か:なにか 誰:だれ 何:なに 私:わたし 今日:きょう 明日:あした 昨日:きのう 毎日:まいにち 今:いま 今晩:こんばん
    朝:あさ 夜:よる 早:はや 雪:ゆき 運河:うんが 小樽:おたる 北海道:ほっかいどう 日本語:にほんご 日本:にほん 英語:えいご
    家:いえ 駅:えき 学校:がっこう 教室:きょうしつ 会社:かいしゃ 図書館:としょかん 店:みせ 部屋:へや 公園:こうえん
    道:みち 橋:はし 山:やま 海:うみ 川:かわ 中:なか 外:そと 前:まえ 駅前:えきまえ 入口:いりぐち
    友達:ともだち 父:ちち 母:はは 姉:あね 兄:あに 妹:いもうと 弟:おとうと 学生:がくせい 先生:せんせい
    医者:いしゃ 人:ひと 受付:うけつけ 名前:なまえ 住所:じゅうしょ 電話:でんわ 仕事:しごと 宿題:しゅくだい
    会議:かいぎ 授業:じゅぎょう 試験:しけん 練習:れんしゅう 旅行:りょこう 勉強:べんきょう 掃除:そうじ 趣味:しゅみ
    運転:うんてん 料理:りょうり 散歩:さんぽ 写真:しゃしん 音楽:おんがく 映画:えいが 絵:え 漢字:かんじ
    本:ほん 新聞:しんぶん 手紙:てがみ 切手:きって 地図:ちず 紙:かみ 荷物:にもつ 傘:かさ 手袋:てぶくろ
    机:つくえ 窓:まど 電気:でんき 鍵:かぎ 車:くるま 自転車:じてんしゃ 電車:でんしゃ 船:ふね 切符:きっぷ
    靴:くつ 薬:くすり お金:おかね 時間:じかん 水:みず お茶:おちゃ 魚:さかな 朝ご飯:あさごはん ご飯:ごはん
    食事:しょくじ 出発:しゅっぱつ 出張:しゅっちょう 今日中:きょうじゅう 今度:こんど 週末:しゅうまつ
    入:はい 帰:かえ 見:み 食:た 起:お 寝:ね 開:あ 閉:し 着:つ 借:か 教:おし 忘:わす 調:しら
    読:よ 書:か 聞:き 飲:の 話:はな 泳:およ 買:か 会:あ 使:つか 歌:うた
    取:と 乗:の 走:はし 待:ま 立:た 遊:あそ 休:やす 行:い 働:はたら 持:も 撮:と 思:おも
    触:さわ 捨:す 押:お 急:いそ 消:け 払:はら 集:あつ 作:つく 返:かえ 送:おく 歩:ある
    洗:あら 選:えら 弾:ひ 出:で 描:か 泊:と 並:なら 置:お 予約:よやく 確認:かくにん
    脱:ぬ 登:のぼ 資料:しりょう 星:ほし 一つ:ひとつ 上手:じょうず 少:すこ 好:す 手:て 目:め 高:たか
  `.trim().split(/\s+/).map(x=>x.split(":")));
  const lookup=new RegExp(Object.keys(readings).sort((a,b)=>b.length-a.length).join("|"),"g");
  const ruby=s=>s.replace(lookup,k=>"<ruby>"+k+"<rt>"+readings[k]+"</rt></ruby>");
  const kana=s=>s.replace(lookup,k=>readings[k]);
  const lessons=[];
  // Each row keeps the three related forms together. The contrast is a common mistake.
  function forms(title,pattern,rule,rows,restore=false){
    const pool=rows.trim().split("\n").map(row=>{
      const [base,masu,nai,meaning,mistake]=row.trim().split(" ");
      const source=restore?masu:base,focus=restore?base:nai;
      return {base,masu,nai,source,focus,meaning,mistake,left:source+" → ",right:"",
        ja:source+" → "+focus,zh:meaning+" · "+kana(focus)};
    });
    lessons.push({title,pattern,rule,pool,kind:restore?"restore":"nai"});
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

  forms("ない形 · 二类动词","二类动词去掉 る，加 ない","ない形是动词的简体非过去否定形式。食べません 和 食べない 都表示不吃，前者更礼貌。先确认是二类动词，再去掉词尾 る。",`
食べる 食べます 食べない 吃 食べらない
見る 見ます 見ない 看 見らない
起きる 起きます 起きない 起床 起きらない
寝る 寝ます 寝ない 睡觉 寝らない
開ける 開けます 開けない 打开 開けらない
閉める 閉めます 閉めない 关上 閉めらない`);
  forms("ない形 · 三类动词","する → しない　来る → 来ない","する 变成 しない，前面的名词保留。来る（くる）的ない形是 来ない（こない）。注意对比 来ます（きます）的读音。",`
する します しない 做 すない
来る 来ます 来ない 来らない
勉強する 勉強します 勉強しない 学习 勉強すない
掃除する 掃除します 掃除しない 打扫 掃除すない
電話する 電話します 電話しない 打电话 電話すない
散歩する 散歩します 散歩しない 散步 散歩すない`);
  forms("ない形 · 五段动词","一类动词词尾换成同行あ段，再加 ない","く→か、ぐ→が、す→さ、む→ま、ぶ→ば、ぬ→な。比如 読む 的 む 在ま行，换成 ま 后加 ない，得到 読まない。",`
書く 書きます 書かない 写 書きない
聞く 聞きます 聞かない 听 聞きない
泳ぐ 泳ぎます 泳がない 游泳 泳ぎない
話す 話します 話さない 说话 話しない
読む 読みます 読まない 读 読みない
遊ぶ 遊びます 遊ばない 玩 遊びない`);
  forms("ない形 · う、つ、る","う → わない　つ → たない　る → らない","う 结尾要换成 わ，注意 買う → 買わない。一类的 帰る 变 帰らない，二类的 見る 变 見ない。先分清类别再变形。",`
買う 買います 買わない 买 買あない
会う 会います 会わない 见面 会あない
使う 使います 使わない 使用 使あない
待つ 待ちます 待たない 等待 待ちない
帰る 帰ります 帰らない 回去 帰ない
乗る 乗ります 乗らない 乘坐 乗ない`);
  forms("ない形 · 例外与复习","ある → ない　いる → いない","表示物品存在的 ある 直接变成 ない。表示人、动物存在的 いる 按二类变化。行く 的て形虽特殊，ない形仍按 く→か 的规则变。",`
ある あります ない 有（物品） あらない
いる います いない 在（人或动物） いらない
行く 行きます 行かない 去 行きない
入る 入ります 入らない 进入 入ない
借りる 借ります 借りない 借入 借りらない
忘れる 忘れます 忘れない 忘记 忘れらない`);
  unit("请不要做","动词ない形 ＋ でください","提出否定请求时，保留完整的 ない，再接 でください。入らない → 入らないでください。对比肯定请求 入ってください。",`
この部屋に[入らない]でください。 请不要进这个房间。
窓を[開けない]でください。 请不要开窗。
写真を[撮らない]でください。 请不要拍照。
ここで[走らない]でください。 请不要在这里跑。
切符を[忘れない]でください。 请不要忘记车票。
ここで電話を[しない]でください。 请不要在这里打电话。`);
  unit("必须做的事","ない → なければなりません","把ない形末尾的 ない 整体换成 なければなりません，表示必须做。行かない → 行かなければなりません。句末虽有 ません，整句表达的是义务。",`
薬を[飲ま]なければなりません。 必须吃药。
今日は早く[帰ら]なければなりません。 今天必须早点回家。
名前を[書か]なければなりません。 必须写名字。
宿題を[し]なければなりません。 必须做作业。
明日は早く[起き]なければなりません。 明天必须早起。
ここで靴を[脱が]なければなりません。 在这里必须脱鞋。`);
  unit("口语中的必须","ない形 ＋ といけません","会话中也常用 ないといけません 表达义务。这里保留 ない。買わないといけません 和 買わなければなりません 都表示必须买。",`
切符を[買わない]といけません。 得买票。
先生に[会わない]といけません。 得去见老师。
明日も学校に[来ない]といけません。 明天也得到学校来。
荷物を[持たない]といけません。 得带上行李。
本を[返さない]といけません。 得还书。
母に電話を[しない]といけません。 得给妈妈打电话。`);
  unit("可以不做","ない → なくてもいいです","把 ない 换成 なくてもいいです 表示没有必要做。行かなくてもいいです 表示可以不去，行かないでください 则是请不要去。",`
明日は[来なくても]いいです。 明天可以不来。
ここで[待たなくても]いいです。 不用在这里等。
名前を[書かなくても]いいです。 不用写名字。
お金を[払わなくても]いいです。 不用付钱。
今日は[働かなくても]いいです。 今天不用工作。
予約を[しなくても]いいです。 不用预约。`);
  const modal="ないでください なければなりません なくてもいいです なかったです なくてもいいですか なければなりませんか";
  unit("义务还是请求","请不要 ／ 必须 ／ 不必","先根据中文判断是请求、义务，还是免除义务，再决定 ない 后面怎么接。加 か 可以询问是否必须做，或是否可以不做。",`
ここに入ら[ないでください]。 请不要进入这里。
ここに入ら[なければなりません]。 必须进入这里。
ここに入ら[なくてもいいです]。 不必进入这里。
明日も来[なければなりませんか]。 明天也必须来吗？
明日は来[なくてもいいですか]。 明天可以不来吗？
明日は来[ないでください]。 明天请不要来。`,modal);
  unit("谁是老师","疑问词 が ～ですか ／ 回答也用 が","要找出符合条件的人或物，疑问词作主语时用 が。回答中也用 が 标出答案。注意观察问句和答句中 が 前面的词。",`
[誰]が先生ですか。 谁是老师？
[あの人]が先生です。 那个人是老师。
[どれ]が私の荷物ですか。 哪件是我的行李？
[これ]が私の荷物です。 这就是我的行李。
[どこ]が入口ですか。 哪里是入口？
[ここ]が入口です。 这里就是入口。`);
  forms("从ます形还原基本形","基本形就是词典形","复习第 4 章。查词典用的形式也叫基本形。二类动词去掉 ます 加 る。三类的 します 还原为 する，来ます（きます）还原为 来る（くる）。",`
食べる 食べます 食べない 吃 食ぶ
見る 見ます 見ない 看 見う
起きる 起きます 起きない 起床 起く
寝る 寝ます 寝ない 睡觉 寝う
勉強する 勉強します 勉強しない 学习 勉強しる
来る 来ます 来ない 来 来う`,true);
  forms("还原五段动词","去掉 ます，末尾い段换回同行う段","一类动词从ます形还原时，先去掉 ます。読み 的 み 换回 む，待ち 的 ち 换回 つ。買い、会い 末尾的 い 都换回 う。",`
読む 読みます 読まない 读 読みる
書く 書きます 書かない 写 書きる
話す 話します 話さない 说话 話しる
待つ 待ちます 待たない 等待 待ちる
買う 買います 買わない 买 買いる
帰る 帰ります 帰らない 回去 帰りる`,true);
  unit("把动作当成一件事","动词基本形 ＋ こと","用 こと 把动作当成一件事来谈。比如 写真を撮ること 就是「拍照这件事」。こと 前面用基本形，句末再用 です 表示礼貌。",`
本を[読む]ことが好きです。 喜欢读书。
音楽を[聞く]ことが好きです。 喜欢听音乐。
写真を[撮る]ことが好きです。 喜欢拍照。
公園を[歩く]ことが好きです。 喜欢在公园散步。
映画を[見る]ことが好きです。 喜欢看电影。
料理を[する]ことが好きです。 喜欢做饭。`);
  unit("我会做什么","动词基本形 ＋ ことができます","用 ことができます 表示具备某种能力。泳ぎます → 泳ぐことができます。礼貌形式只放在句末的 できます 上。",`
私は[泳ぐ]ことができます。 我会游泳。
姉は車を[運転する]ことができます。 姐姐会开车。
私は日本語を[話す]ことができます。 我会说日语。
弟は自転車に[乗る]ことができます。 弟弟会骑自行车。
兄はピアノを[弾く]ことができます。 哥哥会弹钢琴。
私は漢字を[書く]ことができます。 我会写汉字。`);
  unit("在这里能做吗","～ことができますか ／ できません","这个句型也能说条件是否允许。疑问句在 できます 后加 か，否定换成 できません。能不能做和必不必须做是两个问题。",`
ここで切符を買うことが[できますか]。 这里能买票吗？
駅で切符を買うことが[できます]。 在车站可以买票。
ここで写真を撮ることが[できません]。 这里不能拍照。
日本語で予約することが[できますか]。 能用日语预约吗？
昨日は船に乗ることが[できませんでした]。 昨天没能坐船。
昨日は星を見ることが[できました]。 昨天看到了星星。`,"できますか できます できません できました できませんでした できましたか");
  unit("能做与喜欢做","～ことができます ／ ～ことが好きです","会做某事和喜欢做某事分别用 できます 和 好きです。比较同一个动作后面的说法。询问能力用 できますか，询问喜好用 好きですか。",`
私は歌を歌うことが[できます]。 我会唱歌。
私は歌を歌うことが[好きです]。 我喜欢唱歌。
魚を料理することが[できますか]。 你会做鱼吗？
魚を料理することが[好きですか]。 你喜欢做鱼吗？
私はスキーをすることが[できません]。 我不会滑雪。
私はスキーをすることが[好きではありません]。 我不喜欢滑雪。`,"できます 好きです できますか 好きですか できません 好きではありません");
  unit("介绍自己的爱好","趣味は ～ことです","说爱好可以直接用名词，如 趣味は旅行です。想用动词介绍具体活动时，说 趣味は旅行することです。这里的 こと 后面直接接 です。",`
趣味は絵を[描く]ことです。 爱好是画画。
趣味は切手を[集める]ことです。 爱好是集邮。
趣味はケーキを[作る]ことです。 爱好是做蛋糕。
趣味は山に[登る]ことです。 爱好是爬山。
趣味は運河の写真を[撮る]ことです。 爱好是拍运河的照片。
趣味は日本を[旅行する]ことです。 爱好是在日本旅行。`);
  unit("做某事之前","动词基本形 ＋ 前に","在 A 前做 B，说 A 前に B。先发生的是后面的 B。即使整件事在过去，前に 前面的动词仍用基本形，时态放在句末。",`
[寝る]前に、本を読みます。 睡前看书。
ご飯を[食べる]前に、手を洗います。 吃饭前洗手。
家を[出る]前に、窓を閉めました。 出门前关了窗。
船に[乗る]前に、切符を買いました。 坐船前买了票。
小樽へ[行く]前に、地図を見ました。 去小樽前看了地图。
[帰る]前に、先生に会いました。 回家前见了老师。`);
  unit("名词后面的前に","名词 ＋ の前に ／ 动词 ＋ 前に","接名词时别忘了 の。食事の前に 和 食べる前に 都表示吃饭前。再和 てから 比较，食べてから 是吃完以后。",`
食事[の前に]、手を洗います。 饭前洗手。
会議[の前に]、資料を読みます。 开会前看资料。
ご飯を食べ[る前に]、薬を飲みます。 吃饭前吃药。
ご飯を食べ[てから]、薬を飲みます。 吃完饭后吃药。
駅に着[く前に]、電話します。 到车站前打电话。
駅に着[いてから]、電話します。 到车站后再打电话。`,"の前に る前に てから く前に いてから に前に");
  unit("还没确定的人或事","疑问词 ＋ か","何か（なにか）表示某样东西，誰か 表示某个人，どこか 表示某处。这里的 か 就在疑问词后，句子本身可以是陈述句。",`
[何か]食べたいです。 想吃点什么。
[誰か]来ました。 有人来了。
[どこか]へ行きたいです。 想去某个地方。
[いつか]北海道へ行きます。 总有一天要去北海道。
[どれか]一つ選んでください。 请从中选一个。
[何か]飲みませんか。 要不要喝点什么？`,"何か 誰か どこか いつか どれか 何も");
  unit("运河夜游","请求、义务、能力与先后顺序","准备去看小樽运河的灯。先分清提醒、义务和许可，再看 こと 与 前に 前面该用什么形式。",`
手袋を[忘れないでください]。 请别忘了手套。
今日は予約を[しなくてもいいです]。 今天不用预约。
船に乗る前に切符を[買わなければなりません]。 上船前必须买票。
ここでグラスを[作ることができます]。 这里能制作玻璃杯。
ランプに[触らないでください]。 请不要碰灯。
[帰る前に]、写真を撮りましょう。 回去前一起拍照吧。`);
  if(lessons.length!==22)throw Error("教学关数量不匹配");
  const stages=[];
  for(const [i,group] of lessons.entries()){
    const script=pages[Math.floor(stages.length/6)];
    const common={advanced:true,grammar:true,script};
    stages.push({...group,...common,count:12,tip:group.pattern});
    if(i===10||i===21){
      const mid=i===10,tip=mid?"ない形与请求、义务 · 六选一":"动词变形与句型综合 · 六选一";
      stages.push({...common,title:mid?"中场挑战":"雪灯之路",boss:true,review:true,tip,pattern:tip,
        count:mid?24:30,groups:lessons.slice(0,i+1)});
    }
  }


  // Test inflection with a close alternative, then ask for the original form.
  function conversion(group,line,reverse,n,shuffle){
    const restore=group.kind==="restore";
    const {source,focus,meaning,masu,nai,base,mistake}=line;
    const reading=!reverse&&["来ない","来る"].includes(focus);
    const answer=reverse?source:reading?kana(focus):focus;
    const label=restore?"基本形":"ない形";
    const field=reverse?"source":"focus";
    const special=reading?(restore?["きる","こる","ける","かる","こない"]:["きない","くない","こらない","くらない","きません"]):
      reverse?[]:[mistake,restore?nai:masu,restore?masu:base];
    const wrong=[...new Set([...special,...shuffle(group.pool.map(l=>l[field]))])].filter(v=>v!==answer);
    const options=shuffle([answer,...wrong.slice(0,n-1)]);
    return {grammar:true,verb:true,mode:reverse?"source":group.kind,prompt:reverse?focus:source,cue:meaning,
      hint:"选出"+(reverse?(restore?"ます形":"基本形"):label+(reading?"的读音":"")),
      options,answer:options.indexOf(answer),correction:line.ja+" · "+kana(focus)+"（"+meaning+"）"};
  }
  // Whole endings, particles and dictionary forms get their own second gap.
  function detail(line){
    const {left,focus,right}=line;
    const part=(l,f,r,b)=>({left:l,focus:f,right:r,choices:b.split(" ")});
    if(right.startsWith("が")&&right.includes("です")){
      return part(left+focus,"が",right.slice(1),"が を に へ で の");
    }
    if(right==="なければなりません。"){
      return part(left+focus,"なければなりません","。","なければなりません ないでください ないです なかったです なければなりませんか ないですか");
    }
    if(right==="でください。"){
      return part(left+focus,"でください","。","でください てください ください てます ます でした");
    }
    if(right==="といけません。"||focus.endsWith("なくても")){
      const stem=focus.replace(/(?:ない|なくても)$/u,"");
      const target=(focus+right).slice(stem.length,-1);
      const options="ないでください ないといけません なくてもいいです なかったです なくてもいいですか ないといけませんか";
      return part(left+stem,target,"。",options);
    }
    if(right.startsWith("こと")||right.startsWith("前に")){
      const form=verbs.get(focus);
      if(form)return part(left,focus,right,form.join(" "));
    }
    if(focus.endsWith("前に")&&left.endsWith("食べ")){
      return part(left,focus,right,"る前に た前に ます前に て前に てから の前に");
    }
    return null;
  }
  // The first form in each set is the one required before こと and 前に.
  const verbs=new Map(`
読む 読みます 読んで 読み 読んだ 読むの
聞く 聞きます 聞いて 聞き 聞いた 聞くの
撮る 撮ります 撮って 撮り 撮った 撮るの
歩く 歩きます 歩いて 歩き 歩いた 歩くの
見る 見ます 見て 見 見た 見るの
する します して し した するの
泳ぐ 泳ぎます 泳いで 泳ぎ 泳いだ 泳ぐの
運転する 運転します 運転して 運転し 運転した 運転するの
話す 話します 話して 話し 話した 話すの
乗る 乗ります 乗って 乗り 乗った 乗るの
弾く 弾きます 弾いて 弾き 弾いた 弾くの
書く 書きます 書いて 書き 書いた 書くの
描く 描きます 描いて 描き 描いた 描くの
集める 集めます 集めて 集め 集めた 集めるの
作る 作ります 作って 作り 作った 作るの
登る 登ります 登って 登り 登った 登るの
旅行する 旅行します 旅行して 旅行し 旅行した 旅行するの
寝る 寝ます 寝て 寝 寝た 寝るの
食べる 食べます 食べて 食べ 食べた 食べるの
出る 出ます 出て 出 出た 出るの
行く 行きます 行って 行き 行った 行くの
帰る 帰ります 帰って 帰り 帰った 帰るの
`.trim().split("\n").map(row=>row.split(" ")).map(forms=>[forms[0],forms]));
  function ask(g,line,mode,n,shuffle){
    if(g.kind!=="sentence")return conversion(g,line,mode==="ja",n,shuffle);
    const gap=mode==="gap"||mode==="detail";
    const part=mode==="detail"&&detail(line)||line;
    const key=mode==="zh"?"zh":"ja";
    const answer=gap?part.focus:line[key];
    const bank=gap?(part.choices||g.choices):g.pool.map(l=>l[key]);
    const wrong=shuffle(bank.filter(v=>v!==answer));
    const options=shuffle([answer,...wrong.slice(0,n-1)]);
    return {grammar:true,mode:gap?"gap":mode,options,answer:options.indexOf(answer),
      prompt:gap?part.left+"＿"+part.right:mode==="ja"?line.zh:line.ja,
      cue:gap?line.zh:"",hint:gap?"按中文补全句子":mode==="ja"?"选择对应的日语":"选择对应的中文",
      correction:line.ja+" "+line.zh};
  }
  function questions(stage,shuffle){
    if(stage.boss){
      const groups=[...stage.groups];
      while(groups.length<stage.count)groups.push(...shuffle(stage.groups).slice(0,stage.count-groups.length));
      const decks=new Map(stage.groups.map(g=>[g,shuffle(g.pool)]));
      return shuffle(groups).map((g,i)=>ask(g,decks.get(g).pop(),["detail","zh","gap","ja"][i%4],6,shuffle));
    }
    const first=shuffle(stage.pool).map((line,i)=>ask(stage,line,i%2?"detail":"gap",4,shuffle));
    const mix=shuffle(stage.pool).map((line,i)=>ask(stage,line,stage.kind==="sentence"&&i%2?"zh":"ja",4,shuffle));
    return [...first,...mix];
  }
  const themes=["变形与填空","理解句意","双向互译","句型连接","否定辨析","综合练习","语境辨析","六选填空","快速互译","综合挑战"];
  const pairs=[
    ["来ない","不来"],["しない","不做"],["買わない","不买"],["帰らない","不回去"],
    ["書かない","不写"],["見ない","不看"],["泳がない","不游泳"],["待たない","不等"],
    ["行く前に","去之前"],["行ってから","去了之后"],["行かないでください","请别去"],["行かなくてもいい","可以不去"],
    ["行かなければなりません","必须去"],["行くことができます","能去"],["行きたい","想去"],["行きましょう","一起去吧"],
    ["誰か","某人"],["何か","某物"],["どこか","某处"],["いつか","某一天"],
    ["寝る前に","睡觉前"],["食事の前に","饭前"],["授業の前に","课前"],["出発の前に","出发前"]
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
    const modes=[["gap"],["zh"],["zh","ja"],["detail"],["zh","gap"],["zh","ja","gap"],["detail","ja"],["gap","detail"],["zh","ja"],["gap","zh","detail","ja"]][tier-1];
    return shuffle(lessons).slice(0,9).map((g,i)=>ask(g,shuffle(g.pool)[0],modes[i%modes.length],tier<8?4:6,shuffle));
  }
  return {stages,pages,ruby,questions,challenge,themes};
})();

Otaru.emblem=`<svg class="towerIcon" viewBox="0 0 100 100" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
  <circle cx="50" cy="50" r="46" fill="#334879" stroke="#82c3e6" stroke-width="3"/>
  <path fill="#ffdb86" stroke="#fff5cf" stroke-width="3" d="M28 33H72L65 70H35Z"/>
  <path fill="#223654" stroke="#11253e" stroke-width="3" d="M22 34L50 14L78 34ZM44 91V76H35L29 69H71L65 76H56V91Z"/>
  <path fill="none" d="M45 35L47 69M55 35L53 69" stroke="#a46336" stroke-width="3"/>
  <path fill="#f4fbff" d="M20 32Q25 22 35 22Q49 2 62 19Q75 20 80 32Q72 40 65 30Q56 27 52 31Q38 25 34 33Q24 36 20 32Z"/>
  <g fill="#fbffff"><circle cx="18" cy="52" r="4"/><circle cx="78" cy="63" r="3"/><circle cx="31" cy="14" r="2.4"/><circle cx="84" cy="43" r="2.5"/><circle cx="26" cy="72" r="2.4"/></g>
</svg>`;
Otaru.souvenirs=[
  ["mittens","手套",200,"手袋","てぶくろ","tebukuro","手袋を忘れないでください。","请别忘了手套。"],
  ["tumbler","玻璃杯",250,"グラス","グラス","gurasu","ここでグラスを作ることができます。","这里能制作玻璃杯。"],
  ["waxLight","蜡烛",250,"ろうそく","ろうそく","rōsoku","寝る前に、ろうそくを消します。","睡觉前吹灭蜡烛。"],
  ["gasLamp","灯",300,"ランプ","ランプ","ranpu","ランプに触らないでください。","请不要碰灯。"]
];
Otaru.pictures=()=>({
  mittens:'<g transform="rotate(-20 34 44)"><path fill="#f87765" d="M16 66V32Q18 4 38 14Q47 18 46 36Q61 25 59 44L47 68Z"/><rect x="14" y="64" width="36" height="15" rx="5" fill="#ffedcf"/><path stroke="white" d="M23 37L38 53M23 53L38 37M30 34V56"/></g><g transform="rotate(22 77 52)"><path fill="#e95254" d="M94 67V31Q94 7 76 11Q61 14 63 37Q45 24 49 44L63 68Z"/><rect x="60" y="65" width="36" height="15" rx="5" fill="#ffedcf"/><path stroke="white" d="M72 37L87 53M72 53L87 37M80 34V56"/></g>',
  tumbler:'<path fill="#94d8ea" d="M23 17L34 81Q56 94 78 81L89 17Z"/><path fill="#468ac3" d="M29 52Q42 45 56 56Q69 64 84 49L78 81Q55 94 34 81Z"/><ellipse fill="#e3ffff" cx="56" cy="17" rx="33" ry="8"/><path stroke="white" stroke-width="5" d="M36 34L41 63M65 39H77M71 33V45M57 61V72M51 67H63"/>',
  waxLight:'<ellipse cx="56" cy="79" rx="44" ry="11" fill="#67b7cb"/><path fill="#f7b87e" d="M35 41H77V78Q55 87 35 78Z"/><path fill="#fff4bd" d="M35 42Q55 32 77 42V61Q70 68 67 58V49Q59 42 54 61Q48 70 46 54Q39 60 35 54Z"/><path d="M56 45V29"/><path fill="#ff8a35" d="M55 34Q35 28 56 4Q77 28 55 34Z"/><path fill="#fffab9" stroke="none" d="M55 32Q46 28 56 16Q66 29 55 32Z"/>',
  gasLamp:'<circle cx="56" cy="15" r="10" fill="#fce4a7"/><path fill="#ffc766" d="M28 34H84L77 74H35Z"/><path stroke="#fff8c2" stroke-width="7" d="M54 62L56 44M63 55L65 48"/><path fill="#507889" d="M20 35L56 13L92 35ZM28 74H84L89 86H23Z"/><path d="M42 35L44 73M70 35L68 73"/><path fill="#f4ffff" d="M20 34Q30 21 41 21Q56 2 70 20Q85 20 92 34Q80 41 76 34Q65 29 58 35Q49 27 36 36Q27 40 20 34Z"/>'
});
if(typeof module!=="undefined")module.exports=Otaru;

