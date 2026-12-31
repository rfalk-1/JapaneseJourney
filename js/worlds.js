"use strict";

// Append new worlds in order. IDs are permanent save slots, starting at 1.
const Worlds=[
  {id:1,name:"五十音",region:"春日富士",stamp:"かな",theme:"spring",tint:"#fce9db",stars:0,
    course:()=>Spring,book:"五十音图",openBook:p=>book(p<2?0:1),
    tower:"basic",errorTitle:"混排辨误",errorKind:"读音"},
  {id:2,name:"进阶假名",region:"夏日祭",stamp:"夏祭",theme:"summer",tint:"#e7e8fb",stars:36,
    course:()=>Festival,book:"进阶音图",openBook:p=>advancedBook(Math.min(p,2)),
    tower:"advanced",errorTitle:"词汇辨误",errorKind:"读音",
    sounds(){return this.course().stages.at(-1).pool.map(w=>w.word)}},
  {id:3,name:"基础词汇",region:"秋日京都",stamp:"紅葉",theme:"autumn",tint:"#ffebc2",stars:36,
    course:()=>Kyoto,book:"词汇手册",openBook:p=>dictionary(p),
    tower:"vocab",errorTitle:"词义辨误",errorKind:"词义",sounds(){return this.course().all.map(w=>w.clip)}},
  {id:4,name:"基础句型",region:"冬日雪町",stamp:"雪町",theme:"winter",tint:"#d5ebff",stars:36,
    course:()=>Winter,book:"句型手册",openBook:p=>grammarBook(p),
    errorTitle:"短语辨误",errorKind:"词义"},
  {id:5,name:"动词入门",region:"晴空海岸",stamp:"海岸",theme:"coast",tint:"#d7f4e7",stars:36,
    course:()=>Coast,book:"动词手册",openBook:p=>grammarBook(p),
    errorTitle:"变形辨误",errorKind:"ます系列变形",pairClass:"verbPairs"},
  {id:6,name:"日常行动",region:"暮色东京",stamp:"東京",theme:"tokyo",tint:"#fde0cc",stars:36,
    course:()=>Tokyo,book:"助词手册",openBook:p=>grammarBook(p),
    errorTitle:"短语辨误",errorKind:"短语释义",pairClass:"verbPairs"},
  {id:7,name:"描述与比较",region:"富良野花田",stamp:"花畑",theme:"furano",tint:"#e9ddff",stars:36,
    course:()=>Furano,book:"句型手册",openBook:p=>grammarBook(p),
    errorTitle:"表达辨误",errorKind:"短语释义",pairClass:"verbPairs"},
  {id:8,name:"数量与て形",region:"横滨港",stamp:"横浜",theme:"yokohama",tint:"#d0f4f2",stars:36,
    course:()=>Yokohama,book:"句型手册",openBook:p=>grammarBook(p),
    errorTitle:"港口辨误",errorKind:"释义或て形",pairClass:"verbPairs"},
  {id:9,name:"动作与状态",region:"奈良公园",stamp:"奈良",theme:"nara",tint:"#e0f3cd",stars:36,
    course:()=>Nara,book:"句型手册",openBook:p=>grammarBook(p),
    errorTitle:"鹿苑辨误",errorKind:"表达与释义",pairClass:"verbPairs"},
  {id:10,name:"愿望与变化",region:"佐贺热气球节",stamp:"佐賀",theme:"saga",tint:"#ffebcd",stars:36,
    course:()=>Saga,book:"句型手册",openBook:p=>grammarBook(p),
    errorTitle:"晴空辨误",errorKind:"表达与释义",pairClass:"verbPairs"},
  {id:11,name:"ない形与基本形",region:"小樽运河",stamp:"小樽",theme:"otaru",tint:"#dce9ff",stars:36,
    course:()=>Otaru,book:"句型手册",openBook:p=>grammarBook(p),
    errorTitle:"雪灯辨误",errorKind:"变形与释义",pairClass:"verbPairs"},
  {id:12,name:"た形与简体",region:"冲绳海岸",stamp:"沖縄",theme:"okinawa",tint:"#c9f5ed",stars:36,
    course:()=>Okinawa,book:"句型手册",openBook:p=>grammarBook(p),
    errorTitle:"海岛辨误",errorKind:"时态与释义",pairClass:"verbPairs"},
  {id:13,name:"列举与转述",region:"宫岛夕照",stamp:"宮島",theme:"miyajima",tint:"#ffdec6",stars:36,
    course:()=>Miyajima,book:"句型手册",openBook:p=>grammarBook(p),
    errorTitle:"暮色辨误",errorKind:"表达与释义",pairClass:"verbPairs"},
  {id:14,name:"修饰与推测",region:"镰仓海岸",stamp:"鎌倉",theme:"kamakura",tint:"#cce8f9",stars:36,
    course:()=>Kamakura,book:"句型手册",openBook:p=>grammarBook(p),
    errorTitle:"沿线辨误",errorKind:"短语与释义",pairClass:"verbPairs"},
  {id:15,name:"时间与授受",region:"金泽兼六园",stamp:"金沢",theme:"kanazawa",tint:"#ffe1a9",stars:36,
    course:()=>Kanazawa,book:"句型手册",openBook:p=>grammarBook(p),
    errorTitle:"庭园辨误",errorKind:"表达与释义",pairClass:"verbPairs"}
];
Worlds.forEach((entry,index)=>{
  if(entry.id!==index+1)throw Error("章节编号不连续");
  entry.path="worlds/world"+String(entry.id).padStart(2,"0")+"/";
  if(typeof module!=="undefined")entry.course=()=>require("../"+entry.path+"course.js");
});

if(typeof module!=="undefined")module.exports=Worlds;
