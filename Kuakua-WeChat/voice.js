'use strict'
// 整句先在本地合成，再交给播放器。每个音节都是独立的 IMA ADPCM 数据块。
const sampleRate=16000
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
const bank=require('./voice-bank')
const steps=[7,8,9,10,11,12,13,14,16,17,19,21,23,25,28,31,34,37,41,45,50,55,60,66,73,80,88,97,107,118,130,143,157,173,190,209,230,253,279,307,337,371,408,449,494,544,598,658,724,796,876,963,1060,1166,1282,1411,1552,1707,1878,2066,2272,2499,2749,3024,3327,3660,4026,4428,4871,5358,5894,6484,7132,7845,8630,9493,10442,11487,12635,13899,15289,16818,18500,20350,22385,24623,27086,29794,32767]
const adjust=[-1,-1,-1,-1,2,4,6,8]
const cache=new Map()
function clip(n,female=false){
  const key=female?n+1024:n
  if(cache.has(key))return cache.get(key)
  const s=bank.bytes(female?'female':'male',n)
  const raw=new Float32Array(s.length*2+3)
  let offset=1,value=0,index=0
  for(let i=0;i<s.length;i++){
    for(let j=4;j>=0;j-=4){
      const d=(s[i]>>>j)&15,step=steps[index]
      let delta=step>>3
      if(d&4)delta+=step
      if(d&2)delta+=step>>1
      if(d&1)delta+=step>>2
      value=Math.min(32767,Math.max(-32768,value+(d&8?-delta:delta)))
      index=Math.max(0,Math.min(88,index+adjust[d&7]))
      raw[offset++]=value/32768
    }
  }
  // 统一恢复到播放采样率，使音库的存储采样率不改变语速和音高。
  const a=new Float32Array(Math.floor(s.length*2*sampleRate/bank.rate))
  for(let i=0;i<a.length;i++){
    const x=i*bank.rate/sampleRate,k=x|0,f=x-k
    const p=raw[k],q=raw[k+1],r=raw[k+2],u=raw[k+3]
    a[i]=q+.5*f*(r-p+f*(2*p-5*q+4*r-u+f*(3*(q-r)+u-p)))
  }
  if(cache.size>=160)cache.delete(cache.keys().next().value)
  cache.set(key,a)
  return a
}
function score(it){
  let checksum=0
  for(let i=0;i<it.text.length;i++)checksum=(checksum*31+it.text.charCodeAt(i))>>>0
  if(bank.verify[it.id]!==checksum)throw Error('台词与语音索引不匹配 '+it.id)
  const s=bank.speech[it.id]
  const seq=[]
  for(let i=0;i<s.length;i++){
    if(s[i]==='.'||s[i]===',')seq.push(s[i]==='.'?-2:-1)
    else{
      const k=alphabet.indexOf(s[i])*64+alphabet.indexOf(s[++i])
      if(!bank.tones[k&1023])throw Error('缺少音节 '+k)
      seq.push(k)
    }
  }
  return seq
}
// 正常配音使用各自的原声。短语起点稍抬，句尾放慢，轻声减弱，句内紧凑衔接。
// 分句时保留标点的停顿，避开搞笑声线的提示音、回声、重复及调制。
function natural(it,seq,female){
  const groups=[]
  let group=[]
  for(const key of seq){
    if(key>=0){group.push(key);continue}
    if(group.length){groups.push([group,key]);group=[]}
  }
  if(group.length)groups.push([group,-2])
  const parts=[]
  let t=Math.round(.027*sampleRate)
  const question=it.text.endsWith('？')
  groups.forEach(([part,punctuation],g)=>{
    const lastGroup=g===groups.length-1
    part.forEach((key,j)=>{
      const n=key&1023
      const weak=!!(key&1024)||bank.tones[n]==='5'
      const last=j===part.length-1
      const progress=part.length===1?.5:j/(part.length-1)
      const arr=clip(n,female)
      const pitch=(female?.997:1.012)*(1.041-.069*progress+.013*Math.sin(j*1.69+g))
      const rate=pitch*(weak?1.09:last?.976:1.012)
      const gain=(weak?.76:1)*(last&&lastGroup?.91:1)*(1+.033*Math.cos(j*1.61))
      const tone=key&2048
      const samples=new Float32Array(Math.ceil(arr.length/(rate*.69))+2)
      let k=0
      for(let x=0;x<arr.length-1;){
        const at=x|0, f=x-at,u=x/arr.length
        const tilt=last&&lastGroup?(question?.09:-.034):0
        samples[k++]=(arr[at]+f*(arr[at+1]-arr[at]))*gain
        x+=rate*(1+(tone?-.16+.38*u:0)+tilt*u)
      }
      // 交叠元音收尾处的微弱尾音，尽量保留下一字的辅音起点。
      if(j>0)t-=Math.min(Math.round(sampleRate*(weak?.033:.028)),Math.floor(k*.25))
      parts.push([t,samples.subarray(0,k)])
      t+=k
    })
    t+=Math.round(sampleRate*(lastGroup?.068:punctuation===-2?.247:.134))
  })
  const signal=new Float32Array(t)
  for(const [at,s] of parts)for(let j=0;j<s.length;j++)signal[at+j]+=s[j]
  for(let j=0;j<t;j++)signal[j]=Math.max(-.979,Math.min(.979,signal[j]))
  return signal
}
function render(it,mode){
  const seq=score(it)
  if(mode===3||mode===4)return natural(it,seq,mode===4)
  // 花腔收尾、一本正经的低音回声和偶发短路的双音机器人。
  const slices=[]
  let length=0,beat=0,section=0
  function append(a,shift=0){
    const at=Math.max(0,length-shift)
    slices.push([at,a])
    length=at+a.length
  }
  function chirp(f,end,duration,gain){
    const a=new Float32Array(Math.floor(sampleRate*duration))
    let phase=0
    for(let j=0;j<a.length;j++){
      const u=j/a.length
      phase+=2*Math.PI*(f+(end-f)*u)/sampleRate
      a[j]=gain*Math.sin(Math.PI*u)*Math.sin(phase)
    }
    append(a)
  }
  if(mode===0){
    chirp(530,1240,.071,.103);chirp(860,1520,.066,.075)
  }else if(mode===1){
    chirp(164,87,.116,.165)
  }else{
    chirp(928,928,.055,.085);chirp(620,620,.064,.078)
  }
  length+=510
  for(let j=0;j<seq.length;j++){
    const key=seq[j]
    if(key<0){
      if(j!==seq.length-1)length+=key===-2?3350:2230
      beat=0;section++
      continue
    }
    const last=j+1===seq.length||seq[j+1]<0
    const source=clip(key&1023)
    const step=(mode===0?1.39+.127*Math.sin(beat*1.76+section):mode===1?.917+.035*Math.cos(beat*1.37):1.066+((beat%3)-1)*.055)*(key&1024?1.13:1)
    const out=new Float32Array(Math.ceil(source.length/(step*.73))+4)
    let pos=0
    for(let x=0;x<source.length-1;){
      const k=Math.floor(x),u=x/source.length
      const bend=key&2048?-.165+.39*u:mode===0?(last?-.18+.43*u:.023*Math.sin(6*u)):mode===1?(last?-.12*u:0):.014*Math.sin(29*u)
      out[pos++]=(source[k]+(x-k)*(source[k+1]-source[k]))*(last?1.075:1)*(key&1024?.70:1)
      x+=step*(1+bend)
    }
    if(mode===2&&section===1&&beat===0){
      const part=out.slice(0,Math.min(pos,1590))
      for(let z=0;z<part.length;z++)part[z]*=.72*Math.min(1,(part.length-z)/100)
      append(part);length+=460
    }
    append(out.subarray(0,pos),beat?249:0)
    beat++
  }
  length+=mode===1?4900:1520
  const output=new Float32Array(length)
  for(const [offset,s] of slices)for(let j=0;j<s.length;j++)output[j+offset]+=s[j]
  for(let j=0;j<output.length;j++){
    let v=output[j]
    if(mode===2){
      v=v*(.79+.40*Math.sin(.015*j))+(j>=157?.20*output[j-157]:0)
    }else if(mode===1){
      v=v*.93+(j>=2003?.14*output[j-2003]:0)+(j>=511?.086*output[j-511]:0)
    }
    output[j]=Math.min(.98,Math.max(-.98,v))
  }
  return output
}
function wav(pcm){
  const buf=new ArrayBuffer(44+pcm.length*2),v=new DataView(buf)
  function chars(i,s){for(let j=0;j<s.length;j++)v.setUint8(i+j,s.charCodeAt(j))}
  chars(0,'RIFF');v.setUint32(4,buf.byteLength-8,true);chars(8,'WAVEfmt ')
  v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true)
  v.setUint32(24,sampleRate,true);v.setUint32(28,sampleRate*2,true)
  v.setUint16(32,2,true);v.setUint16(34,16,true);chars(36,'data')
  v.setUint32(40,pcm.length*2,true)
  for(let j=0;j<pcm.length;j++)v.setInt16(44+j*2,Math.round(32767*pcm[j]),true)
  return buf
}
function player(makeContext,fallback){
  let context=null,active=null
  function stopReading(){
    const old=active
    active=null
    if(old)try{old.stop()}catch(e){}
  }
  function read(it,mode,done){
    stopReading()
    const session={stop(){}}
    active=session
    function finish(ok){
      if(active!==session)return
      stopReading()
      done(ok)
    }
    let pcm
    try{pcm=render(it,mode)}catch(e){finish(false);return}
    let switched=false
    function alternate(){
      if(active!==session||switched)return
      switched=true
      try{session.stop()}catch(e){}
      try{session.stop=fallback(wav(pcm),finish)}catch(e){finish(false)}
    }
    try{
      if(!context||context.state==='closed')context=makeContext()
      if(!context)throw Error('no audio context')
      const ctx=context
      const b=ctx.createBuffer(1,pcm.length,sampleRate)
      b.getChannelData(0).set(pcm)
      const src=ctx.createBufferSource()
      src.buffer=b
      src.connect(ctx.destination)
      src.onended=()=>finish(true)
      let watch
      session.stop=()=>{
        clearTimeout(watch);src.onended=null
        try{src.stop(0)}catch(e){}
        if(src.disconnect)src.disconnect()
      }
      function start(){
        if(active!==session||switched)return
        try{
          src.start(0)
          watch=setTimeout(()=>finish(true),Math.ceil(1000*pcm.length/sampleRate)+450)
        }catch(e){alternate()}
      }
      if(ctx.state==='suspended'&&ctx.resume){
        const waiting=ctx.resume()
        if(waiting&&waiting.then){
          watch=setTimeout(alternate,750)
          waiting.then(()=>{clearTimeout(watch);start()},alternate)
          return
        }
      }
      start()
    }catch(e){alternate()}
  }
  return {read,stopReading}
}
module.exports={score,render,wav,sampleRate,player}
