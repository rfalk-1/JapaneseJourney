"use strict";

// Shared readings, glosses, accent, audio keys and examples. Lesson groups retain their original order.
const Vocabulary=(()=>{
  const lessons=`
一 いち ichi 2 1 一から始める。 从一开始。
二 に ni 1 2 一、二と数える。 数一、二。
三 さん san 0 3 三と二で五だ。 三加二等于五。
四 よん yon 1 4 答えは四だ。 答案是四。
五 ご go 1 5 五まで数えて。 数到五。
六 ろく roku 2 6 六は偶数だ。 六是偶数。
七 なな nana 1 7 七は好きな数字だ。 我喜欢数字七。

八 はち hachi 2 8 八と一で九だ。 八加一等于九。
九 きゅう kyū 1 9 九の次は十だ。 九的下一个数是十。
十 じゅう jū 1 10 十まで数えよう。 数到十吧。
百 ひゃく hyaku 2 100 百まで数えた。 数到了一百。
千 せん sen 1 1000 千円です。 一千日元。
万 まん man 1 10000 一万円を貯めた。 攒了一万日元。
半 はん han 1 一半 今は三時半だ。 现在是三点半。

朝 あさ asa 1 早晨 朝、パンを食べる。 早上吃面包。
昼 ひる hiru 2 中午 昼に会おう。 中午见吧。
夜 よる yoru 1 夜晚 夜は静かだ。 晚上很安静。
今 いま ima 1 现在 今、何時？ 现在几点？
時間 じかん jikan 0 时间 時間がない。 没时间了。
時計 とけい tokei 0 钟表 時計を見る。 看钟。
分 ふん fun 1 分钟 五分待って。 等五分钟。

今日 きょう kyō 1 今天 今日は晴れだ。 今天是晴天。
昨日 きのう kinō 0 昨天 昨日、雨が降った。 昨天下雨了。
明日 あした ashita 0 明天 また明日。 明天见。
毎日 まいにち mainichi 1 每天 毎日、本を読む。 每天读书。
年 とし toshi 2 年 新しい年が始まる。 新的一年开始了。
月 つき tsuki 2 月亮 月がきれいだ。 月亮真美。
週末 しゅうまつ shūmatsu 0 周末 週末は京都へ行く。 周末去京都。

月曜日 げつようび getsuyōbi 3 星期一 月曜日は忙しい。 星期一很忙。
火曜日 かようび kayōbi 2 星期二 火曜日に会おう。 星期二见吧。
水曜日 すいようび suiyōbi 3 星期三 今日は水曜日だ。 今天是星期三。
木曜日 もくようび mokuyōbi 3 星期四 木曜日に帰る。 星期四回来。
金曜日 きんようび kin'yōbi 3 星期五 明日は金曜日だ。 明天是星期五。
土曜日 どようび doyōbi 2 星期六 土曜日は休みだ。 星期六休息。
日曜日 にちようび nichiyōbi 3 星期日 日曜日に遊ぼう。 星期天一起玩吧。

私 わたし watashi 0 我（通用） 私は学生です。 我是学生。
僕 ぼく boku 1 我（男性常用） 僕も行くよ。 我也去。
君 きみ kimi 0 你 君に会いたい。 想见你。
誰 だれ dare 1 谁 あの人は誰？ 那个人是谁？
友達 ともだち tomodachi 0 朋友 友達と話す。 和朋友聊天。
仲間 なかま nakama 3 伙伴 みんな仲間だ。 大家都是伙伴。
名前 なまえ namae 0 名字 名前を教えて。 告诉我你的名字。

家族 かぞく kazoku 1 家人 家族と暮らす。 和家人一起生活。
お父さん おとうさん otōsan 2 爸爸 お父さんはどこ？ 爸爸在哪儿？
お母さん おかあさん okāsan 2 妈妈 お母さん、ただいま。 妈妈，我回来了。
お兄さん おにいさん onīsan 2 哥哥 お兄さんは学生ですか。 你哥哥是学生吗？
お姉さん おねえさん onēsan 2 姐姐 お姉さんは優しいね。 你姐姐真温柔。
子供 こども kodomo 0 孩子 子供が遊んでいる。 孩子在玩。
赤ちゃん あかちゃん akachan 1 婴儿 赤ちゃんが寝ている。 宝宝在睡觉。

学校 がっこう gakkō 0 学校 学校まで歩く。 走路去学校。
学生 がくせい gakusei 0 学生 学生が集まる。 学生们集合。
先生 せんせい sensei 3 老师 先生に聞く。 问老师。
先輩 せんぱい senpai 0 前辈 先輩、ありがとう。 谢谢你，前辈。
教室 きょうしつ kyōshitsu 0 教室 教室に入る。 走进教室。
授業 じゅぎょう jugyō 1 课 授業が始まる。 开始上课了。
図書館 としょかん toshokan 2 图书馆 図書館で勉強する。 在图书馆学习。

鉛筆 えんぴつ enpitsu 0 铅笔 鉛筆で書く。 用铅笔写。
本 ほん hon 1 书 本を開く。 打开书。
紙 かみ kami 2 纸 紙を折る。 折纸。
手紙 てがみ tegami 0 信件 手紙が届いた。 收到了信。
傘 かさ kasa 1 雨伞 傘を持っていく。 带伞去。
窓 まど mado 1 窗户 窓を開けて。 请打开窗户。
机 つくえ tsukue 0 书桌 机の上に本がある。 书桌上有本书。

水 みず mizu 0 水 水をください。 请给我水。
牛乳 ぎゅうにゅう gyūnyū 0 牛奶 牛乳を飲む。 喝牛奶。
紅茶 こうちゃ kōcha 0 红茶 紅茶はいかがですか。 要喝红茶吗？
ご飯 ごはん gohan 1 米饭 ご飯を炊く。 煮米饭。
魚 さかな sakana 0 鱼 魚を焼く。 烤鱼。
肉 にく niku 2 肉 肉を切る。 切肉。
卵 たまご tamago 0 鸡蛋 卵を割る。 打鸡蛋。

電車 でんしゃ densha 0 电车 電車に乗る。 坐电车。
切符 きっぷ kippu 0 车票 切符を買う。 买车票。
空港 くうこう kūkō 0 机场 空港に着いた。 到机场了。
旅行 りょこう ryokō 0 旅行 旅行が好きだ。 喜欢旅行。
旅館 りょかん ryokan 0 日式旅馆 旅館に泊まる。 住日式旅馆。
地図 ちず chizu 1 地图 地図を見て。 看一下地图。
道 みち michi 0 道路 この道を行こう。 走这条路吧。

行く いく iku 0 去 京都へ行く。 去京都。
帰る かえる kaeru 1 回去 家に帰る。 回家。
来る くる kuru 1 来 友達が来る。 朋友要来。
走る はしる hashiru 2 跑 公園を走る。 在公园跑步。
入る はいる hairu 1 进入 店に入る。 走进店里。
出る でる deru 1 出去 朝、家を出る。 早上出门。
歩く あるく aruku 2 步行 川沿いを歩く。 沿河散步。

食べる たべる taberu 2 吃 魚を食べる。 吃鱼。
飲む のむ nomu 1 喝 お茶を飲む。 喝茶。
寝る ねる neru 0 睡觉 今日は早く寝る。 今天早点睡。
起きる おきる okiru 2 起床 六時に起きる。 六点起床。
買う かう kau 0 买 花を買う。 买花。
使う つかう tsukau 0 使用 何を使う？ 用什么？
作る つくる tsukuru 2 制作 ご飯を作る。 做饭。

見る みる miru 1 看 映画を見る。 看电影。
聞く きく kiku 0 听 音楽を聞く。 听音乐。
話す はなす hanasu 2 说 日本語で話す。 用日语说。
読む よむ yomu 1 阅读 手紙を読む。 读信。
書く かく kaku 1 写 名前を書く。 写名字。
歌う うたう utau 0 唱歌 一緒に歌う。 一起唱歌。
叫ぶ さけぶ sakebu 2 呼喊 大声で叫ぶ。 大声呼喊。

思う おもう omou 2 认为 私もそう思う。 我也这么想。
分かる わかる wakaru 2 明白 意味が分かる。 明白意思。
信じる しんじる shinjiru 3 相信 君を信じる。 我相信你。
忘れる わすれる wasureru 0 忘记 時間を忘れる。 忘了时间。
知る しる shiru 0 得知 答えを知る。 得知答案。
考える かんがえる kangaeru 3 思考 もう少し考える。 再想一想。
覚える おぼえる oboeru 3 记住 新しい言葉を覚える。 记住新词。

笑う わらう warau 0 笑 二人で笑う。 两个人一起笑。
泣く なく naku 0 哭 赤ちゃんが泣く。 宝宝哭了。
助ける たすける tasukeru 3 帮助 友達を助ける。 帮助朋友。
守る まもる mamoru 2 守护 家族を守る。 守护家人。
変わる かわる kawaru 0 发生变化 季節が変わる。 季节变换。
伝える つたえる tsutaeru 0 传达 気持ちを伝える。 表达心意。
生きる いきる ikiru 2 活着 自由に生きる。 自由地生活。

大きい おおきい ōkii 3 大的 大きい犬がいる。 有一只大狗。
小さい ちいさい chiisai 3 小的 小さい頃の夢だ。 是小时候的梦想。
長い ながい nagai 2 长的 夜が長い。 夜很长。
短い みじかい mijikai 3 短的 髪が短い。 头发很短。
高い たかい takai 2 高的 山が高い。 山很高。
低い ひくい hikui 2 低的 声が低い。 嗓音低沉。
白い しろい shiroi 2 白色的 白い花が咲く。 白花盛开。

新しい あたらしい atarashii 4 新的 新しい靴を買う。 买新鞋。
古い ふるい furui 2 旧的 古い町を歩く。 漫步古镇。
暑い あつい atsui 2 炎热的 今日は暑い。 今天很热。
寒い さむい samui 2 寒冷的 朝は寒い。 早晨很冷。
明るい あかるい akarui 0 明亮的 部屋が明るい。 房间很明亮。
暗い くらい kurai 0 昏暗的 外はもう暗い。 外面已经黑了。
早い はやい hayai 2 早的 まだ早いよ。 还早呢。

強い つよい tsuyoi 2 强的 風が強い。 风很大。
弱い よわい yowai 2 弱的 光が弱い。 光线很弱。
優しい やさしい yasashii 0 温柔的 先生は優しい。 老师很温柔。
眠い ねむい nemui 0 困倦的 もう眠い。 已经困了。
楽しい たのしい tanoshii 3 开心的 旅行は楽しい。 旅行很开心。
悲しい かなしい kanashii 0 悲伤的 悲しい歌だ。 是首悲伤的歌。
可愛い かわいい kawaii 3 可爱的 猫が可愛い。 猫很可爱。

好き すき suki 2 喜欢 音楽が好きです。 我喜欢音乐。
嫌い きらい kirai 0 讨厌 雨は嫌いだ。 讨厌下雨。
元気 げんき genki 1 有精神 お元気ですか。 你好吗？
大切 たいせつ taisetsu 0 重要 大切な友達だ。 是重要的朋友。
便利 べんり benri 1 方便 この地図は便利だ。 这张地图很实用。
無理 むり muri 1 办不到 今日は無理だ。 今天不行。
幸せ しあわせ shiawase 0 幸福 今、とても幸せだ。 现在很幸福。

愛 あい ai 1 爱 愛を込めて。 饱含爱意。
夢 ゆめ yume 2 梦 夢を見た。 做了个梦。
心 こころ kokoro 2 内心 心が落ち着く。 心情平静下来。
涙 なみだ namida 1 眼泪 涙が出た。 流下了眼泪。
声 こえ koe 1 声音 君の声が聞こえる。 能听到你的声音。
笑顔 えがお egao 1 笑容 笑顔で会おう。 笑着相见吧。
勇気 ゆうき yūki 1 勇气 勇気を出して。 鼓起勇气吧。

世界 せかい sekai 1 世界 世界は広い。 世界很大。
未来 みらい mirai 1 未来 未来を描く。 描绘未来。
約束 やくそく yakusoku 0 约定 約束を守る。 遵守约定。
運命 うんめい unmei 1 命运 運命を変える。 改变命运。
希望 きぼう kibō 0 希望 希望を持つ。 怀抱希望。
奇跡 きせき kiseki 0 奇迹 奇跡が起きた。 奇迹发生了。
永遠 えいえん eien 0 永远 永遠の友達だ。 是永远的朋友。
`.trim().split("\n\n").map(section=>section.split("\n").map(line=>{
    const [word,kana,roman,pitch,meaning,example,translation]=line.split(" ");
    return {word,kana,roman,pitch:Number(pitch),meaning,example,translation,clip:word==="明日"?"あした":word};
  }));
  // Only dictionary forms are quizzed. Keep the polite forms as study aids.
  const ichidan=new Set("出る 食べる 寝る 起きる 見る 信じる 忘れる 考える 覚える 助ける 伝える 生きる".split(" "));
  const iRow={"う":"い","く":"き","ぐ":"ぎ","す":"し","つ":"ち","ぬ":"に","ぶ":"び","む":"み","る":"り"};
  for(const w of lessons.slice(11,16).flat()){
    const irregular=w.word==="来る", regularOne=ichidan.has(w.word);
    w.group=irregular?"三类 · カ变":regularOne?"二类 · 一段":"一类 · 五段";
    const ending=regularOne?"":iRow[w.kana.at(-1)];
    w.polite=irregular?"来ます":w.word.slice(0,-1)+ending+"ます";
    w.politeKana=irregular?"きます":w.kana.slice(0,-1)+ending+"ます";
  }
  const verbs=new Map();
  for(const w of lessons.flat().filter(w=>w.group)){
    const g="一二三".indexOf(w.group[0]);
    Object.assign(w,{stem:w.polite.slice(0,-2),sound:w.politeKana.slice(0,-2),g});
    verbs.set(w.word,w);
  }
  const extras={
    する:["suru",0,"何をする？","要做什么？"],
    勉強する:["benkyō suru",0,"毎日勉強する。","每天学习。"],
    寝坊する:["nebō suru",0,"休みの日はよく寝坊する。","休息日常睡过头。"],
    掃除する:["sōji suru",0,"部屋を掃除する。","打扫房间。"],
    参加する:["sanka suru",0,"祭りに参加する。","参加庆典。"],
    泳ぐ:["oyogu",2,"海で泳ぐ。","在海里游泳。"],
    待つ:["matsu",1,"駅で友達を待つ。","在车站等朋友。"],
    遊ぶ:["asobu",0,"公園で遊ぶ。","在公园玩。"],
    死ぬ:["shinu",0,"命あるものはいつか死ぬ。","生命终有尽头。"]
  };
  for(const row of [
    "する する 做 し し 2","勉強する べんきょうする 学习 勉強し べんきょうし 2",
    "寝坊する ねぼうする 睡过头 寝坊し ねぼうし 2","掃除する そうじする 打扫 掃除し そうじし 2",
    "参加する さんかする 参加 参加し さんかし 2","泳ぐ およぐ 游泳 泳ぎ およぎ 0",
    "待つ まつ 等待 待ち まち 0","遊ぶ あそぶ 玩 遊び あそび 0","死ぬ しぬ 死亡 死に しに 0"
  ]){
    const [word,kana,meaning,stem,sound,g]=row.split(" ");
    const [roman,pitch,example,translation]=extras[word];
    verbs.set(word,{word,kana,meaning,stem,sound,g:Number(g),clip:word,roman,pitch,example,translation});
  }
  const byWord=new Map(lessons.flat().map(w=>[w.word,w]));
  for(const v of verbs.values())byWord.set(v.word,v);
  // Word, kana, romaji, translation. A dot keeps the original katakana spelling.
  const lexicon = new Map(byWord);
  for(const line of `
元気 げんき genki 精神好
午後 ごご gogo 下午
道具 どうぐ dōgu 工具
右 みぎ migi 右边
座席 ざせき zaseki 座位
火事 かじ kaji 火灾
全部 ぜんぶ zenbu 全部
大好き だいすき daisuki 非常喜欢
鼻血 はなぢ hanaji 鼻血
続く つづく tsuzuku 继续
旅 たび tabi 旅行
僕 ぼく boku 我
言葉 ことば kotoba 话语
豚 ぶた buta 猪
花火 はなび hanabi 烟花
風 かぜ kaze 风
虹 にじ niji 彩虹
気付く きづく kizuku 察觉
近づく ちかづく chikazuku 靠近
縮まる ちぢまる chijimaru 缩短
一遍 いっぺん ippen 一次
散歩 さんぽ sanpo 散步
脚本 きゃくほん kyakuhon 剧本
九 きゅう kyū 九
牛肉 ぎゅうにく gyūniku 牛肉
金魚 きんぎょ kingyo 金鱼
写真 しゃしん shashin 照片
歌手 かしゅ kashu 歌手
忍者 にんじゃ ninja 忍者
彼女 かのじょ kanojo 她
宇宙 うちゅう uchū 宇宙
蝶 ちょう chō 蝴蝶
夢中 むちゅう muchū 入迷
貯金 ちょきん chokin 储蓄
百 ひゃく hyaku 一百
入学 にゅうがく nyūgaku 入学
病院 びょういん byōin 医院
発表 はっぴょう happyō 发表
妙 みょう myō 奇妙
竜 りゅう ryū 龙
料理 りょうり ryōri 料理
全力 ぜんりょく zenryoku 全力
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
太陽 たいよう taiyō 太阳
高校 こうこう kōkō 高中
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
    const kana=reading==="."?word:reading;
    if(!byWord.has(word))byWord.set(word,{word,kana,roman,meaning,clip:word});
    const entry=byWord.get(word);
    lexicon.set(word,entry.meaning===meaning && entry.kana===kana && entry.roman===roman ?
      entry : {...entry,kana,roman,meaning});
  }
  return {lessons,verbs,lexicon,byWord};
})();
if(typeof module!=="undefined")module.exports=Vocabulary;
