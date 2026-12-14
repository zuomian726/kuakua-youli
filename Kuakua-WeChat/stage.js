'use strict'
const {drawing,ink,paper,sun,coral}=require('./art')
const {scenes,cast}=require('./content')
const {createModel}=require('./model')

const {makePortraits}=require('./portraits')
const people=require('./recipients')
function createGame(canvas,platform){
  const c=canvas.getContext('2d')
  const art=drawing(c)
  const {enter,leave,path,box,seg,oval,star,shine,heart,bolt,smile,icon,actor,mood}=art
  const {portrait,topicIcon}=makePortraits(c,art)
  const model=createModel(platform)
  const data=model.data
  let screen='home', scene=0, current, detail=null, history=[], page=0
  let playTime=-10,now=0,toast=null,hover='',press='',hot=[]
  let phone,H,W,Z,X,Y,ww,hh,dpr,topInset,cap,base,head
  function resize(view){
    ww=view.width;hh=view.height;dpr=Math.min(3,view.pixelRatio || 1)
    const top=view.top||0, bottom=view.bottom||0
    cap=view.menu?Math.max(0,view.menu.bottom-top):0
    const usable=hh-top-bottom
    phone=ww/usable<.94
    W=phone?390:1000
    Z=Math.min(ww/W, usable/(phone?635:690),phone?1.8:1.38)
    topInset=cap/Z
    H=Math.min(usable/Z,phone?910:880)
    X=(ww-Z*W)/2
    Y=top+(usable-H*Z)/2
    head=(phone?58:85)+(cap?topInset+4:0)
    base=H-(phone?15:28)
    canvas.width=Math.round(ww*dpr);canvas.height=Math.round(hh*dpr)
    press='';hover=''
    draw()
  }
  function text(str,x,y,size,align='center',color=ink,weight=800,max=2000,b=0){
    c.font=weight+' '+size+'px "PingFang SC","Microsoft YaHei",sans-serif'
    c.textAlign=align;c.textBaseline='middle'
    const len=c.measureText(str).width
    const fit=Math.min(1,max/Math.max(1,len))
    enter(x,y,fit)
    if(b){c.strokeStyle=color;c.lineWidth=b;c.strokeText(str,0,0)}
    c.fillStyle=color;c.fillText(str,0,0);leave()
  }
  // 短句优先按标点换行，长句兼顾行宽。缓存排版，避免每一帧都测量相同的台词。
  const layoutCache=new Map()
  function lineText(str,x,y,size,max,step,align='center',count=3){
    const key=[size,max,count,str].join('|')
    let wrap=layoutCache.get(key)
    if(!wrap){
      const chars=Array.from(str)
      const stops='。，、！？；：…—」）”》'
      const opening='「（“《'
      for(;size>=12;size-=.5){
        c.font='800 '+size+'px "PingFang SC","Microsoft YaHei",sans-serif'
        const widths=[0]
        for(const ch of chars)widths.push(widths[widths.length-1]+c.measureText(ch).width)
        const n=chars.length
        const cap=max-.6
        for(let k=Math.max(1,Math.ceil(widths[n]/cap));k<=count&&!wrap;k++){
          const target=widths[n]/k
          const best=Array.from({length:k+1},()=>[])
          best[0][0]={cost:0,rows:[]}
          for(let r=1;r<=k;r++){
            for(let end=r;end<=n;end++){
              if((r===k)!==(end===n)||end<n&&(opening.includes(chars[end-1])||stops.includes(chars[end])))continue
              for(let start=end-1;start>=0;start--){
                const w=widths[end]-widths[start]
                if(w>cap)break
                const before=best[r-1][start]
                if(!before)continue
                const cost=before.cost+Math.pow((target-w)/size,2)
                  +(end<n&&!stops.includes(chars[end-1])?16:0)+(end-start<4?22:0)
                if(!best[r][end] || cost<best[r][end].cost){
                  best[r][end]={cost,rows:before.rows.concat(chars.slice(start,end).join(''))}
                }
              }
            }
          }
          if(best[k][n])wrap={size,rows:best[k][n].rows}
        }
        if(wrap)break
      }
      if(!wrap)wrap={size:12,rows:[str]}
      if(layoutCache.size>120)layoutCache.clear()
      layoutCache.set(key,wrap)
    }
    const lead=Math.min(step, wrap.size*1.6)
    wrap.rows.forEach((row,i)=>text(row,x,y+(i-(wrap.rows.length-1)/2)*lead,wrap.size,align,ink,800,max,.38))
  }
  function tile(x,y,w,h,r,f,b=2.6,shadow=4){
    if(shadow)box(x+shadow*.53,y+shadow,w,h,r,ink,ink,b)
    box(x,y,w,h,r,f,ink,b)
  }
  function control(key,label,x,y,w,h,action,render,extra=0){
    const down=press===key, over=hover===key&&!press
    hot.push({key,label,x:x-extra,y:y-extra,w:w+2*extra,h:h+2*extra,action})
    enter(x+(down?1:0),y+(down?3:over?-2:0))
    render(down?1:over?5:3.5,over)
    leave()
  }
  function pill(key,label,x,y,w,h,color,mark,action,fs){
    control(key,label,x,y,w,h,action,(d,over)=>{
      tile(0,0,w,h,h/2,over&&color===paper?'#FFF1AA':color,phone?2.1:2.6,d)
      const a=fs||(phone?15:18)
      if(mark)icon(mark,w/2-(label.length*a+10)/2,h/2,a/19)
      text(label,w/2+(mark?a*.92:0),h/2+1,a,'center',ink,800,w-(mark?42:14),.45)
    })
  }
  function circle(key,label,x,y,w,mark,action,f=paper){
    control(key,label,x-w/2,y-w/2,w,w,action,(d,over)=>{
      tile(0,0,w,w,w/2,over?'#FFF2A3':f,phone?2.1:2.6,d)
      icon(mark,w/2,w/2,w/45)
    },phone?2:0)
  }
  function sfx(type){if(!data.mute)platform.sound(type)}
  function note(msg,delay=1.65){toast={msg,until:now+delay}}
  function checkSave(){if(!model.saved())note('本地存储不可用，进度仅本次有效',2.5)}
  // 朗读只在玩家主动点播，或主动打开自动播放后触发。
  const styles=['尖叫鸡','霸总低音','漏电机器人','自然男声','自然女声']
  let reading=-1, spoken=0
  function styleFor(it){
    return data.voice>=0?data.voice:
      it.person!==undefined?[1,0,0,2,2,1][it.person]:[1,0,1,2,0][it.who]
  }
  function hush(){
    ++spoken
    if(reading!==-1&&platform.stopReading)platform.stopReading()
    reading=-1
  }
  function speak(it,restart=false){
    const same=reading===it.id
    hush()
    if(same&&!restart)return
    if(data.mute){model.volume();note('声音已开启',.9)}
    else toast=null
    const token=spoken
    reading=it.id
    const done=ok=>{
      if(token!==spoken)return
      reading=-1
      if(!ok)note('朗读没响起来，请再点一次',2)
      draw()
    }
    try{platform.read(it,styleFor(it),done)}catch(err){done(false)}
  }
  function readOrChime(it,sound){
    hush()
    if(data.auto&&!data.mute)speak(it,true)
    else if(sound)sfx(sound)
  }
  function speaker(x,y,playing,scale=1){
    enter(x,y,scale)
    if(playing) {
      for(let j=-2;j<=2;j++){
        const h=4+Math.sin(now*14+j*1.9)*3+(2-Math.abs(j))*2
        seg(j*4.5,-h,j*4.5,h,ink,2.75)
      }
    }else icon('sound',0,0,.91)
    leave()
  }
  function speakRow(it,cx,cy){
    const active=reading===it.id
    const compact=phone&&base-head<640
    const h=phone?(compact?34:38):42,gap=phone?8:12
    const listen=phone?118:151,change=phone?110:149,auto=phone?73:100
    const x=cx-(listen+change+auto+2*gap)/2,y=cy-h/2
    const style=styleFor(it),playing=active?'停止朗读':'念给我听'
    const size=phone?14.3:17
    control('speak',playing,x,y,listen,h,()=>speak(it),d=>{
      tile(0,0,listen,h,h/2,active?'#FFA1A9':'#FFD1DB',2,d*.73)
      speaker(phone?20:28,h/2,active,phone?.77:.92)
      text(playing,listen*.592,h/2+1,size,'center',ink,800,listen-34,.31)
    })
    control('voice','换声线，当前'+styles[style],x+listen+gap,y,change,h,()=>{
      hush();toast=null;pickingVoice=it
    },d=>{
      tile(0,0,change,h,h/2,'#E3D8FF',2,d*.73)
      text(styles[style],change*.428,h/2+1,size,'center',ink,800,change-34,.26)
      enter(change-(phone?16:21),h/2,phone?.69:.79,Math.PI/2);icon('next',0,0,1);leave()
    })
    const enabled=data.auto&&!data.mute
    control('auto',enabled?'关闭自动朗读':'开启自动朗读',x+listen+change+2*gap,y,auto,h,()=>{
      model.voice(data.voice,!enabled)
      if(enabled)hush()
      else speak(it,true)
      note(enabled?'已关自动朗读':'新抽的夸夸会自动念出来',1.28);checkSave()
    },d=>{
      tile(0,0,auto,h,h/2,paper,1.9,d*.66)
      text('自动',auto*.297,h/2+1,size-.6,'center',ink,800,38,.24)
      const sw=phone?25:33,sh=phone?15:19,sx=auto*.746
      box(sx-sw/2,(h-sh)/2,sw,sh,sh/2,enabled?'#64DEAB':'#D9D4DD',ink,1.48)
      oval(sx+(enabled?1:-1)*(sw-sh)*.5,h/2,sh*.37,sh*.37,paper,ink,1.28)
    })
  }
  // 只切换当前台词的配音。打开选择框时停止上一句，选择后才保存偏好。
  let pickingVoice=null
  function voiceFace(mode,x,y,z){
    enter(x,y,z)
    if(mode===3||mode===4){
      portrait(mode===3?1:0,0,0,.33,now,9,-.06)
    }else if(mode===0){
      oval(-6,-15,5,7,coral,ink,1.8);oval(1,-17,5,8,coral,ink,1.8)
      oval(7,-15,4,6,coral,ink,1.8)
      oval(0,2,18,17,'#FFE57A',ink,2.1)
      for(const side of [-1,1]){
        oval(side*9,-1,2.1,3,ink);oval(side*13,6,2.9,1.8,'#FF936C')
      }
      oval(0,8,5,8,'#AE3538',ink,1.8)
      path('M-7 5 Q0 -3 7 5 Q0 10 -7 5 Z','#FFA739',ink,1.8)
    }else if(mode===1){
      enter(0,2,.95,-.1)
      path('M-17 8 L-21 -12 L-9 -4 L0 -18 L9 -4 L21 -12 L17 8 Z',sun,ink,2.2)
      box(-18,7,36,7,3,'#FFB333',ink,2)
      for(const k of [-1,1])oval(k*21,-13,3.2,3.2,sun,ink,1.9)
      oval(0,-18,3.3,3.3,sun,ink,1.8)
      path('M0 -6 L5 0 L0 5 L-5 0 Z',coral,ink,1.6)
      leave()
    }else{
      seg(0,-15,0,-20,ink,2);oval(0,-20,3,3,coral,ink,1.8)
      box(-21,-3,42,11,4,'#CAACFA',ink,2)
      box(-17,-13,34,31,8,'#F0E7FF',ink,2)
      box(-13,-8,26,15,6,ink)
      oval(-6,0,2.5,3.5,'#8BFBFF')
      path('M3 -3 L8 0 L3 3',null,'#8BFBFF',2)
      seg(-4,12,4,12,ink,2)
    }
    leave()
  }
  function voicePicker(){
    const it=pickingVoice
    const selected=styleFor(it)
    const w=phone?330:426,h=phone?445:492
    const x=(W-w)/2,y=head+(base-head-h)/2
    const panel=phone?19:26
    const width=w-panel*2,top=phone?95:108
    const stride=phone?67:73,ht=phone?55:61
    const colors=['#FFED9C','#FFD2A8','#E4D7FF','#C9E9FF','#FFD4E3']
    const tags=['俏皮快嘴','低音回响','偶尔卡壳','沉稳清晰','轻柔明亮']
    hot=[]
    control('cancelVoice','收起配音选择',-X/Z,-Y/Z,ww/Z,hh/Z,back,()=>{})
    c.fillStyle='rgba(38,26,48,.50)';c.fillRect(-X/Z-1,-Y/Z-1,ww/Z+2,hh/Z+2)
    tile(x,y,w,h,27,paper,phone?2.7:3.1,6)
    title('选个声音',W/2,y+(phone?36:42),phone?27:32)
    text('点选声线，马上试听',W/2,y+(phone?72:81),phone?14:16,'center','#685869',650)
    circle('closeVoice','关闭配音选择',x+w-23,y+24,phone?34:38,'close',back)
    ;[3,4,0,1,2].forEach((mode,idx)=>{
      const active=selected===mode
      const yy=y+top+idx*stride
      control('pickVoice'+mode,styles[mode]+(active?'，当前选中':'')+'，点选试听',x+panel,yy,width,ht,()=>{
        pickingVoice=null
        model.voice(mode,data.auto)
        speak(it,true);checkSave()
      },(depth,over)=>{
        tile(0,0,width,ht,16,active||over?colors[mode]:'#FFFDF8',active?2.65:1.95,depth*.82)
        const center=phone?30:35
        oval(center,ht/2,ht*.376,ht*.376,active?paper:colors[mode])
        voiceFace(mode,center,ht/2,phone?.846:.976)
        text(styles[mode],center*2,ht/2+1,phone?16.3:20,'left',ink,800,phone?86:115,.42)
        text(tags[mode],phone?154:200,ht/2+1,phone?13:16,'left','#5F5167',650,width-193)
        const q=width-(phone?24:28)
        if(active){
          oval(q,ht/2,12,12,sun,ink,2)
          enter(q,ht/2);path('M-5 0 L-1 4 L6 -4',null,ink,2.7);leave()
        }else{
          speaker(q,ht/2,false,phone?.78:.896)
        }
      })
    })
  }
  function go(name){
    hush()
    if(name==='hearts')filter=-1
    if(name==='awards')gallery=screen==='show'||screen==='self'||screen==='choose'?1:0
    history.push({screen,page});screen=name;page=0;detail=null;toast=null
  }
  function back(){
    hush()
    toast=null
    if(pickingVoice){pickingVoice=null;return}
    if(detail!==null){detail=null;return}
    const prev=history.pop()
    screen=prev?prev.screen:'home';page=prev?prev.page:0
  }
  function choose(i){scene=i;go('choose');sfx('tap')}
  function play(i){
    if(screen!=='show')go('show')
    else toast=null
    current=model.draw(scene,i)
    if(platform.announce)platform.announce(cast[i][1]+'说，'+current.text)
    playTime=now
    readOrChime(current,cast[i][0])
    if(current.award) note('解锁奖状 · '+scenes[scene][2],2.3)
    else if(current.number===50)note('本轮 50 句已集齐！再点开启新一轮')
    checkSave()
  }
  function fav(id){
    const added=model.heart(id)
    sfx(added?'save':'tap')
    if(screen!=='hearts')note(added?'已加入收藏夹':'已取消收藏',1.1)
    checkSave()
  }
  function title(str,x,y,size,under=true){
    const word=Array.from(str),n=word.length
    const span=size*.995
    enter(x,y,1,-.025)
    if(under){
      enter(0,size*.58,n*span/410,0,size/72)
      path('M-161 4 Q-37 -16 146 0 Q172 5 149 11 Q26 2 -149 15 Q-170 14 -161 4 Z',coral)
      path('M-66 22 Q11 10 67 16',null,coral,4)
      leave()
    }
    c.font='900 '+size+'px "PingFang SC","Microsoft YaHei",sans-serif'
    c.textAlign='center';c.textBaseline='middle'
    for(let layer=0;layer<3;layer++)word.forEach((ch,i)=>{
      const p='？！'.includes(ch)
      enter((i-(n-1)/2)*span+(p?size*.09:0),size*([0,-.045,.035,-.04,.03,-.05][i%6]+(layer===0?.075:0)),1,[-.115,.04,-.035,.045,-.04,.155][i%6])
      const color=layer===0?'#FFBA22':layer===1?paper:p?coral:ink
      c.lineWidth=size*(layer===0?.18:layer===1?.155:n===3?.019:.038)
      c.strokeStyle=color;c.strokeText(ch,0,0);c.fillStyle=color;c.fillText(ch,0,0);leave()
    })
    leave()
  }
  function background(){
    const l=-X/Z, t=-Y/Z, r=l+ww/Z,b=t+hh/Z
    c.fillStyle='#FFF8E5';c.fillRect(l-1,t-1,r-l+2,b-t+2)
    const grid=phone?24:37
    c.beginPath()
    for(let i=Math.floor(l/grid)*grid;i<=r;i+=grid){c.moveTo(i,t);c.lineTo(i,b)}
    for(let i=Math.floor(t/grid)*grid;i<=b;i+=grid){c.moveTo(l,i);c.lineTo(r,i)}
    c.strokeStyle='#F4EACF';c.lineWidth=.95;c.stroke()
    if(!phone){
      // 页边涂鸦
      for(let i of [-1,1]){
        enter(W/2,H/2,i,0,1)
        enter(547,i===1?-15:114,1,i*.31)
        path('M-28 8 C-46 -26 -5 -41 3 -14 C11 15 -26 24 -12 -5 Q-4 -19 29 -29',null,i===1?'#F8AB8C':'#86CCCD',5)
        leave()
        shine(487,i===1?142:-102,14,sun,.21,2.5)
        star(549,i===1?-204:-185,17,i===1?'#FFA4AD':'#A791EF',.3,2.7)
        bolt(521,268,.93,.41)
        oval(505,211,5,5,i===1?'#68D6B0':coral,ink,2)
        leave()
      }
    }
  }
  function bar(){
    const cy=head-(phone?30:43)
    if(screen==='home'){
      enter(phone?16:8,cy,phone?.76:1.12)
      smile(18,-1,19,-.23)
      text('夸夸有理',46,1,25,'left',ink,900,125,1.15)
      enter(157,0,1,.16);text('!',0,1,34,'center',coral,900,32,1.55);leave()
      leave()
    }else{
      pill('back',['self','topics'].includes(screen)?'首页':'返回',phone?15:8,cy-(phone?17:22),phone?83:107,phone?34:44,paper,'back',back,phone?15:18)
    }
    if(phone){
      circle('hearts','收藏夹',258,cy,36,'hearts',()=>go('hearts'),screen==='hearts'?'#FFDCDE':paper)
      circle('awards','荣誉墙',307,cy,36,'awards',()=>go('awards'),screen==='awards'?'#FFEBAD':paper)
    }else{
      pill('hearts','收藏夹',648,cy-22,130,44,screen==='hearts'?'#FFDCDE':paper,'hearts',()=>go('hearts'))
      pill('awards','荣誉墙',794,cy-22,130,44,screen==='awards'?'#FFEBAD':paper,'awards',()=>go('awards'))
    }
    circle('volume',data.mute?'打开声音':'关闭声音',phone?356:965,cy,phone?36:44,data.mute?'mute':'sound',()=>{
      model.volume();if(data.mute){hush();if(platform.silence)platform.silence()};sfx('save');note(data.mute?'声音已关闭':'声音已开启',.95);checkSave()
    })
  }
  function rays(x,y,s,angle=0){
    enter(x,y,s,angle)
    path('M0 0 L-18 -3 M6 -10 L-8 -23 M2 11 L-11 19',null,ink,4)
    leave()
  }
  // 主菜单和送夸夸。旧版自夸仍沿用原来的抽取分组、编号和舞台。
  let recipient=0, modePerson=-1, modeTopic=-1, album=[], position=0
  let gallery=0, filter=-1
  function roleMenu(i){
    recipient=i
    go('topics');sfx('tap')
  }
  function enterGift(p,k){
    modePerson=p;modeTopic=k
    album=[];position=-1
    go('gift')
    another()
  }
  function activateGift(sound){
    const item=album[position]
    if(platform.announce)platform.announce('夸'+people[item.person].name+'，'+item.text)
    playTime=now
    toast=null
    readOrChime(item,sound)
  }
  function another(){
    const fresh=position+1===album.length
    if(fresh)album.push(model.drawGift(modePerson,modeTopic))
    position++
    const it=album[position]
    activateGift(fresh?'save':'tap')
    if(fresh&&it.award)note('获得勋章 · '+people[it.person].medal,1.65)
    checkSave()
  }
  function swapTopic(){
    const p=album[position].person
    back()
    if(screen!=='topics')roleMenu(p)
  }
  function copyLine(line){
    const did=ok=>{
      if(ok){sfx('save');note('已复制，可以去粘贴啦！',1.45)}
      else note('复制受限，请手动复制这句话',1.85)
      draw()
    }
    try{platform.copy(line,did)}catch(e){did(false)}
  }
  function copyMark(x,y,z=1){
    enter(x,y,z,-.06)
    box(-10,-12,15,18,3,'#E6DDFF',ink,2.4)
    box(-4,-6,15,18,3,paper,ink,2.4)
    seg(0,0,7,0,ink,1.9);seg(0,5,5,5,ink,1.9);leave()
  }
  function portraitBadge(p,x,y,s){
    enter(x,y,s)
    oval(0,0,67,67,people[p].color,ink,3)
    portrait(p,0,-2,.92,now,9,-.09)
    leave()
  }
  function indexPage(){
    const rest=base-head
    const hero=phone?Math.max(94,rest*.189):rest*.253
    const start=head+hero
    const foot=phone?Math.max(72,rest*.134):Math.max(89,rest*.155)
    const y=head+hero*.44
    if(phone){
      title('今天夸谁？',198,y,Math.min(42,hero*.34))
      const unit=Math.min(hero/270,.40)
      actor(0,48,y+4,unit,now,9,-.25);actor(1,342,y+6,unit,now,9,.23)
      shine(23,y-hero*.26,7,sun,.13,1.55)
      shine(368,y-hero*.22,6,'#FFBBBF',.16,1.6)
    }else{
      const unit=Math.min(1.04,hero/166)
      title('今天夸谁？',505,y,Math.min(75,hero*.455))
      actor(2,99,start-hero*.438,.7*unit,now,9,-.25)
      actor(0,228,start-hero*.49,.88*unit,now,9,.15)
      actor(4,849,head+hero*.24,.47*unit,now,9,.15)
      actor(1,765,start-hero*.42,.75*unit,now,9,-.14)
      actor(3,915,start-hero*.39,.68*unit,now,9,.15)
      bolt(64,head+hero*.126,.85,-.13);shine(159,head+19,12,sun,.18)
      shine(289,start-32,12,'#FA988D',.2);star(947,head+28,13,sun,.24)
      shine(711,head+hero*.17,13,sun,.22);rays(311,y-26,.76,.42)
    }
    const cols=phone?2:3
    const pad=phone?15:40, gap=phone?13:22
    const w=(W-2*pad-(cols-1)*gap)/cols
    const stride=(rest-hero-foot)/(6/cols),h=stride-gap
    const signs=['love','bolt','smile','medal','tea','flower']
    people.forEach((p,i)=>{
      const x=pad+i%cols*(w+gap),y=start+Math.floor(i/cols)*stride
      const label='夸'+p.name
      control('person'+i,label,x,y,w,h,()=>roleMenu(i),(d,over)=>{
        tile(0,0,w,h,phone?21:26,p.color,phone?2.25:2.85,d+1)
        const small=phone&&h<105
        const px=phone?(small?w*.26:w/2):w*.259
        const py=phone?(small?h*.5:h*.381):h*.505
        const s=phone?Math.min(small?.523:.816,h/(small?181:217)):Math.min(.99,h/164)
        const ring=s*69
        oval(px,py,ring,ring,'rgba(255,255,255,.53)')
        portrait(i,px,py,s*(over?1.07:1),now,9,(i%2===0?-.09:.065))
        const tx=phone?(small?w*.70:w/2):w*.524
        const ty=phone?(small?h*.50:h*.827):h*.46
        text(label,tx,ty+1,phone?(small?18.4:20.7):27,phone?'center':'left',ink,900,phone?88:w*.433,phone?.64:.84)
        if(!phone)text(p.tag,tx,ty+34,15.8,'left','#554252',700,w*.437,.14)
        if(!small){
          const q=phone?20:23
          topicIcon(signs[i],q+1,q+2,phone?.54:.63,-.18)
          shine(px+ring*.84,py-ring*.64,phone?6.5:9,paper,.15,phone?1.55:2)
          if(phone)shine(px-ring*.98,py+ring*.4,6,sun,-.16,1.45)
          oval(w-q,q,phone?9.5:12,phone?9.5:12,paper,ink,phone?1.8:2.1)
          icon('next',w-q+.4,q,phone?.62:.75)
        }else{
          icon('next',w-12,h/2,.71)
          shine(px+ring*.82,py-ring*.67,5,paper,.15,1.55)
        }
      })
    })
    const cy=base-foot/2-gap*.17,hb=phone?50:59
    const btn=phone?190:245,other=phone?151:202,space=phone?14:24
    const bx=(W-btn-other-space)/2
    pill('anyone','随机夸一句',bx,cy-hb/2,btn,hb,sun,'dice',()=>enterGift(-1,-1),phone?18.3:22)
    pill('self','夸夸自己',bx+btn+space,cy-hb/2,other,hb,paper,'hearts',()=>{go('self');sfx('tap')},phone?17:21)
    if(!phone){rays(bx-21,cy,.77);rays(W-bx+21,cy,.77,Math.PI)}
  }
  function rule(label,y){
    const center=W/2, inset=phone?53:70
    for(const sign of [-1,1]){
      seg(center+sign*inset,y,center+sign*(phone?104:159),y,'#B59176',1.6)
      oval(center+sign*inset,y,2.5,2.5,'#B59176')
    }
    text(label,center,y+1,phone?15.5:18,'center','#604C50',750,2*inset-9,.31)
  }
  function topicsPage(){
    const p=people[recipient], rest=base-head
    const header=phone?rest*.328:rest*.324
    const y=head+header
    const scale=phone?Math.min(.667,header/232):Math.min(1.09,header/199)
    const ty=head+header*(phone?.25:.368)
    const name='夸'+p.name
    if(phone){
      portraitBadge(recipient,114,ty,scale)
      title(name,239,ty-2,Math.min(35,header*.19))
      shine(56,ty+7,8,sun,.18,1.9);heart(317,ty-10,9,'#FF8BA4',1.8)
    }else{
      portraitBadge(recipient,233,ty+10,scale)
      title(name,408,ty,Math.min(52,header*.31))
    }
    const w=phone?235:277,h=phone?Math.min(53,header*.238):60
    const bx=phone?(W-w)/2:554, by=phone?head+header*.634:ty+9
    pill('personRandom','随机夸一句',bx,by-h/2,w,h,sun,'dice',()=>enterGift(recipient,-1),phone?18.8:22)
    if(!phone)rays(bx+w+21,by,.7,Math.PI)
    rule('按场景夸',y-(phone?header*.1:23))
    const gap=phone?11:15,pad=phone?14:61
    const width=(W-pad*2-gap*1.25)/2
    const stride=(base-y)/5,ht=stride-gap
    p.topics.forEach((label,k)=>{
      const x=k%2?W-pad-width:pad,ty=y+Math.floor(k/2)*stride
      control('topic'+k,label,x,ty,width,ht,()=>enterGift(recipient,k),(d,over)=>{
        tile(0,0,width,ht,phone?16:19,over?p.color:paper,phone?2.2:2.7,d+.35)
        const m=phone?25:41,z=Math.min(phone?.67:.844,ht/69)
        oval(m,ht/2,24*z,24*z,p.color)
        topicIcon(p.icons[k],m,ht/2,z,k%2?.11:-.085)
        text(label,phone?49:81,ht/2+1,phone?16.1:22,'left',ink,800,phone?98:264,.44)
        icon('next',width-(phone?16:30),ht/2,phone?.752:1)
      })
    })
  }
  function giftPage(){
    const it=album[position],i=it.person,p=people[i]
    const rest=base-head,age=Math.max(0,now-playTime)
    const mid=W/2
    const titleY=head+rest*.077
    title('夸'+p.name,mid,titleY,phone?Math.min(36,rest*.06):45)
    const top=head+rest*.188
    const w=phone?342:748,h=rest*.536,x=mid-w/2
    // 信纸，抬头标记本句真正所属的场景。
    enter(mid,top+h/2,1,-.033)
    box(-w/2,-h/2+3,w,h,23,p.color,ink,phone?2.45:3)
    leave()
    enter(x,top)
    tile(0,0,w,h,phone?23:29,paper,phone?2.7:3.2,5)
    const cy=phone?29:41
    const fs=phone?14.5:18
    const tag=p.topics[it.topic],tw=tag.length*fs+(phone?51:64)
    const inX=phone?18:30
    box(inX,cy-fs*1.05,tw,fs*2.1,19,p.color,ink,phone?1.8:2.15)
    topicIcon(p.icons[it.topic],inX+fs*1.12,cy,phone?.525:.66,-.1)
    text(tag,inX+tw/2+fs*.77,cy+1,fs,'center',ink,800,tw-29,.34)
    const faved=data.hearts.includes(it.id)
    leave()
    control('giftHeart',faved?'取消收藏':'收藏这句',x+w-(phone?65:82),top+cy-24,52,48,()=>fav(it.id),()=>{
      heart(26,24,phone?15:18,faved?coral:paper,phone?2.45:2.8)
    })
    enter(x,top)
    const cyText=phone?h*.655:h*.48,tx=phone?w/2:w*.665
    const picX=phone?w/2:w*.18,picY=phone?h*.339:h*.525
    const size=phone?Math.min(1.01,h/481):Math.min(1.46,h/243)
    enter(picX,picY,size)
    oval(0,0,73,73,p.color)
    for(let k=0;k<10;k++){
      enter(0,0,1,k*Math.PI/5+now*.05);path('M0 0 L-10 72 Q0 74 10 72 Z','rgba(255,255,255,.29)');leave()
    }
    enter(-80,-38,1,-.26);heart(0,0,16,'#FF748C',2.6);leave()
    star(75,-56,14,sun,.23)
    shine(88,12,11,paper);shine(-84,31,10,sun)
    portrait(i,0,2,1,now,age,-.075)
    confetti(0,0,age,.6)
    leave()
    const leading=phone?Math.min(32,h*.103):44
    lineText(it.text,tx,cyText,phone?20.5:28.5,phone?w-38:w*.586,leading,'center',3)
    const mode=modePerson===-1?'全员随机':modeTopic===-1?'场景随机':'本轮 '+it.number+' / 50'
    text(mode,w-(phone?71:94),cy+1,phone?12.6:15.4,'right','#786477',700,phone?89:200)
    leave()
    speakRow(it,phone?mid:mid+84,top+h-(phone?35:39))
    const y1=head+rest*.821,btnH=phone?Math.min(56,rest*.085):58
    const left=mid-(phone?170:264)
    const wide=phone?166:251,sep=phone?11:22
    pill('nextGift',position+1<album.length?'下一句':'再夸一句',left,y1-btnH/2,wide,btnH,sun,'again',another,phone?17.8:22)
    control('copy','复制这句',left+wide+sep,y1-btnH/2,wide,btnH,()=>copyLine(it.text),(d,over)=>{
      tile(0,0,wide,btnH,btnH/2,over?'#D4F5DF':p.color,phone?2.25:2.7,d)
      copyMark(wide*.246,btnH/2,phone?.86:1)
      text('复制这句',wide*.6,btnH/2+1,phone?17.8:22,'center',ink,800,wide*.7,.44)
    })
    const rowY=head+rest*.942,space=phone?116:175
    function link(key,label,mark,index,action,active=true){
      const center=mid+(index-1)*space
      const half=phone?53:73
      function caption(){
        c.globalAlpha=active?1:.38
        if(mark==='persons')smile(half-31,21,phone?9:10,.22)
        else icon(mark,half-(phone?32:38),21,phone?.72:.845)
        text(label,half+(phone?10:11),22,phone?15:17.6,'center',ink,750,half*1.49,.29)
        c.globalAlpha=1
      }
      if(active)control(key,label,center-half,rowY-21,half*2,42,action,caption)
      else {enter(center-half,rowY-21);caption();leave()}
    }
    link('prevGift','上一句','prev',0,()=>{position--;activateGift('tap')},position>0)
    link('newTopic','换场景','dice',1,swapTopic)
    link('newPerson','换个人','persons',2,homePage)
    for(let k of [-1,1])seg(mid+space/2*k,rowY-8,mid+space/2*k,rowY+8,'#CBB495',1.5)
  }
  function selfMenu(){
    const rest=base-head
    const hero=phone?Math.max(134,rest*.265):rest*.273
    const start=head+hero
    const footer=phone?Math.max(67,rest*.12):Math.max(82,rest*.137)
    const space=(rest-hero-footer)/5
    const gap=phone?11:15
    const ht=space-gap
    const width=phone?174:437
    const pad=phone?14:53
    if(phone){
      const ty=head+hero*.255
      title('今天怎么啦？',198,ty,Math.min(42,hero*.265))
      shine(39,ty+12,11,sun,-.1);shine(352,ty-8,9,'#FF9686',.1)
      const size=Math.min(.418,hero/384)
      ;[2,4,0,1,3].forEach((i,k)=>{
        actor(i,46+k*74,start-hero*.237+(k===2?-6:0),k===2?size*1.15:size,now,9,(k-2)*.128)
      })
      star(18,start-hero*.42,6,sun,.21,1.45); shine(372,start-hero*.35,6,sun,.21,1.55)
    }else{
      const unit=Math.min(1.04,hero/168)
      const ty=head+hero*.43
      title('今天怎么啦？',504,ty,Math.min(74,hero*.43))
      // 五名搭子从问题两边探头，左右造型互相呼应。
      actor(2,77,start-hero*.42,.712*unit,now,9,-.34)
      actor(0,201,start-hero*.475,.871*unit,now,9,.15)
      actor(4,856,head+hero*.23,.486*unit,now,9,.19)
      actor(1,773,start-hero*.42,.743*unit,now,9,-.16)
      actor(3,927,start-hero*.39,.709*unit,now,9,.23)
      bolt(51,head+hero*.119,.82,-.18);shine(146,head+11,10,sun,.18)
      shine(280,start-34,11,'#FF847A',.2);star(964,head+30,12,sun,.24)
      shine(735,head+hero*.2,13,sun,.22)
      rays(289,ty-30,.75,.3)
    }
    for(let i=0;i<10;i++){
      const row=Math.floor(i/2)
      const [full,short,,,color]=scenes[i]
      const x=i%2?W-pad-width:pad, y=start+row*space
      control('s'+i,full,x,y,width,ht,()=>choose(i),(d,over)=>{
        tile(0,0,width,ht,phone?15:20,over?'#FFF197':color,phone?2.2:2.8,d+1)
        mood(i,phone?23:44,ht/2,Math.min(phone?.72:1.05,ht/61),i%2?.09:-.09)
        text(phone?short:full,phone?45:84,ht/2+1,phone?14.7:22,'left',ink,800,phone?106:305,phone?.34:.55)
        icon('next',width-(phone?14:29),ht/2,phone?.72:1.08)
      })
    }
    const h=phone?46:56,w=phone?186:234
    const last=base-footer/2-gap*.2
    pill('random','随机夸我一句',W/2-w/2,last-h/2,w,h,sun,'dice',()=>{scene=Math.floor(Math.random()*scenes.length);play(Math.floor(Math.random()*cast.length))},phone?18:21)
    rays(W/2-w/2-17,last,.73,.02);rays(W/2+w/2+17,last,.73,Math.PI)
  }
  function sceneTag(cy){
    const fs=phone?16:22,str=phone?scenes[scene][1]:scenes[scene][0]
    const w=fs*str.length+fs*2.1
    mood(scene,W/2-w/2+fs,cy,phone?.67:.88)
    text(str,W/2+fs,cy+1,fs,'center',ink,800,w-18,.48)
  }
  function choosePage(){
    const rest=base-head
    const ty=head+rest*(phone?.115:.159)
    sceneTag(head+(phone?16:32))
    title('谁来夸夸你？',W/2,ty,phone?32:54)
    const y=head+rest*(phone?.215:.315)
    if(!phone){
      shine(265,ty,19);shine(732,ty,16,'#FA9784',.2)
    }
    for(let i=0;i<cast.length;i++){
      const [,name,tag,slogan,color]=cast[i]
      const h=phone?(base-y)/5-12:Math.min(334,rest*.55), w=phone?350:177
      const x=phone?19:21+i*195, yy=phone?y+i*(h+12):y+[28,7,-4,7,28][i]
      control('actor'+i,name+' · '+tag,x,yy,w,h,()=>play(i),(d,over)=>{
        tile(0,0,w,h,phone?20:29,color,phone?2.4:3,d+1)
        if(phone){
          const scale=Math.min(.51,h/175)
          actor(i,56,h/2+1,scale,now,9,(i%2?1:-1)*.1)
          const split=h*.15
          text(name,113,h/2-split,19,'left',ink,900,94,.6)
          const xx=113+name.length*19+10
          box(xx,h/2-split-10,70,21,7,paper,ink,1.6)
          text(tag,xx+35,h/2-split+1,13,'center',ink,800,64,.25)
          text(slogan,113,h/2+split+4,14.5,'left',ink,600,180)
          icon('next',w-23,h/2)
        }else{
          box(40,17,97,31,17,paper,ink,2.2);text(tag,88,34,16,'center',ink,800,82,.3)
          oval(w/2,h*.642,49,6,'rgba(42,26,58,.13)')
          actor(i,w/2,h*.423,Math.min(.816,h/365)*(over?1.058:1),now,9,(i-2)*.07)
          text(name,w/2,h*.771,24,'center',ink,900,w-14,.8)
          text(slogan,w/2,h*.889,16.5,'center',ink,700,w-13,.12)
        }
      })
    }
  }
  function confetti(x,y,age,scale){
    if(age<0||age>1.15)return
    enter(x,y,scale);c.globalAlpha=Math.min(1,(1.15-age)*2.4)
    for(let i=0;i<22;i++){
      const u=(i*37%19)/19,side=i%2?-1:1
      enter(side*(60+(72+u*136)*age),(-320-(i*43%210))*age+538*age*age,.77,i*.8+age*10)
      const color=[coral,sun,'#67D1B4','#A98AE6'][i%4]
      if(i%5===0)star(0,0,9,color,0,2)
      else box(-4,-8,8,16,1.5,color,ink,1.8)
      leave()
    }
    leave()
  }
  function spotlight(x,y,s,i,age){
    enter(x,y,s)
    const color=cast[i][4]
    oval(0,0,105,105,color)
    for(let k=0;k<14;k++){
      enter(0,0,1,k*Math.PI/7+now*.055)
      path('M0 0 L-10 104 Q0 106 10 104 Z','rgba(255,255,255,.36)');leave()
    }
    oval(0,91,66,10,'rgba(34,24,15,.16)')
    star(-102,-70,14,sun,-.3)
    shine(103,-61,16,paper,.1,2.4);shine(-112,30,12,paper)
    bolt(119,43,.8,.27)
    rays(-91,-13,.7)
    actor(i,0,2,1.22,now,age,-.055)
    confetti(0,1,age,1)
    leave()
  }
  function switcher(y){
    const w=phone?64:133, space=phone?73:157, h=phone?65:89
    cast.forEach((item,i)=>{
      const x=W/2+(i-2)*space-w/2
      const selected=current.who===i
      control('switch'+i,item[1]+(selected?'，再夸一句':''),x,y-h/2,w,h,()=>play(i),(d,over)=>{
        tile(0,0,w,h,phone?15:20,selected||over?item[4]:paper,selected?3:phone?1.9:2.3,d)
        actor(i,w/2,h*.36,phone?.275:.4,now,9,.08)
        text(item[1],w/2,h*.797,phone?11.8:16,'center',ink,800,w-5,.27)
        if(selected){
          oval(w-5,4,phone?8:11,phone?8:11,sun,ink,2)
          enter(w-5,4,phone?.7:.95);path('M-5 0 L-1 4 L5 -4',null,ink,2.6);leave()
        }
      },1)
    })
  }
  function show(){
    const {id,who,number,text:line}=current, age=Math.max(0,now-playTime)
    const faved=data.hearts.includes(id)
    const rest=base-head
    const mid=head+rest*.358
    const cx=phone?W/2:692
    const w=phone?346:493
    const h=phone?Math.min(176,rest*.254):Math.min(256,rest*.36)
    const top=phone?head+rest*.081:mid-h/2
    sceneTag(head+rest*(phone?.033:.055))
    if(phone){
      const area=rest*.714-(top-head+h)-53
      spotlight(cx,top+h+area*.537,Math.min(1.09,area/249),who,age)
    }else{
      spotlight(237,mid,Math.min(1.5,rest/463),who,age)
    }
    const left=cx-w/2
    enter(left,top)
    tile(0,0,w,h,phone?23:31,paper,phone?2.6:3.2,5)
    if(phone){
      enter(w*.49,h)
      path('M-20 3 L-4 26 L20 3',ink,ink,3)
      path('M-22 -2 L-6 21 L18 -2',paper,ink,2.6)
      seg(-21,-3,17,-3,paper,5);leave()
    }else{
      enter(0,h*.58)
      path('M2 -24 L-37 16 L2 16',ink,ink,3)
      path('M1 -26 L-38 11 L2 11',paper,ink,3)
      seg(2,-24,2,10,paper,4);leave()
    }
    const padx=phone?18:31
    const fs=phone?13.5:17
    const tag=cast[who][1], tw=tag.length*fs+24
    const tagY=phone?22:36
    box(padx,tagY-fs*.92,tw,fs*1.84,9,cast[who][4],ink,1.9)
    text(tag,padx+tw/2,tagY+1,fs,'center',ink,800,tw-11,.36)
    text('本轮 '+number+' / 50',w-padx,tagY+1,fs,'right','#61566C',700)
    const start=tagY*1.93
    lineText(line,w/2,(start+h)/2-2,phone?19.6:27,w-padx*2,Math.min((h-start-3)/3,phone?29:42),'center',3)
    leave()
    const aY=phone?head+rest*.774:top+h+rest*.192
    const btn=phone?202:273, ht=phone?49:60
    const startX=cx-(phone?164:224)
    pill('again','再夸我一句！',startX,aY-ht/2,btn,ht,sun,'again',()=>play(who),phone?19:24)
    const fw=phone?111:151
    const fx=startX+btn+(phone?14:20)
    control('favorite',faved?'取消收藏':'收藏这句',fx,aY-ht/2,fw,ht,()=>fav(id),(d,over)=>{
      tile(0,0,fw,ht,ht/2,faved?'#FFDBDE':paper,phone?2.3:2.7,d)
      icon('hearts',fw*.234,ht/2,phone?.87:1.08,faved?coral:paper)
      text(faved?'已收藏':'收藏',fw*.626,ht/2+1,phone?16:20,'center',ink,800,fw*.54,.37)
    })
    speakRow(current,cx,phone?aY-55:top+h+rest*.085)
    const sy=base-(phone?35:50)
    const guideY=(aY+ht/2+sy-(phone?32.5:44.5))/2
    const midX=W/2
    if(sy-(phone?32.5:44.5)-(aY+ht/2)>32){
      for(const side of [-1,1]){
        seg(midX+side*44,guideY,midX+side*(phone?89:118),guideY,'#BDA993',1.4)
        oval(midX+side*44,guideY,2,2,'#BDA993')
      }
      text('换个搭子',midX,guideY+1,phone?13:15,'center','#715C5B',700)
    }
    switcher(sy)
  }
  function turnPage(n){
    if(n<2)return
    const y=base-24
    circle('prev','上一页',W/2-82,y,39,'prev',()=>{page=(page+n-1)%n})
    text((page+1)+' / '+n,W/2,y+1,17)
    circle('next','下一页',W/2+82,y,39,'next',()=>{page=(page+1)%n})
  }
  function collection(){
    const favs=screen==='hearts'
    const ty=head+(phone?30:44)
    title(favs?'收藏夹':'荣誉墙',W/2,ty,phone?30:42)
    const top=ty+(phone?37:51)
    let y
    if(favs){
      const labels=['全部',...people.map(p=>p.name),'自己']
      const cols=phone?4:8,space=phone?91:110,ht=phone?31:38
      labels.forEach((label,i)=>{
        const selected=i===filter+1
        const xx=W/2+((i%cols)-(cols-1)/2)*space
        const yy=top+Math.floor(i/cols)*40
        const width=space-(phone?9:11)
        control('filter'+i,'筛选'+label,xx-width/2,yy,width,ht,()=>{filter=i-1;page=0},(d,over)=>{
          tile(0,0,width,ht,ht/2,selected?sun:over?'#FFF0B1':paper,phone?1.85:2.2,d*.63)
          text(label,width/2,ht/2+1,phone?14.5:17,'center',ink,750,width-8,.3)
        },1.5)
      })
      y=top+(phone?90:62)
    }else{
      const both=['夸人勋章 '+data.medals.length+'/6','自夸奖状 '+data.awards.length+'/10']
      const width=phone?156:205,ht=phone?36:43
      both.forEach((label,k)=>{
        const left=W/2+(k?9:-width-9)
        pill('gallery'+k,label,left,top,width,ht,k===gallery?sun:paper,null,()=>{gallery=k;page=0},phone?15:18)
      })
      y=top+(phone?56:68)
    }
    const free=base-y
    if(favs){
      const ids=filter<0?data.hearts:data.hearts.filter(id=>{
        const it=model.entry(id)
        return filter===6?it.person===undefined:it.person===filter
      })
      if(!ids.length){
        const cy=y+free*.307
        if(people[filter])portraitBadge(filter,W/2,cy,phone?.99:1.2)
        else actor(3,W/2,cy,phone?1.02:1.23,now,9,-.09)
        heart(W/2+(phone?71:89),cy-62,14,coral,2.2)
        const dest=filter<0?'挑个人夸夸':filter===6?'夸夸自己':'去夸'+people[filter].name
        text('这里还没有收藏的夸夸',W/2,y+free*.59,phone?19:24,'center',ink,800,360,.52)
        text('遇到喜欢的那一句，点爱心就能收下。',W/2,y+free*.69,phone?15:17,'center','#5B5165',600)
        pill('emptyHome',dest,W/2-91,y+free*.81,182,48,sun,'hearts',()=>{
          homePage()
          if(filter===6)go('self')
          else if(filter>=0)roleMenu(filter)
        },18)
        return
      }
      const rows=free<456?2:3
      const batch=phone?rows:rows*2,pages=Math.ceil(ids.length/batch)
      page=Math.min(page,pages-1)
      const dh=Math.min((free-(pages>1?54:0))/rows,phone?162:180),w=phone?352:448
      ids.slice(page*batch,page*batch+batch).forEach((id,k)=>{
        const it=model.entry(id),i=it.who,p=people[it.person]
        const x=phone?18:36+k%2*478,yy=y+(phone?k:Math.floor(k/2))*dh
        const height=dh-13
        tile(x,yy,w,height,18,paper,2.3,3)
        const lineY=yy+(phone?24:27)
        if(p)portrait(it.person,x+28,lineY,.267,now)
        else actor(i,x+30,lineY,.242,now)
        const label=p?'夸'+p.name+' · '+p.topics[it.topic]:cast[i][1]+' · '+scenes[it.scene][1]
        text(label,x+52,lineY+1,phone?13:16,'left','#6D527B',700,w-195,.32)
        lineText(it.text,x+19,yy+height/2+18,phone?16.4:18,w-38,Math.min(28,(height-43)/3),'left',3)
        control('speak'+id,(reading===id?'停止朗读 ':'朗读 ')+it.text,x+w-141,yy+1,44,46,()=>speak(it),()=>{
          speaker(22,22,reading===id,.86)
        })
        control('copy'+id,'复制 '+it.text,x+w-96,yy+1,44,46,()=>copyLine(it.text),()=>copyMark(22,22,.81))
        control('del'+id,'取消收藏 '+it.text,x+w-51,yy+1,46,46,()=>fav(id),()=>icon('hearts',23,23,.96))
      })
      turnPage(pages)
    }else if(gallery===0){
      const cols=phone?2:3,dh=Math.min(phone?193:245,free/(6/cols)),width=phone?171:262
      people.forEach((p,i)=>{
        const x=W/2+(i%cols-(cols-1)/2)*(width+(phone?17:23))-width/2
        const yy=y+Math.floor(i/cols)*dh
        const got=data.medals.includes(i)
        const h=dh-(phone?13:19)
        control('medal'+i,got?p.medal:'解锁夸'+p.name+'勋章',x,yy,width,h,()=>{detail=10+i},(d)=>{
          tile(0,0,width,h,18,got?p.color:paper,2.25,d)
          portrait(i,width/2,h*.40,Math.min(.95,h/219),now,9,-.05)
          if(!got)box(2,2,width-4,h-4,16,'rgba(255,254,248,.62)')
          if(!got)icon('lock',width-21,20,.65)
          else icon('awards',width-23,24,.94)
          text(got?p.medal:'夸'+p.name,width/2,h*.827,phone?15:19,'center',ink,800,width-12,.35)
        })
      })
    }else{
      const cols=phone?2:5,w=phone?173:169,h=Math.min(phone?125:218,free/(10/cols)-12)
      scenes.forEach((it,i)=>{
        const x=phone?15+i%2*186:36+(i%5)*189,yy=y+Math.floor(i/cols)*(h+12)
        const unlocked=data.awards.includes(i)
        control('cert'+i,unlocked?it[2]:it[1]+'，未解锁',x,yy,w,h,()=>{detail=i},(d)=>{
          tile(0,0,w,h,16,unlocked?it[4]:'#FFFEF6',2.1,d)
          const mid=h*(phone?.35:.4)
          if(unlocked){mood(i,w/2,mid,Math.min(1.8,h/83));shine(w*.72,mid-6,7)}
          else{c.globalAlpha=.57; icon('lock',w/2,mid,phone?.88:1.42);c.globalAlpha=1}
          text(unlocked?it[2]:it[1],w/2,h*(phone?.75:.735),phone?13.4:15,'center',unlocked?ink:'#766D7C',800,w-12,.22)
        })
      })
    }
  }
  function certificate(){
    const i=detail,p=people[i-10],it=scenes[i]
    const unlocked=p?data.medals.includes(i-10):data.awards.includes(i)
    const w=phone?336:465,h=phone?401:462,x=(W-w)/2,y=head+(base-head-h)/2
    hot=[]
    control('dismiss','关闭奖状',-X/Z,-Y/Z,ww/Z,hh/Z,back,()=>{})
    c.fillStyle='rgba(38,26,48,.46)';c.fillRect(-X/Z-1,-Y/Z-1,ww/Z+2,hh/Z+2)
    tile(x,y,w,h,26,paper,3,6)
    box(x+11,y+11,w-22,h-22,19,null,unlocked?'#F2B328':'#C6BDCF',3.8)
    circle('close','关闭窗口',x+w-10,y+9,37,'close',back)
    const mid=W/2
    text(unlocked?p?'夸  人  勋  章':'荣  誉  证  书':'待解锁的荣誉',mid,y+h*.126,22,'center',ink,900,280,.8)
    if(p&&unlocked){
      portraitBadge(i-10,mid,y+h*.305,.79)
      icon('awards',mid+49,y+h*.36,1.52)
    }else if(unlocked){icon('awards',mid,y+h*.314,2.91);shine(mid+61,y+h*.26,12);shine(mid-68,y+h*.31,13)}
    else icon('lock',mid,y+h*.31,2.59)
    text(p?p.medal:it[2],mid,y+h*.497,phone?23:30,'center',ink,900,w-50,.77)
    const reward=p?'「夸'+p.name+'」首次抽取达成！有些喜欢，值得说给对方听。':it[3]
    const hint=p?'在「夸'+p.name+'」里抽一句夸夸，就能获得这枚勋章。':'在「'+it[1]+'」里获得一句夸夸，就能领到这张奖状。'
    lineText(unlocked?reward:hint,mid,y+h*.653,phone?16:19,w-72,27,'center',3)
    pill('redeem',unlocked?p?'再去夸一夸':'再去听夸夸':'去解锁',mid-97,y+h*.779,194,49,p?p.color:it[4],'awards',()=>{
      homePage()
      if(p)roleMenu(i-10)
      else {go('self');choose(i)}
    },17)
  }
  function homePage(){hush();history=[];screen='home';detail=null;page=0;toast=null}
  function draw(){
    if(!ww)return
    hot=[]
    c.save();c.scale(dpr,dpr);c.translate(X,Y);c.scale(Z,Z)
    c.lineCap='round';c.lineJoin='round'
    background()
    bar()
    if(screen==='home')indexPage()
    else if(screen==='topics')topicsPage()
    else if(screen==='gift')giftPage()
    else if(screen==='self')selfMenu()
    else if(screen==='choose')choosePage()
    else if(screen==='show')show()
    else collection()
    if(detail!==null)certificate()
    if(pickingVoice)voicePicker()
    if(toast&&now<toast.until){
      const y=head+(phone?18:26),w=Math.min(W-18,toast.msg.length*(phone?15:18)+44)
      box((W-w)/2,y-19,w,38,20,ink)
      text(toast.msg,W/2,y+1,phone?14:17,'center',paper,700,w-24)
    }
    c.restore()
    if(platform.regions)platform.regions(hot.map(b=>({id:b.key,label:b.label,x:X+b.x*Z,y:Y+b.y*Z,w:b.w*Z,h:b.h*Z})))
  }
  function hit(px,py){
    const x=(px-X)/Z,y=(py-Y)/Z
    for(let i=hot.length-1;i>=0;i--){
      const b=hot[i]
      if(x>=b.x&&y>=b.y&&x<=b.x+b.w&&y<=b.y+b.h)return b.key
    }
    return ''
  }
  function select(key){
    const target=hot.find(b=>b.key===key)
    if(screen==='hearts'&&key!=='volume'&&!key.startsWith('speak')&&!key.startsWith('copy'))hush()
    if(!target)return
    if(key==='hearts'||key==='awards'){
      if(screen===key){back();draw();return}
      if(screen==='hearts'||screen==='awards')back()
    }
    hover='';press='';target.action();draw()
  }
  function input(type,x,y){
    const key=hit(x,y)
    if(type==='down')press=key
    if(type==='move'){
      if(press&&key!==press)press=''
      if(key===hover)return !!key
      hover=key
    }
    if(type==='cancel'){hover='';press=''}
    if(type==='up'){
      const same=key&&press===key
      press=''
      if(same){select(key);return !!key}
    }
    draw();return !!key
  }
  function tick(t){
    now=t
    draw()
  }
  return {hush,resize,input,select,tick,back:()=>{back();draw()}}
}
module.exports={createGame}
