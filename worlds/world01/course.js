"use strict";

const Spring=(()=>{
  const rows = [
    ["あいうえお", "アイウエオ", "a i u e o"],
    ["かきくけこ", "カキクケコ", "ka ki ku ke ko"],
    ["さしすせそ", "サシスセソ", "sa shi su se so"],
    ["たちつてと", "タチツテト", "ta chi tsu te to"],
    ["なにぬねの", "ナニヌネノ", "na ni nu ne no"],
    ["はひふへほ", "ハヒフヘホ", "ha hi fu he ho"],
    ["まみむめも", "マミムメモ", "ma mi mu me mo"],
    ["やゆよ", "ヤユヨ", "ya yu yo"],
    ["らりるれろ", "ラリルレロ", "ra ri ru re ro"],
    ["わをん", "ワヲン", "wa wo n"]
  ].map(([h,k,r]) => r.split(" ").map((romaji,i) => [h[i], k[i], romaji]));
  const scripts = ["平假名", "片假名"];
  const stages = scripts.flatMap((script, k) =>
    [0,1,2,3,4,null,5,6,7,8,9,null].map((row,i) => {
      const review = row === null;
      const pool = rows.slice(0,review ? (i < 6 ? 5 : 10) : row+1).flat();
      const cards = review ? pool : rows[row];
      if (i === 11) {
        return {script:k ? "平片混合" : script, k, title:k ? "终场挑战" : "中场挑战",
          boss:true, review, pool, cards, count:23, limit:k ? 80 : 60, previousLimit:55, oldLimit:60};
      }
      const title = review ? "中途复习" :
        cards[0][k] + " 行" + (row === 9 ? " + " + cards[2][k] : "");
      const count = review ? 15 : cards.length * 2;
      return {script, k, title, row, review, pool, cards, count,
        limit:review ? 37 : Math.round(count * 3.2),
        previousLimit:review ? 40 : count * 3.5, oldLimit:review ? 45 : count * 4};
    })
  );
  function shuffle(list) {
    const out = [...list];
    for (let i=out.length-1; i>0; i--) {
      const j = Math.floor(Math.random()*(i+1));
      [out[j],out[i]] = [out[i],out[j]];
    }
    return out;
  }
  const similar = [
    ["あお","いり","うつ","えん","きさ","こに","けはほ","ぬめ","ねれわ","るろ","たな","ちさ","しも","まほ","らち","くへ"],
    ["アマ","イナ","ウワフ","エユ","オホ","カクケ","キサ","コユ","シツンソ","スヌ","セヒ","タク","チテ","トレ","ニミ","ハヘ","メノ","リル","ロコ","ヲラ"]
  ];
  function alternatives(card,k) {
    const group = similar[k].find(g => g.includes(card[k])) || "";
    const row = rows.find(r => r.includes(card));
    const others = shuffle(rows.flat().filter(c => c !== card));
    const score = c => group.includes(c[k]) ? 3 :
      c[2].at(-1) === card[2].at(-1) ? 2 : row.includes(c) ? 1 : 0;
    return others.sort((a,b)=>score(b)-score(a));
  }
  function challenge(stage) {
    // Split 46 sounds into two sets. Rotating each set gives the other script
    // full coverage without repeating a sound within a single question.
    const deck = shuffle(stage.pool), n = stage.count;
    const offset = () => 1 + Math.floor(Math.random()*(n-1));
    const a = offset(), b = offset();
    return Array.from({length:n},(_,i) => {
      const parts = [[deck[i],0],[deck[n+i],0]];
      if (stage.k) parts.push([deck[(i+a)%n],1],[deck[n+(i+b)%n],1]);
      const cells = shuffle(parts);
      const cards = cells.map(([c])=>c);
      const glyphs = list => list.map((c,j)=>c[cells[j][1]]).join("");
      const sounds = list => list.map(c=>c[2]).join(" ");
      const reverse = i%2 === 1;
      const render = reverse ? glyphs : sounds;
      const distractors = cells.map(([c,k])=>alternatives(c,k).filter(o=>!cards.includes(o)));
      const order = shuffle(cards.map((_,j)=>j));
      const swapped = cards.slice();
      const [x,y] = order;
      [swapped[x],swapped[y]] = [swapped[y],swapped[x]];
      const wrong = Array.from({length:4},(_,j)=>{
        const copy = cards.slice(), pos = order[j%order.length];
        copy[pos] = distractors[pos].shift();
        return render(copy);
      });
      const correct = render(cards);
      const options = shuffle([correct,render(swapped),...wrong]);
      return {prompt:reverse ? sounds(cards) : glyphs(cards), options, answer:options.indexOf(correct),
        target:reverse ? "假名" : "罗马音", correction:glyphs(cards)+" · "+sounds(cards), reverse};
    });
  }
  function questions(stage) {
    if (stage.boss) return challenge(stage);
    const {k, cards, pool, review} = stage;
    // Regular stages cover both directions for every kana. Reviews sample every row.
    const sample = review ? rows.slice(0,5).flatMap(row => shuffle(row).slice(0,3)) : cards;
    const pairs = review ? shuffle(sample).map((c,i) => [c,i%2]) :
      shuffle(cards.flatMap(c => [[c,0],[c,1]]));
    return pairs.map(([c,dir]) => {
      const from = dir ? 2 : k, to = dir ? k : 2;
      let others = shuffle(cards.filter(o => o !== c));
      if (others.length < 3) others.push(...shuffle(pool.filter(o => !cards.includes(o))));
      const choices = shuffle([c,...others.slice(0,3)]);
      return {card:c, prompt:c[from], options:choices.map(o => o[to]), answer:choices.indexOf(c),
        target:dir ? stage.script : "罗马音"};
    });
  }
  const pages = ["平假名 · 上篇","平假名 · 下篇","片假名 · 上篇","片假名 · 下篇"];
  return {pages,rows,scripts,stages,questions,shuffle,alternatives};
})();

Spring.emblem=`<svg class="towerIcon daruma" viewBox="0 0 100 100" stroke="#672a32" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M9 63Q11 8 49 7Q90 7 92 65Q93 94 50 94Q6 94 9 63Z" fill="#ef4733"/>
      <path d="M12 57Q19 87 51 86Q81 87 89 56Q95 92 50 92Q6 92 12 57" fill="#ba2b2a" stroke="none"/>
      <path d="M20 41Q23 18 47 19Q76 16 81 41Q85 60 50 60Q16 60 20 41" fill="#fff0cb"/>
      <path d="M23 26Q36 28 44 34Q34 22 23 26M77 26Q65 28 56 34Q65 22 77 26" fill="#512938"/>
      <g fill="white"><circle cx="35" cy="40" r="8"/><circle cx="65" cy="40" r="8"/></g>
      <g fill="#512938" stroke="none"><circle cx="36" cy="40" r="4"/><circle cx="64" cy="40" r="4"/></g>
      <path d="M49 47Q42 53 34 51M51 47Q58 53 66 51M46 55H54"/>
      <path d="M24 63L29 74M76 63L71 74M17 66L20 72M83 66L80 72" stroke="#ffda76" stroke-width="4"/>
      <circle cx="50" cy="75" r="12" fill="#ffd55a"/><path d="M50 67L52 72 58 73 54 77 55 82 50 79 45 82 46 77 42 73 48 72Z" stroke="none" fill="#ba4027"/>
      <path d="M25 21Q32 14 40 13" stroke="#ff9980" stroke-width="4"/></svg>`;
Spring.themes=["平假名","片假名","平片混排","双字拼读","双字混排","三字拼读","三字混排","四字拼读","四字混排","五字混排"];
Spring.souvenirs=[
  ["blossom", "樱花", 200, "桜", "さくら", "sakura", "桜が咲いた。", "樱花开了。"],
  ["torii", "鸟居", 250, "鳥居", "とりい", "torii", "赤い鳥居をくぐる。", "穿过红色的鸟居。"],
  ["charm", "御守", 250, "お守り", "おまもり", "omamori", "お守りを買った。", "买了一个御守。"],
  ["fuji", "富士山", 300, "富士山", "ふじさん", "Fujisan", "富士山が見える。", "能看见富士山。"]
];

Spring.pictures=({repeat,flower,burst})=>({
    blossom:`<path fill="#66b690" d="M33 75Q41 32 93 22Q99 65 33 75Z"/><path stroke="#397967" d="M37 70L82 35"/>`+flower(43,46,33)+flower(78,68,19,"#ffc6c4"),
    torii:`<circle fill="#ffb48a" stroke="none" cx="57" cy="50" r="39"/>
     <path fill="#eb5039" d="M30 27H40L35 88H23ZM72 27H82L89 88H77Z"/>
     <path fill="#ff6547" d="M15 14Q56 22 97 14L91 28Q56 33 21 28Z"/><path fill="#394459" d="M7 8Q56 17 105 8L100 16Q56 25 12 16Z"/>
     <path fill="#f24b31" d="M13 38H99V46H13Z"/><path fill="#3a4559" d="M22 79H36V89H22ZM76 79H90V89H76ZM48 26H64V43H48Z"/>
     <path stroke="#fed06a" d="M56 31V38"/>`,
    charm:`<path fill="#e84948" d="M27 38L42 22H70L85 38V85Q85 90 79 90H33Q27 90 27 85Z"/>
     <path fill="none" stroke="#ffdb88" stroke-dasharray="3 5" d="M33 41L45 28H67L79 41V84H33Z"/>
     <path fill="none" stroke="#805138" stroke-width="7" d="M56 35C18 13 67 1 56 35C97 10 48 5 56 35L43 46M56 35L69 46"/>
     <path fill="none" stroke="#ffda66" stroke-width="4" d="M56 35C18 13 67 1 56 35C97 10 48 5 56 35L43 46M56 35L69 46"/>`+flower(56,64,15,"#ffe1b8"),
    fuji:`<circle fill="#ff775c" stroke="none" cx="77" cy="29" r="22"/>
     <path fill="#5283c3" d="M5 80Q28 57 42 24H65Q81 60 106 80Z"/>
     <path fill="#fafffe" d="M28 52L42 24H65L82 55L66 45 62 56 53 42 43 59 41 44Z"/>
     <path fill="none" stroke="#b9def8" d="M27 72L36 60M62 63L68 74M76 64L82 72"/>
     <path stroke="#37969c" d="M12 85H99M30 91H77"/>`
});

if(typeof module!=="undefined")module.exports=Spring;
