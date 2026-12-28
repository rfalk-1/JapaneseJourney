"use strict";

const Kyoto = (() => {
  const pages=["数字与时间","日常生活","高频动词","描述与表达"];
  const titles=["数字 · 一到七","大数与一半","一天的时间","日历与日期","星期","称呼与伙伴","家人","校园","身边物品","饮食","出行","中场挑战",
    "移动","生活动作","交流","思考与记忆","情感与行动","大小与形状","环境与时间","感受与性格","状态与喜好","歌里的心情","故事里的词","红叶之约"];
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
昨日 きのう kinō 2 昨天 昨日、雨が降った。 昨天下雨了。
明日 あした ashita 3 明天 また明日。 明天见。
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
卵 たまご tamago 2 鸡蛋 卵を割る。 打鸡蛋。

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
明るい あかるい akarui 3 明亮的 部屋が明るい。 房间很明亮。
暗い くらい kurai 0 昏暗的 外はもう暗い。 外面已经黑了。
早い はやい hayai 2 早的 まだ早いよ。 还早呢。

強い つよい tsuyoi 2 强的 風が強い。 风很大。
弱い よわい yowai 2 弱的 光が弱い。 光线很弱。
優しい やさしい yasashii 0 温柔的 先生は優しい。 老师很温柔。
眠い ねむい nemui 0 困倦的 もう眠い。 已经困了。
楽しい たのしい tanoshii 3 开心的 旅行は楽しい。 旅行很开心。
悲しい かなしい kanashii 3 悲伤的 悲しい歌だ。 是首悲伤的歌。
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
心 こころ kokoro 3 内心 心が落ち着く。 心情平静下来。
涙 なみだ namida 1 眼泪 涙が出た。 流下了眼泪。
声 こえ koe 1 声音 君の声が聞こえる。 能听到你的声音。
笑顔 えがお egao 1 笑容 笑顔で会おう。 笑着相见吧。
勇気 ゆうき yūki 1 勇气 勇気を出して。 鼓起勇气吧。

世界 せかい sekai 1 世界 世界は広い。 世界很大。
未来 みらい mirai 1 未来 未来を描く。 描绘未来。
約束 やくそく yakusoku 0 约定 約束を守る。 遵守约定。
運命 うんめい unmei 1 命运 運命を変える。 改变命运。
希望 きぼう kibō 0 希望 希望を持つ。 怀抱希望。
奇跡 きせき kiseki 1 奇迹 奇跡が起きた。 奇迹发生了。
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
  return {stages,pages,all,questions,challenge,drawings,illustration,accent,ask};
})();
if(typeof module!=="undefined")module.exports=Kyoto;
