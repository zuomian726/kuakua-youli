'use strict'
const {createGame}=require('./stage')
const canvas=wx.createCanvas()
let running=true, last=0, timer=0
let activeAudio=null
const players={}
function sound(key){
  try {
    if(activeAudio)activeAudio.stop()
    let audio=players[key]
    if(!audio){
      audio=wx.createInnerAudioContext()
      audio.src='audio/'+key+'.wav'
      players[key]=audio
    }
    activeAudio=audio
    audio.play()
  }catch(e){ /* 无音频能力时仍然允许操作。 */ }
}
// 只在玩家选了朗读时创建播放器。没有 WebAudio 时，将当句写成临时 WAV 播放。
let fileIndex=0
const narrator=require('./voice').player(
  ()=>wx.createWebAudioContext?wx.createWebAudioContext():null,
  (data,finish)=>{
    const fs=wx.getFileSystemManager()
    fileIndex=(fileIndex+1)%2
    const file=wx.env.USER_DATA_PATH+'/kuakua-voice-'+fileIndex+'.wav'
    const a=wx.createInnerAudioContext()
    let timer
    const dispose=()=>{
      clearTimeout(timer)
      try{a.destroy()}catch(e){}
      try{fs.unlinkSync(file)}catch(e){}
    }
    try{
      fs.writeFileSync(file,data)
      a.onEnded(()=>finish(true))
      a.onError(()=>finish(false))
      timer=setTimeout(()=>finish(false),data.byteLength/32+3000)
      a.src=file
      a.play()
    }catch(e){dispose();throw e}
    return dispose
  }
)
const game=createGame(canvas,{
  get:key=>wx.getStorageSync(key),
  set:(key,value)=>wx.setStorageSync(key,value),
  read:(it,mode,done)=>{
    if(activeAudio)activeAudio.stop()
    narrator.read(it,mode,done)
  },
  stopReading:narrator.stopReading,
  copy:(text,done)=>{
    if(!wx.setClipboardData){done(false);return}
    wx.setClipboardData({data:text,success:()=>done(true),fail:()=>done(false)})
  },
  silence:()=>{if(activeAudio)activeAudio.stop()},
  sound
})
function resize(){
  const info=wx.getWindowInfo?wx.getWindowInfo():wx.getSystemInfoSync()
  const safe=info.safeArea||{}
  let menu=null
  try {menu=wx.getMenuButtonBoundingClientRect()}catch(e){}
  game.resize({width:info.windowWidth,height:info.windowHeight,pixelRatio:info.pixelRatio,
    top:safe.top||0,bottom:Math.max(0,info.windowHeight-(safe.bottom||info.windowHeight)),menu})
}
function frame(){
  if(!running)return
  const t=Date.now()
  if(t-last>=32){last=t;game.tick(t/1000)}
  timer=requestAnimationFrame(frame)
}
let touch=null
function handle(type,e){
  const points=e.changedTouches && e.changedTouches.length?e.changedTouches:e.touches
  if(!points||!points.length)return
  if(type==='down'){
    if(touch!==null)return
    touch=points[0].identifier
  }
  for(let i=0;i<points.length;i++){
    const p=points[i]
    if(p.identifier!==touch)continue
    game.input(type,p.clientX,p.clientY)
    if(type==='up'){touch=null;game.input('cancel',0,0)}
    break
  }
}
wx.onTouchStart(e=>handle('down',e))
wx.onTouchEnd(e=>handle('up',e))
wx.onTouchMove(e=>handle('move',e))
wx.onTouchCancel(()=>{touch=null;game.input('cancel',0,0)})
wx.onHide(()=>{
  running=false;touch=null;game.hush()
  if(timer)cancelAnimationFrame(timer)
  if(activeAudio)activeAudio.stop()
})
wx.onShow(()=>{
  if(!running){running=true;resize();frame()}
})
if(wx.onWindowResize)wx.onWindowResize(resize)
resize()
frame()
