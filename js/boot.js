"use strict";

// Ordered classic scripts work on GitHub Pages and when index.html is opened directly.
const journeyVersion="0.22.0";
const catalog=typeof Worlds==="undefined"?require("./worlds.js"):Worlds;
const scriptsToLoad=[
  "data/vocabulary.js","worlds/world01/lessons.js",
  ...catalog.map(w=>w.path+"course.js"),
  "data/jlpt.js","js/jlpt.js","js/save.js","js/core.js","audio/index.js","js/audio.js",
  "data/n5.js","js/exam.js","js/shop.js","js/tower.js","js/review.js","js/study.js","js/main.js"
];
if(typeof module!=="undefined")module.exports=scriptsToLoad;
else {
  for(const world of Worlds){
    const theme=document.createElement("link");
    theme.rel="stylesheet";
    theme.href=world.path+"theme.css?v="+journeyVersion;
    document.head.append(theme);
  }
  for(const path of scriptsToLoad){
    const script=document.createElement("script");
    script.async=false;
    script.src=path+"?v="+journeyVersion;
    script.onerror=()=>{document.getElementById("map").textContent="加载失败，请检查文件 "+path;};
    document.head.append(script);
  }
}
