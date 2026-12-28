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
  const pet = id=>`<span class="pet" aria-hidden="true"><img src="assets/cat.svg" alt="">${costumes[id]?`<svg viewBox="0 0 128 126" stroke="#553944" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">${costumes[id]}</svg>`:""}</span>`;

  const burst=(x,y,r,color)=>`<g transform="translate(${x} ${y})" stroke="${color}" stroke-width="4">${repeat(12,i=>`<path transform="rotate(${30*i})" d="M0 -7V-${r*.72}M0 -${r}v1"/>`)}<circle r="3" fill="#fff4aa"/></g>`;
  const pictures=Object.assign({},...Worlds.map(w=>w.course().pictures?.({repeat,flower,burst})));
  const picture = item=>item.word ? `<svg class="souvenirArt" viewBox="0 0 112 96" fill="none" stroke="#5d4050" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pictures[item.id]}</svg>`:pet(item.id);
  let tab=0, region=0, selectedId=null;
  const labels=["小猫装扮","纪念品","旅行手帐"];
  const regions=Worlds.map(w=>w.region);
  const owned=item=>Kana.owns(save,item.id);
  const available=item=>Kana.available(save,item);
  const locked=item=>icon("lock")+item.stars+" 星";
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
      !available(item)?locked(item):price(item.price);
    return button("viewItem",`<span class="displayArt" style="--tint:${item.tint??Worlds[item.world].tint}">${picture(item)}</span>
      <strong>${item.name}</strong><small>${state}</small>`,"stock"+(worn?" worn":"")+(owned(item)?" collected":""),
      `data-item="${item.id}" ${available(item)?"":"disabled"}`);
  }
  function shelf(w){
    const group=Kana.souvenirs.filter(i=>i.world===w), open=Kana.unlocked(save,w);
    const caption=open ? `本章 ${Kana.starsIn(save,w)} 星 · 已收录 ${group.filter(owned).length} / ${group.length}` :
      `${icon("lock")} ${names[w-1]} ${Kana.starsIn(save,w-1)} / ${Worlds[w].stars} 星`;
    return `<div class="shelf"><strong>${String(w+1).padStart(2,"0")} · ${regions[w]}</strong><small>${caption}</small></div>
      <div class="stockList gifts">${group.map(card).join("")}</div>`;
  }
  function journal(){
    const group=Kana.souvenirs.filter(i=>i.world===region), open=Kana.unlocked(save,region);
    const count=group.filter(owned).length;
    return `<div class="journal w${region}">
      <div class="journalHead">${button("albumPage",icon("left"),"",'aria-label="上一页" data-id="-1" '+(region===0?"disabled":""))}
        <div><strong>${regions[region]}</strong><small>${open?`已收录 ${count} / ${group.length}`:`${names[region-1]} ${Worlds[region].stars} 星解锁`}</small></div>
        ${button("albumPage",icon("right"),"",'aria-label="下一页" data-id="1" '+(region===regions.length-1?"disabled":""))}</div>
      <div class="stamps">${group.map(item=>button("viewItem",
        `${picture(item)}<strong lang="ja">${owned(item)?item.word:item.name}</strong>
         <small>${owned(item)?item.kana:available(item)?"去收集":locked(item)}</small>`,
        "stamp"+(owned(item)?" stamped":""),`data-item="${item.id}" ${available(item)?"":"disabled"}`)).join("")}</div></div>`;
  }
  function browse(n){
    tab=n;
    selectedId=null;
    const size=2,start=region-region%size;
    const content=tab===0?`<div class="stockList">${Kana.outfits.map(card).join("")}</div>`:
      tab===1?chapterNav(start,size,"shelfPage")+regions.slice(start,start+size).map((_,i)=>shelf(start+i)).join(""):journal();
    show("store",header()+`<div class="tabs">${labels.map((name,j)=>button("storeTab",name,tab===j?"on":"",`data-id="${j}" aria-pressed="${tab===j}"`)).join("")}</div>`+content);
  }
  function view(id) {
    const item=Kana.goods.find(g=>g.id===id);
    if(!item || !available(item)) return browse(tab);
    selectedId=id;
    const have=owned(item), worn=save.outfit===id, gift=!!item.word;
    if(gift)region=item.world;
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
    shelfPage:start=>{region=start;browse(1)},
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
