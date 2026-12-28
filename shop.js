"use strict";

// Illustrated keepsakes and transparent costume layers share the original cat's coordinates.
const Shop = (() => {
  const repeat = (n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join("");
  const flower = (x,y,r,color="#ff8aa4")=>`<g transform="translate(${x} ${y}) scale(${r/20})" fill="${color}" stroke="#ad4558" stroke-width="1.6">${repeat(5,i=>`<path transform="rotate(${72*i})" d="M0 0Q-12-11-4-20L0-16 4-20Q12-11 0 0"/>`)}<circle r="4.2" fill="#ffdd59"/></g>`;
  const suit=(color,trim)=>`<path fill="${color}" d="M32 77Q58 87 91 77L99 103Q97 114 85 113H37Q24 113 25 102Z"/>
    <path fill="${trim}" d="M40 79L61 98 82 79 72 81 61 90 50 81Z"/>
    <path fill="${trim}" d="M27 98Q63 106 97 98V106Q64 113 27 106Z"/>
    <path fill="#fffef5" d="M34 113Q33 102 44 104Q54 106 49 116Q37 120 34 113ZM74 114Q70 102 82 104Q93 106 88 115Q79 120 74 114Z"/>`;
  const bow=(x,y,s,color)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${color}">
    <path d="M0 0L-9 19-15 14-22 14-10-2M0 0L9 19 15 14 22 14 10-2"/>
    <path d="M0 0Q-27-23-24-1Q-26 16 0 3Q27 17 24-3Q25-22 0 0Z"/><rect x="-6" y="-6" width="12" height="12" rx="4"/></g>`;
  const costumes={
    sailor:suit("#3a6399","#f9fcff")+bow(61,88,.68,"#ff5144")+`
      <path fill="#fffbec" d="M34 18Q27 8 43 5Q63-5 85 7Q94 13 87 19L83 26H38Z"/>
      <path fill="#34619e" d="M34 16Q62 11 88 16L83 27Q61 23 39 27Z"/>
      <circle fill="#ffcc4d" cx="61" cy="19" r="7"/><path fill="none" stroke-width="2" d="M61 15V23M57 19Q61 25 65 19"/>`,
    sakura:suit("#ef719c","#fff0ba")+flower(36,94,7,"#fff1f1")+flower(78,94,6,"#ffe6ed")+flower(95,26,18)+flower(79,18,10,"#ffc0b8")+`
      <path stroke="#bc4454" d="M104 35V52M111 30V44"/><circle fill="#ffcd43" cx="104" cy="53" r="4"/>`,
    straw:suit("#5aaf83","#fff3bc")+`
      <path fill="#efae4b" d="M17 26Q25 4 58 2Q93 1 103 25Z"/>
      <path fill="#478a65" d="M21 18Q59 9 99 17L102 25H19Z"/>
      <path fill="#ffe390" d="M4 29Q53 11 117 25Q130 31 112 36Q57 29 11 38Q1 37 4 29Z"/>
      <path fill="none" stroke="#ce863c" stroke-width="2.4" d="M15 31L32 28M48 27L75 26M94 28L111 30"/>
      <path stroke="#965336" stroke-width="6" d="M88 79L45 105"/><rect fill="#de914b" x="16" y="87" width="32" height="25" rx="7"/><path fill="#ffcf77" d="M16 94Q32 105 48 94V90H16Z"/>`,
    festival:suit("#435694","#ffcc4f")+`
      <path fill="#fff8ee" d="M19 24Q56 14 103 24L103 34Q53 24 19 35Z"/>
      <circle fill="#f34b48" stroke="none" cx="60" cy="25" r="5"/>
      <path fill="#fff9df" d="M96 23Q107-4 117 8Q119 15 104 25Q125 20 123 30Q122 37 100 31Z"/>
      <path stroke="#88dbec" d="M37 87V96M32 91H42M84 87V96M79 91H89"/>`,
    shrine:suit("#fff9ed","#f04c43")+bow(61,95,.58,"#ed4944")+bow(62,19,1.04,"#f74440")+`
      <path stroke="#ffedce" d="M43 11L42 21M81 11L82 21"/>
      <circle fill="#ffcb38" cx="62" cy="19" r="6"/>`
  };
  const pet = id=>`<span class="pet" aria-hidden="true"><img src="cat.svg" alt="">${costumes[id]?`<svg viewBox="0 0 128 126" stroke="#553944" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">${costumes[id]}</svg>`:""}</span>`;

  const burst=(x,y,r,color)=>`<g transform="translate(${x} ${y})" stroke="${color}" stroke-width="4">${repeat(12,i=>`<path transform="rotate(${30*i})" d="M0 -7V-${r*.72}M0 -${r}v1"/>`)}<circle r="3" fill="#fff4aa"/></g>`;
  const pictures={
    leaf:`<path fill="#ff6138" d="M56 5L65 40 94 18 82 48 105 42 79 68 87 76 56 72 23 77 32 67 6 41 30 48 18 18 46 40Z"/>
      <path d="M56 65Q55 81 48 91"/><path stroke="#ffda64" d="M56 24V66M33 38L56 66 79 38M28 56L56 67 84 56"/>`,
    fan:`<path fill="#ffc65a" d="M7 39Q56-11 105 39L71 68Q56 58 41 68Z"/>
      ${repeat(7,i=>`<path stroke="#aa5b30" d="M56 85L${10+15.3*i} ${40-19*Math.sin(i*Math.PI/6)}"/>`)}
      ${flower(42,39,11)}${flower(62,32,8)}<circle fill="#ffd572" cx="56" cy="85" r="5"/>`,
    hills:`<circle cx="76" cy="27" r="20" fill="#ff784b" stroke="none"/><path fill="#de6437" d="M6 80L44 17 84 80Z"/><path fill="#ffa635" d="M38 80L76 37 106 80Z"/><path stroke="#973a28" d="M12 87H99"/>`,
    temple:`<path fill="#ed5931" d="M26 27H86V84H26Z"/><path stroke="#ffeaa4" stroke-width="6" d="M36 27V81M50 27V81M63 27V81M76 27V81"/>
      ${repeat(3,i=>`<path fill="#45425c" transform="translate(0 ${i*23})" d="M10 27Q36 26 56 6Q76 26 102 27L89 34H23Z"/>`)}<path d="M16 88H96"/>`,
    blossom:`<path fill="#66b690" d="M33 75Q41 32 93 22Q99 65 33 75Z"/><path stroke="#397967" d="M37 70L82 35"/>`+flower(43,46,33)+flower(78,68,19,"#ffc6c4"),
    torii:`<circle fill="#ffb48a" stroke="none" cx="57" cy="50" r="39"/>
     <path fill="#eb5039" d="M30 27H40L35 88H23ZM72 27H82L89 88H77Z"/>
     <path fill="#ff6547" d="M15 14Q56 22 97 14L91 28Q56 33 21 28Z"/><path fill="#394459" d="M7 8Q56 17 105 8L100 16Q56 25 12 16Z"/>
     <path fill="#f24b31" d="M13 38H99V46H13Z"/><path fill="#3a4559" d="M22 79H36V89H22ZM76 79H90V89H76ZM48 26H64V43H48Z"/>
     <path stroke="#fed06a" d="M56 31V38"/>`,
    fuji:`<circle fill="#ff775c" stroke="none" cx="77" cy="29" r="22"/>
     <path fill="#5283c3" d="M5 80Q28 57 42 24H65Q81 60 106 80Z"/>
     <path fill="#fafffe" d="M28 52L42 24H65L82 55L66 45 62 56 53 42 43 59 41 44Z"/>
     <path fill="none" stroke="#b9def8" d="M27 72L36 60M62 63L68 74M76 64L82 72"/>
     <path stroke="#37969c" d="M12 85H99M30 91H77"/>`,
    charm:`<path fill="#e84948" d="M27 38L42 22H70L85 38V85Q85 90 79 90H33Q27 90 27 85Z"/>
     <path fill="none" stroke="#ffdb88" stroke-dasharray="3 5" d="M33 41L45 28H67L79 41V84H33Z"/>
     <path fill="none" stroke="#805138" stroke-width="7" d="M56 35C18 13 67 1 56 35C97 10 48 5 56 35L43 46M56 35L69 46"/>
     <path fill="none" stroke="#ffda66" stroke-width="4" d="M56 35C18 13 67 1 56 35C97 10 48 5 56 35L43 46M56 35L69 46"/>`+flower(56,64,15,"#ffe1b8"),
    train:`<rect x="22" y="6" width="68" height="72" rx="15" fill="#168779"/><path d="M22 24H90V57H22Z" fill="#fff0ba"/><rect x="29" y="28" width="54" height="23" rx="5" fill="#9cd9eb"/><path d="M56 28V51M39 79L28 92M73 79L84 92M34 86H78M46 16H66"/><circle cx="37" cy="66" r="5" fill="#ffe87b"/><circle cx="75" cy="66" r="5" fill="#ffe87b"/>`,
    waves:`<circle cx="56" cy="48" r="42" fill="#a0e4ff"/><circle cx="66" cy="29" r="13" stroke="none" fill="#ffaf5e"/><path d="M13 68Q28 74 36 46Q44 15 80 47Q51 40 57 65Q61 80 97 60Q70 114 13 68Z" fill="#3982c5"/><path d="M25 64Q40 64 44 43Q52 27 78 46" fill="none" stroke="#fff" stroke-width="6"/>`,
    ticket:`<g transform="rotate(-17 56 48)"><path d="M8 18H104V37Q89 48 104 59V78H8V59Q22 48 8 37Z" fill="#ffbd59"/><path d="M77 18V78" stroke-dasharray="5 4"/><path d="M27 37H60L51 28M60 37L51 46M27 58H60" fill="none" stroke-width="5"/></g>`,
    camera:`<path d="M9 25H32L39 12H74L80 25H103V83H9Z" fill="#405b7c"/><rect x="10" y="36" width="92" height="36" fill="#f4c991"/><circle cx="56" cy="53" r="25" fill="#fff3df"/><circle cx="56" cy="53" r="17" fill="#377d9d"/><circle cx="51" cy="47" r="6" fill="white" stroke="none"/>`,
    snow:`<g stroke="#2380b8" stroke-width="5">${Array.from({length:6},(_,j)=>`<path transform="rotate(${60*j} 56 48)" d="M56 48V7M45 16L56 27 67 16"/>`).join("")}</g><circle cx="56" cy="48" r="10" fill="#fff"/>`,
    starry:`<path d="M56 5L69 33 101 37 78 59 83 89 56 74 29 89 34 59 11 37 43 33Z" fill="#ffbd38"/><path d="M34 42L48 40 55 26" stroke="#fff9cd" stroke-width="6"/>`,
    moon:`<circle cx="56" cy="48" r="42" fill="#364679"/><path d="M62 14A34 34 0 1 0 88 58Q41 61 62 14" fill="#ffde7e"/><path d="M74 17L79 28 89 33 79 37 75 47 70 37 60 33 70 28Z" fill="#fff6b4"/>`,
    clock:`<circle cx="56" cy="48" r="42" fill="#c25646"/><circle cx="56" cy="48" r="34" fill="#fff3cf"/><path d="M56 19V24M56 72V77M27 48H32M80 48H85M40 37L56 48 69 30" stroke-width="5"/><circle cx="56" cy="48" r="4" fill="#fb7655"/>`,
    fish:`<path stroke="#77c5ca" fill="#d4f4f5" d="M8 55Q8 16 54 16T104 55T54 90T8 55Z"/>
     <path fill="#ff9462" d="M66 50Q106 12 97 46L90 53Q105 82 86 76L65 61Z"/>
     <path fill="#ff5b41" d="M21 53Q24 32 48 34L63 22Q71 28 65 38Q81 54 61 67T27 65Z"/>
     <path fill="#fff8d9" stroke="none" d="M30 65Q43 51 65 60Q47 78 30 65Z"/>
     <circle fill="#2e333c" cx="36" cy="50" r="4"/><path fill="#ffac5b" d="M52 51Q70 43 66 57L55 62Z"/>
     <g fill="#fff" stroke="#66b5c7"><circle cx="18" cy="37" r="4"/><circle cx="29" cy="22" r="6"/></g>`,
    drum:`<path fill="#ed563b" d="M23 35V69C23 94 89 94 89 69V35Z"/>
     <path fill="#ffe5a8" d="M23 35C23 12 89 12 89 35S23 58 23 35Z"/>
     <path fill="none" stroke-dasharray="1 7" stroke-width="4" d="M27 52Q56 69 85 52M27 68Q56 86 85 68"/>
     <path stroke="#623c2a" stroke-width="9" d="M12 10L44 36M101 11L68 34"/><path stroke="#ffcc70" stroke-width="5" d="M12 10L44 36M101 11L68 34"/>`,
    robe:`<path fill="#556bbb" d="M36 12L8 28 14 61 32 55 26 87H86L80 55 98 61 104 28 76 12Z"/>
     <path fill="#fff3de" d="M36 12L56 43 76 12Z"/><path fill="#ffc6d6" d="M42 12L56 32 70 12H77L55 47 35 12Z"/>
     <path fill="#ffbc49" d="M30 41H82V57H30Z"/><path stroke="#d85146" d="M32 49H80"/>`+flower(24,34,9)+flower(72,75,10)+flower(46,65,7,"#fff2eb"),
    fireworks:`<rect x="10" y="5" width="92" height="86" rx="27" fill="#32386c" stroke="#34315a"/>
     <path stroke="#ffeea7" fill="none" stroke-width="2" d="M47 82Q47 60 38 48M73 83L76 67"/>`+burst(40,36,23,"#ff9476")+burst(76,55,19,"#ffe173")+burst(77,22,10,"#70eeea")
  };
  const picture = item=>item.word ? `<svg class="souvenirArt" viewBox="0 0 112 96" fill="none" stroke="#5d4050" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pictures[item.id]}</svg>`:pet(item.id);
  let tab=0, region=0, selectedId=null;
  const labels=["小猫装扮","纪念品","旅行手帐"];
  const regions=["春日富士","夏日祭","秋日京都","冬日雪町","晴空海岸"];
  const owned=item=>Kana.owns(save,item.id);
  const available=item=>Kana.unlocked(save,item.world??0);
  const price=n=>`<span class="shopPrice">${icon("coin")}${n.toLocaleString()}</span>`;
  const header=()=>`<div class="shopHead"><h2 id="heading">旅行商店</h2>${price(save.coins)}</div>`;
  function open(){
    refresh();
    region=world;
    browse(0);
  }
  function card(item) {
    const worn = item.id===save.outfit;
    const state = worn ? icon("yes")+"穿戴中" : owned(item)? (item.word?"已收录":"已拥有") :
      !available(item)?icon("lock"):price(item.price);
    return button("viewItem",`<span class="displayArt" style="--tint:${item.tint??["#fce9db","#e7e8fb","#ffebc2","#d5ebff","#d7f4e7"][item.world]}">${picture(item)}</span>
      <strong>${item.name}</strong><small>${state}</small>`,"stock"+(worn?" worn":"")+(owned(item)?" collected":""),
      `data-item="${item.id}" ${available(item)?"":"disabled"}`);
  }
  function shelf(w){
    const group=Kana.souvenirs.filter(i=>i.world===w), open=Kana.unlocked(save,w);
    const caption=open ? `${group.filter(owned).length} / ${group.length}` :
      `${icon("lock")} ${names[w-1]} ${Kana.starsIn(save,w-1)} / ${Kana.unlockStars} 星`;
    return `<div class="shelf"><strong>${regions[w]}</strong><small>${caption}</small></div>
      <div class="stockList gifts">${group.map(card).join("")}</div>`;
  }
  function journal(){
    const group=Kana.souvenirs.filter(i=>i.world===region), open=Kana.unlocked(save,region);
    const count=group.filter(owned).length;
    return `<div class="journal w${region}">
      <div class="journalHead">${button("albumPage",icon("left"),"",'aria-label="上一页" data-id="-1" '+(region===0?"disabled":""))}
        <div><strong>${regions[region]}</strong><small>${open?`已收录 ${count} / 4`:`${names[region-1]} ${Kana.unlockStars} 星解锁`}</small></div>
        ${button("albumPage",icon("right"),"",'aria-label="下一页" data-id="1" '+(region===regions.length-1?"disabled":""))}</div>
      <div class="stamps">${group.map(item=>button("viewItem",
        `${picture(item)}<strong lang="ja">${owned(item)?item.word:item.name}</strong>
         <small>${owned(item)?item.kana:open?"去收集":icon("lock")}</small>`,
        "stamp"+(owned(item)?" stamped":""),`data-item="${item.id}" ${open?"":"disabled"}`)).join("")}</div></div>`;
  }
  function browse(n){
    tab=n;
    selectedId=null;
    const content=tab===0?`<div class="stockList">${Kana.outfits.map(card).join("")}</div>`:
      tab===1?regions.map((_,w)=>shelf(w)).join(""):journal();
    show("store",header()+`<div class="tabs">${labels.map((name,j)=>button("storeTab",name,tab===j?"on":"",`data-id="${j}" aria-pressed="${tab===j}"`)).join("")}</div>`+content);
  }
  function view(id) {
    const item=Kana.goods.find(g=>g.id===id);
    if(!item || !available(item)) return browse(tab);
    selectedId=id;
    const have=owned(item), worn=save.outfit===id, gift=!!item.word;
    const missing=item.price-save.coins;
    let action;
    if(!have) action=missing>0?button("purchase","还差 "+missing+" Coin","primary","disabled"):
      button("purchase",gift?"确认购买":"购买并穿戴","primary");
    else if(!gift) action=button("wear",worn?"穿戴中":"穿戴","primary",worn?"disabled":"");
    else action=tab===2?"":button("album","查看手帐","primary");
    const scene=gift?item.world:world;
    const caption=gift?regions[scene]+" · 纪念品":"小猫装扮";
    const details=gift && have?`<div class="entry">
        <div><strong lang="ja">${item.word}</strong>${button("listen",icon("speaker"),"listen",`data-clip="${item.word}" aria-label="播放${item.word}的发音"`)}</div>
        <b lang="ja">${item.kana}</b> · ${item.roman} · ${item.name}
        <p><span lang="ja">${item.example}</span><br>${item.translation}</p></div>`:
      `<h3>${item.name}</h3>${have?"":`<div class="cost">${price(item.price)}${missing>0?"":`<small>购买后剩余 ${(save.coins-item.price).toLocaleString()} Coin</small>`}</div>`}
      ${gift?`<p>收录到旅行手帐，含读音和例句</p>`:""}`;
    show("storeDetail",header()+`<div class="previewArt w${scene}">${picture(item)}</div>
      <div class="kicker">${caption}</div>${details}
      <div class="actions">${button("backStore",action?"返回":"返回手帐","secondary")}${action}</div>`);
  }
  function commit(purchase){
    const id=selectedId;
    if(panelKind!=="storeDetail" || !id) return;
    refresh();
    if(panelKind!=="storeDetail")return;
    const item=Kana.goods.find(g=>g.id===id);
    if(!item || !(purchase?Kana.buy(save,id):Kana.equip(save,id))) return view(id);
    persist();
    if(item.word) view(id);
    else browse(0);
    if(memoryOnly)toast("无法自动保存，请导出存档");
  }
  const actions={
    shop:open,storeTab:browse,viewItem:(_,el)=>view(el.dataset.item),backStore:()=>browse(tab),
    purchase:()=>commit(true),wear:()=>commit(false),albumPage:delta=>{region+=delta;browse(2)},
    album:()=>{region=Kana.goods.find(g=>g.id===selectedId).world;browse(2)}
  };
  function redraw(){
    if(panelKind==="store")browse(tab);
    else if(panelKind==="storeDetail")view(selectedId);
  }
  return {pet,actions,redraw};
})();

