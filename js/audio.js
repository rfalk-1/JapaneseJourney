"use strict";

// Concurrent requests for a pack share a single download. Failed loads can be retried.
const Voice=(()=>{
  const inFlight=new Map();
  // Keep recent graded packs in memory. Chapter audio stays available independently.
  const loaded=new Map();
  function register(file,clips){
    Object.assign(SpeechClips,clips);
    loaded.set(file,Object.keys(clips));
    const capacity=file.includes("/s")?3:24;
    const family=[...loaded.keys()].filter(f=>f.includes("/s")===file.includes("/s"));
    if(family.length>capacity){
      const oldest=family[0];
      for(const key of loaded.get(oldest))delete SpeechClips[key];
      loaded.delete(oldest);
    }
  }
  function load(file){
    if(!file)return Promise.reject(Error("未找到录音"));
    if(!inFlight.has(file)){
      const script=document.createElement("script");
      const task=new Promise((resolve,reject)=>{
        script.src="audio/"+file+".js?v="+journeyVersion;
        script.onload=resolve;
        script.onerror=()=>reject(Error("录音加载失败"));
        document.head.append(script);
      }).finally(()=>{script.remove();inFlight.delete(file)});
      inFlight.set(file,task);
    }
    return inFlight.get(file);
  }
  function ensure(keys){
    const missing=keys.filter(k=>k&&!SpeechClips[k]);
    for(const key of keys){
      const file=key && JLPT.pack(key);
      if(file && loaded.has(file)){
        const data=loaded.get(file);
        loaded.delete(file);
        loaded.set(file,data);
      }
    }
    if(!missing.length)return null;
    return Promise.all([...new Set(missing.map(k=>AudioIndex[k]||JLPT.pack(k)))].map(load)).then(()=>{
      if(missing.some(k=>!SpeechClips[k]))throw Error("录音包不完整");
    });
  }
  // The close button is replaced whenever the dialog changes. Ignore stale completions.
  function prepare(keys,proceed){
    if(panel.hasAttribute("aria-busy"))return;
    const task=ensure(keys);
    if(!task)return proceed();
    const anchor=panel.querySelector(".closeBtn");
    if(!anchor){task.catch(()=>{});return}
    const action=panel.querySelector("[data-act=play],[data-act=climb],[data-act=reviewStart],[data-act=examStart]");
    const previous=action?.innerHTML;
    panel.setAttribute("aria-busy","true");
    if(action){action.disabled=true;action.textContent="正在加载录音…"}
    task.then(()=>{
      if(!anchor.isConnected)return;
      panel.removeAttribute("aria-busy");
      proceed();
    },()=>{
      if(!anchor.isConnected)return;
      panel.removeAttribute("aria-busy");
      if(action){action.disabled=false;action.innerHTML=previous}
      toast("录音加载失败，请重试");
    });
  }
  function warm(container){
    const keys=[...container.querySelectorAll("[data-clip]:not([data-lazy])")].map(el=>el.dataset.clip);
    ensure(keys)?.catch(()=>{});
  }
  return {ensure,prepare,warm,load,register};
})();

let playing=null,voiceRequest=0;
function stopVoice(){
  voiceRequest++;
  if(playing)playing.pause();
  playing=null;
  panel.querySelector(".playing")?.classList.remove("playing");
}
async function listen(el,onFinish){
  stopVoice();
  const request=voiceRequest;
  const key=el.dataset.clip;
  el.classList.add("playing");
  try{
    const task=Voice.ensure([key]);
    if(task)await task;
    if(request!==voiceRequest||!el.isConnected)return;
    const audio=new Audio("data:audio/mpeg;base64,"+SpeechClips[key]);
    playing=audio;
    audio.onended=()=>{
      if(playing!==audio)return;
      stopVoice();
      onFinish?.(true);
    };
    audio.onerror=()=>{
      if(playing!==audio)return;
      stopVoice();
      onFinish?.(false);
      toast("录音无法播放，请检查文件或浏览器的声音权限");
    };
    await audio.play();
  }catch{
    if(request!==voiceRequest)return;
    stopVoice();
    onFinish?.(false);
    toast("录音无法播放，请检查文件或浏览器的声音权限");
  }
}
