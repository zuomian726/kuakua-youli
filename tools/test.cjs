// 在项目根目录运行 node tools/test.cjs，无需安装依赖或连接微信账号。
'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const {createHash} = require('node:crypto')
const path = require('node:path')
const dir = '../Kuakua-WeChat/'
require(dir+'voice-bank').setLoader(name=>fs.readFileSync(path.resolve(__dirname,dir,'audio',name+'.bin')))
const {cast, scenes} = require(dir+'content')
const people = require(dir+'recipients')
const lines = require(dir+'lines')
const gifts = require(dir+'gifts')
const {createModel} = require(dir+'model')
const {createGame} = require(dir+'stage')
const voice = require(dir+'voice')

assert.equal(cast.length, 5)
assert.equal(scenes.length, 10)
assert.deepEqual(people.map(p=>p.key), ['wife','husband','kid','boss','coworker','teacher'])
for (const p of people) {
  assert.equal(new Set(p.topics).size, 10)
  assert.equal(p.icons.length, 10)
}
for (const [bank, count] of [[lines,5],[gifts,6]]) {
  assert.equal(bank.length, count)
  for (const byRole of bank) {
    assert.equal(byRole.length, 10)
    for (const group of byRole) {
      assert.equal(group.length, 50)
      for (const t of group) {
        assert(t && t.trim()===t && !/[\r\n]/.test(t))
        assert(Array.from(t).length <= (bank===gifts?35:44), t)
      }
    }
  }
}
const giftTexts = new Set(gifts.flat(2))
assert.equal(giftTexts.size, 3000)
assert.equal(new Set([...lines.flat(2), ...giftTexts]).size, 5500)
console.log('通过 2500 句自夸和 3000 句送夸夸的角色、场景、长度及全量去重检查')

const key = 'kuakua.youli.v1'
function memory(initial) {
  let raw=JSON.stringify(initial) || ''
  return {
    get(k){ assert.equal(k,key); return raw },
    set(k,v){ assert.equal(k,key); raw=v },
    read(){ return JSON.parse(raw) }
  }
}
function prng(seed) {
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296}
}
function selfTest() {
  const store=memory(), random=prng(103)
  let model=createModel(store,random), visited=new Set(), awards=0
  const latest={}
  for (let turn=0;turn<101;turn++) {
    for (let who=0;who<5;who++) {
      for (let scene=0;scene<10;scene++) {
        if (turn===6 || (who===1 && scene===3)) model=createModel(store,random)
        const q=model.draw(scene,who), group=scene*5+who
        assert.equal(q.who,who)
        assert.equal(q.scene,scene)
        assert.equal(Math.floor(q.id/50),group)
        assert.notEqual(q.id,latest[group])
        assert.equal(q.number,turn%50+1)
        assert.equal(q.award,turn===0 && who===0)
        awards+=Number(q.award)
        assert.equal(q.text,lines[who][scene][q.id%50])
        assert.equal(model.entry(q.id).text,q.text)
        latest[group]=q.id
        assert(!visited.has(q.id))
        visited.add(q.id)
        if (turn===0) assert(model.heart(q.id))
      }
    }
    if (turn%50===49) {assert.equal(visited.size,2500);visited.clear()}
  }
  assert.equal(awards,10)
  assert.equal(model.data.awards.length,10)
  assert.equal(model.data.hearts.length,50)
  assert.equal(model.data.medals.length,0)
  model.volume()
  assert(createModel(store).data.mute)
  assert(!model.heart(model.data.hearts[0]))
  assert.equal(createModel(store).data.hearts.length,49)
  console.log('通过 5050 次自夸抽取、跨轮防连抽、断点恢复、10 张奖状、收藏与静音测试')
}
function migrationTest() {
  // 按旧版格式构造存档，最后一组最后一条仍须对应原来的角色和情境。
  const v1={mute:true,hearts:[0,149,2499],awards:[9,2],bags:{49:{last:49,rest:[13,27]}}}
  const store=memory(v1)
  let m=createModel(store)
  assert.deepEqual(m.data.hearts,v1.hearts)
  assert.deepEqual(m.data.awards,v1.awards)
  assert.deepEqual(m.data.medals,[])
  assert.equal(m.data.lastGift,null)
  assert.equal(m.entry(2499).text,lines[4][9][49])
  assert.equal(m.entry(2500).text,gifts[0][0][0])
  assert.equal(m.entry(5499).text,gifts[5][9][49])
  const item=m.drawGift(5,9)
  assert(m.heart(item.id))
  m=createModel(store)
  assert(m.data.mute)
  assert.deepEqual(m.data.hearts,[item.id,...v1.hearts])
  assert.deepEqual(m.data.awards,v1.awards)
  assert.deepEqual(m.data.medals,[5])
  assert.equal(m.data.lastGift,109)
  assert.equal(m.draw(9,4).id,2477)
  assert.equal(m.drawGift(5,9).number,2)
  assert(!m.heart(item.id))
  assert.deepEqual(store.read().hearts,v1.hearts)

  m=createModel({get(){return '{notJson'},set(){throw new Error('storage full')}})
  assert.equal(m.draw(0,0).number,1)
  assert.equal(m.drawGift(5,9).number,1)
  assert(!m.saved())
  m=createModel(memory({hearts:[1,1,-1,2500,5499,5500,'3'],awards:[3,12,3],medals:[2,2,-1,6],
    lastGift:49,bags:{0:{last:5,rest:[5,2,2,-1,50,'s']},50:{last:8,rest:[2,2,8,50,null]}}}))
  assert.deepEqual(m.data.hearts,[1,2500,5499])
  assert.deepEqual(m.data.awards,[3])
  assert.deepEqual(m.data.medals,[2])
  assert.equal(m.data.lastGift,null)
  assert.equal(m.draw(0,0).id,2)
  assert.equal(m.drawGift(0,0).id,2502)
  console.log('通过旧版存档升级、新旧收藏共存、非法数据修复与写入失败检查')
}
function testGifts(kind,owner=-1) {
  const store=memory(), random=prng(432+owner)
  let m=createModel(store,random), previous, rounds=0
  const groups=owner<0?60:10, size=groups*50
  const seen=new Set(), medals=new Set(), latest=Array(60)
  const count=Array.from({length:60},(_,g)=>owner<0||Math.floor(g/10)===owner?0:50)
  for(let j=0;j<=size*2;j++){
    if(j%97===1 || j%size===1 || j%size===size-1 || j%size===0) m=createModel(store,random)
    if(j%size===0){seen.clear();count.fill(0,owner<0?0:owner*10,owner<0?60:owner*10+10)}
    // 混抽先用指定场景抽完一组，再用两种随机方式消费同一份剩余进度。
    const before=j%size
    const mixed=kind==='mixed' && j<size
    let q
    if(kind==='topic') q=m.drawGift(Math.floor(before/500),Math.floor(before/50)%10)
    else if(mixed&&before<50) q=m.drawGift(0,0)
    else if(mixed&&before<125) q=m.drawGift(0)
    else q=m.drawGift(owner)
    const {id,person,topic,number,text}=q, group=person*10+topic
    if(owner>=0)assert.equal(person,owner)
    if(kind==='topic')assert.equal(group,Math.floor(before/50))
    if(mixed&&before<125)assert.equal(person,0)
    if(mixed&&before<50)assert.equal(topic,0)
    if(mixed&&before>=50)assert.notEqual(group,0)
    if(kind==='person'&&before>0&&count.some((n,k)=>k!==previous.group&&n<50))
      assert.notEqual(topic,previous.topic)
    if(kind==='global'&&before>0&&count.some((n,k)=>Math.floor(k/10)!==previous.person&&n<50))
      assert.notEqual(person,previous.person)
    assert.equal(Math.floor(id/50),50+group)
    assert.equal(m.data.lastGift,group+50)
    assert.equal(m.entry(id).text,gifts[person][topic][id%50])
    assert.equal(text,m.entry(id).text)
    assert.equal(number,++count[group],kind+' 第 '+(j+1)+' 抽，组 '+group+' 进度异常')
    assert.equal(q.award,!medals.has(person))
    medals.add(person)
    assert.notEqual(latest[group],id)
    assert(!seen.has(id),kind+' 重复编号 '+id)
    seen.add(id)
    latest[group]=id
    previous={person,topic,group}
    if(before===size-1){
      assert.equal(seen.size,size)
      assert(count.every(n=>n===50))
      rounds++
    }
  }
  assert.equal(rounds,2)
  assert.equal(medals.size,groups/10)
  assert.deepEqual(new Set(store.read().medals),medals)
  assert.equal(m.data.awards.length,0)
}
selfTest()
migrationTest()
testGifts('global')
for(let i=0;i<6;i++)testGifts('person',i)
testGifts('topic')
testGifts('mixed')
// 固定乱数使洗牌后的首张恰好与旧轮末张冲突，覆盖主动避重分支。
for(const draw of [m=>m.draw(0,0),m=>m.drawGift(0,0)]){
  const m=createModel(memory(),()=>0)
  const last=draw(m)
  m.data.bags[Math.floor(last.id/50)].rest=[]
  assert.notEqual(draw(m).id,last.id)
}
console.log('通过全员随机、六人各自随机、60 个指定场景、混合进度各两轮及第 3 轮首抽检查')

// 等宽汉字 Canvas 替身。记录正文真实调用位置，不依赖浏览器、微信或第三方库。
function context(){
  const stack=[], items=[]
  let matrix=[1,0,0,1,0,0]
  const size=()=>parseFloat(c.font.split(' ')[1])
  const measure=s=>size()*Array.from(s).length
  const c={
    save(){stack.push([matrix.slice(),this.font])},
    restore(){[matrix,this.font]=stack.pop()},
    translate(x,y){matrix[4]+=matrix[0]*x+matrix[2]*y;matrix[5]+=matrix[1]*x+matrix[3]*y},
    scale(x,y){matrix[0]*=x;matrix[1]*=x;matrix[2]*=y;matrix[3]*=y},
    rotate(r){
      const [a,b,u,v]=matrix, s=Math.sin(r), z=Math.cos(r)
      matrix[0]=a*z+u*s;matrix[1]=b*z+v*s;matrix[2]=-a*s+u*z;matrix[3]=-b*s+v*z
    },
    beginPath(){},closePath(){},fillRect(){},stroke(){},fill(){},quadraticCurveTo(){},
    bezierCurveTo(){},arc(){},lineTo(){},moveTo(){},strokeText(){},
    measureText(s){return {width:measure(s)}},
    fillText(s){items.push([s,matrix[4],matrix[5],measure(s)*matrix[0],size()*matrix[3]])},
    items:()=>items,clear(){items.length=0},balanced(){assert.equal(stack.length,0)}
  }
  return c
}
const views=[
  {width:320,height:568,top:20,menu:{bottom:56}},
  {width:390,height:844,top:47,bottom:34,menu:{bottom:85}},
  {width:1280,height:720}
]
function stage(view,store=memory()){
  const c=context(), canvas={getContext:()=>c}
  const snd=[], clipboard=[], reads=[], uiState={allow:true,active:null,stops:0}
  let regions=[], last=''
  const ui=createGame(canvas,{
    get:store.get,set:store.set,
    sound:n=>snd.push(n),regions:r=>regions=r,
    announce:msg=>last=msg,
    read(it,mode,done){
      const event={id:it.id,text:it.text,mode,done}
      uiState.active=event
      reads.push(event)
    },
    stopReading(){uiState.stops++;uiState.active=null},
    copy:(s,done)=>{if(uiState.allow)clipboard.push(s); done(uiState.allow)}
  })
  ui.resize(view)
  function box(id){
    const b=regions.find(b=>b.id===id)
    assert(b,'缺少控件 '+id+'，当前可用 '+regions.map(q=>q.id).join(','))
    return b
  }
  function tap(id){
    const b=box(id)
    const x=b.x+b.w/2, y=b.y+b.h/2
    assert(x>0&&x<view.width&&y>0&&y<view.height,id+' 的可点击区域在屏幕外')
    ui.input('down',x,y)
    c.clear()
    assert(ui.input('up',x,y),'未命中 '+id)
    c.balanced()
  }
  const has=id=>regions.some(b=>b.id===id)
  const ids=re=>regions.filter(b=>re.test(b.id)).map(b=>b.id)
  const text=s=>c.items().some(row=>row[0]===s)
  return {c,ui,store,snd,reads,clipboard,uiState,has,ids,box,tap,text,last:()=>last}
}
function verifyText(copy,v){
  const body=copy.map(x=>x[0]).join('')
  assert(copy.length>=1&&copy.length<=3,body)
  for (const [str,x,y,w,h] of copy){
    assert(Number.isFinite(y)&&y-h/2>0&&y+h/2<v.height,body)
    assert(x-w/2>0&&x+w/2<v.width,body)
    assert(h>12,body)
    assert(!/^[，。？！；、：》」）”]/.test(str),str)
    assert(!/[「（“《]$/.test(str),str)
  }
  return body
}
function layoutTest(){
  let oldCount=0, newCount=0
  for (const v of views){
    const {c,tap,box,last}=stage(v)
    tap('self')
    for(let s=0;s<10;s++){
      tap('s'+s)
      for(let a=0;a<5;a++){
        const bag=new Set(lines[a][s])
        for(let k=0;k<50;k++){
          tap(k===0?'actor'+a:'again')
          const rows=c.items()
          const tag=rows.findIndex(x=>x[0]==='本轮 '+(k+1)+' / 50')
          const end=rows.findIndex(x=>x[0]==='再夸我一句！')
          assert(tag>=0 && end>tag)
          const body=verifyText(rows.slice(tag+1,end),v)
          assert(bag.delete(body),body)
          assert(last().endsWith(body))
          oldCount++
        }
        assert.equal(bag.size,0)
        tap('back')
      }
      tap('back')
    }
    tap('back')
    for(let p=0;p<6;p++){
      tap('person'+p)
      for(let t=0;t<10;t++){
        const bag=new Set(gifts[p][t])
        assert.equal(box('topic'+t).label,people[p].topics[t])
        for(let k=0;k<50;k++){
          tap(k===0?'topic'+t:'nextGift')
          const rows=c.items()
          const end=rows.findIndex(x=>x[0]==='本轮 '+(k+1)+' / 50')
          const tag=rows.findIndex(x=>x[0]===people[p].topics[t])
          assert(tag>=0&&end>tag)
          const body=verifyText(rows.slice(tag+1,end),v)
          assert(bag.delete(body),body)
          assert(last().endsWith(body))
          newCount++
        }
        assert.equal(bag.size,0)
        tap('back')
      }
      tap('back')
    }
  }
  assert.equal(oldCount,7500)
  assert.equal(newCount,9000)
  console.log('通过 320×568、390×844、1280×720 三个尺寸的 '+oldCount+' 次自夸及 '+newCount+' 次送夸夸全文与排版检查')
}
layoutTest()

function giftFlow(view){
  const s=stage(view)
  const {tap,store,text,box,clipboard,uiState,has,last}=s
  tap('anyone')
  assert(text('全员随机'))
  const meta=store.read(), g=meta.lastGift
  const first=gifts[Math.floor((g-50)/10)][g%10][meta.bags[g].last]
  assert(last().endsWith(first))
  assert(!has('prevGift'))
  tap('nextGift')
  const second=last()
  assert(!second.endsWith(first))
  const saved=store.read()
  const p=Math.floor((saved.lastGift-50)/10)
  assert.notEqual(p,Math.floor((g-50)/10))
  tap('prevGift')
  assert.equal(box('nextGift').label,'下一句')
  assert(last().endsWith(first))
  tap('copy')
  assert.equal(clipboard.at(-1),first)
  assert(text('已复制，可以去粘贴啦！'))
  tap('nextGift')
  assert.equal(last(),second)
  assert.deepEqual(store.read(),saved,'前后回看不应消耗进度')
  uiState.allow=false
  tap('copy')
  assert.equal(clipboard.length,1)
  assert(text('复制受限，请手动复制这句话'))
  tap('newTopic')
  assert.equal(box('topic0').label,people[p].topics[0])
  tap('personRandom')
  assert(text('场景随机'))
  assert.equal(Math.floor((store.read().lastGift-50)/10),p)
  tap('newPerson')
  assert(has('anyone'))
  tap('awards')
  const locked=people.findIndex((_,i)=>!store.read().medals.includes(i))
  assert(locked>=0)
  tap('medal'+locked)
  assert(text('待解锁的荣誉'))
  tap('redeem')
  assert.equal(box('topic1').label,people[locked].topics[1])
  tap('back')
  for(let i=0;i<6;i++){
    tap('person'+i)
    tap('topic9')
    // 收藏按钮应在纸张内，与当前场景标签同一行，不能用纸张内相对坐标做全局命中。
    const b=box('giftHeart'), tag=s.c.items().find(row=>row[0]===people[i].topics[9])
    assert(tag && Math.abs(b.y+b.h/2-tag[2])<b.h/2 && b.x>tag[1], '收藏按钮未对齐当前卡片')
    tap('giftHeart')
    assert.equal(box('giftHeart').label,'取消收藏')
    assert.equal(store.read().hearts.length,i+1)
    tap('newPerson')
  }
  tap('awards')
  assert(text('夸人勋章 6/6'))
  for(let i=0;i<6;i++){
    assert.equal(box('medal'+i).label,people[i].medal)
    tap('medal'+i)
    assert(text(people[i].medal))
    assert.equal(box('redeem').label,'再去夸一夸')
    tap('close')
  }
  tap('gallery1');tap('cert8')
  assert(text('待解锁的荣誉'))
  tap('redeem');tap('actor2')
  assert(text('再夸我一句！'))
  for(let j=0;j<10;j++){tap('favorite');tap('again')}
  assert.equal(store.read().hearts.length,16)
  tap('awards')
  assert(text('自夸奖状 1/10'))
  tap('cert8')
  assert(text(scenes[8][2]))
  tap('close');tap('back')
  tap('volume')
  const before=s.snd.length
  tap('switch4')
  assert.equal(s.snd.length,before)
  tap('volume');tap('again')
  assert.equal(s.snd.at(-1),'lens')
  tap('back');tap('back')
  tap('random')
  assert(text('再夸我一句！'),'自夸随机应直接展示一句台词')
  // 重开程序后验证全部、六个分类和自己的收藏。测试删掉一类的最后一条。
  const f=stage(view,store), savedIds=store.read().hearts
  const model=createModel(store)
  f.tap('hearts')
  function pageIds(){return f.ids(/^del[0-9]+$/).map(id=>Number(id.slice(3)))}
  function checkPages(expected){
    const pages=[...pageIds()]
    while(pages.length<expected.length){
      f.tap('next')
      const ids=pageIds()
      assert(ids.length>0)
      pages.push(...ids)
    }
    assert.deepEqual(pages,expected)
  }
  const firstPage=pageIds()
  f.tap('next');f.tap('prev')
  assert.deepEqual(pageIds(),firstPage)
  checkPages(savedIds)
  for(let i=0;i<=6;i++){
    f.tap('filter'+(i+1))
    const expected=savedIds.filter(id=>i===6?id<2500:model.entry(id).person===i)
    assert.equal(expected.length,i===6?10:1)
    f.tap('copy'+expected[0])
    assert.equal(f.clipboard.at(-1),model.entry(expected[0]).text)
    checkPages(expected)
  }
  f.tap('filter1')
  const del=pageIds()[0]
  f.tap('del'+del)
  assert(!store.read().hearts.includes(del))
  assert(f.has('emptyHome'))
  f.tap('emptyHome')
  assert.equal(f.box('topic2').label,people[0].topics[2])
}
views.forEach(giftFlow)
console.log('通过历史回看、复制与失败提示、换人换场景、勋章奖状、收藏筛选翻页、静音与随机自夸检查')

// 五种声线都要直接试听同一条原文。取消、回看和换声线不能推进抽取进度。
const voiceNames=['尖叫鸡','霸总低音','漏电机器人','自然男声','自然女声']
function checkVoiceMenu(s){
  const {reads,uiState,tap,ids,box,has,store}=s
  const count=reads.length, previous=store.read()
  const wasPlaying=uiState.active, before=uiState.stops
  tap('voice')
  assert.equal(reads.length,count,'打开选声框不能播放')
  assert.equal(uiState.active,null,'打开选声框应停止旧声音')
  if(wasPlaying)assert(uiState.stops>before)
  assert.deepEqual(store.read(),previous)
  assert(has('closeVoice'))
  assert(!has('nextGift')&&!has('again'),'选声弹窗不能穿透到下一句')
  assert.equal(ids(/^pickVoice[0-9]+$/).length,voiceNames.length)
  for(let i=0;i<voiceNames.length;i++){
    const b=box('pickVoice'+i)
    assert(b.label.includes(voiceNames[i]),'声线选项错位 '+b.label)
  }
}
function voiceFlow(view,self){
  const store=memory()
  const s=stage(view,store)
  const {tap,last,reads,uiState}=s
  const enter=t=>{for(const id of (self?['self','s3','actor2']:['person2','topic6']))t.tap(id)}
  const again=self?'again':'nextGift'
  enter(s)
  assert.equal(reads.length,0,'首次进入应默认手动播放')
  const first=last(), data=store.read()
  const group=self?17:76
  const id=group*50+data.bags[group].last
  const expected=createModel(store).entry(id).text
  assert(first.endsWith(expected))
  checkVoiceMenu(s)
  tap('closeVoice')
  assert(s.has('speak'))
  assert.equal(reads.length,0)
  assert.deepEqual(store.read(),data,'未选中声线就关闭，不应修改偏好')
  tap('speak')
  assert.equal(reads.length,1)
  for(const mode of [3,4,0,1,2]){
    const prior=reads.at(-1), length=reads.length
    checkVoiceMenu(s)
    tap('pickVoice'+mode)
    assert.equal(reads.length,length+1,'选择声线应恰好试听一次')
    const event=reads.at(-1)
    assert.equal(event.mode,mode)
    assert.equal(event.id,id)
    assert.equal(event.text,expected)
    assert.equal(uiState.active,event)
    assert.equal(store.read().voice,mode)
    assert.equal(store.read().auto,false)
    assert.deepEqual(store.read().bags,data.bags)
    assert.deepEqual(store.read().medals,data.medals)
    assert.deepEqual(store.read().awards,data.awards)
    assert.equal(createModel(store).data.voice,mode)
    // 上一句取消后延迟到达的结束事件不能截停本次试听。
    prior.done(true)
    assert.equal(uiState.active,event)
    if(s.has('closeVoice'))tap('closeVoice')
    assert.equal(last(),first)
    assert(s.has('speak'))
    if(mode>=3){
      // 在独立副本上实际点播，主存档留给随后同一句换声线的测试。
      const copy=stage(view,memory(store.read()))
      enter(copy)
      assert.equal(copy.reads.length,0)
      copy.tap('speak')
      assert.equal(copy.reads.at(-1).mode,mode,'重开后应使用保存的自然声线')
    }
  }
  checkVoiceMenu(s)
  const natural=self?3:4
  tap('pickVoice'+natural)
  if(s.has('closeVoice'))tap('closeVoice')
  if(uiState.active)tap('speak')
  assert.equal(uiState.active,null)
  tap(self?'favorite':'giftHeart')
  assert.deepEqual(store.read().hearts,[id])
  tap('auto')
  assert(store.read().auto)
  const count=reads.length
  tap(again)
  assert.equal(reads.length,count+1)
  assert.notEqual(reads.at(-1).id,id)
  assert.equal(reads.at(-1).mode,natural)
  assert.equal(store.read().bags[group].rest.length,48)
  if(!self){
    tap('prevGift')
    assert.equal(reads.at(-1).id,id)
    assert.equal(store.read().bags[group].rest.length,48)
  }
  tap('hearts')
  assert.equal(uiState.active,null)
  tap('speak'+id)
  assert.equal(reads.at(-1).id,id)
  assert.equal(reads.at(-1).mode,natural)
  tap('speak'+id)
  assert.equal(uiState.active,null)
  assert.equal(store.read().bags[group].rest.length,48)
  const reloaded=stage(view,store)
  enter(reloaded)
  assert.equal(reloaded.reads.length,1,'重新进入时应按已保存的偏好自动播放')
  assert.equal(reloaded.reads[0].mode,natural)
  reloaded.tap('auto')
  assert.equal(reloaded.uiState.active,null)
  reloaded.tap(again)
  assert.equal(reloaded.reads.length,1,'关闭自动播放后不应继续读下一句')
  assert.equal(store.read().auto,false)
}
for(const view of views){voiceFlow(view,true);voiceFlow(view,false)}
for(const invalid of [5,-2,'3',null])assert.equal(createModel(memory({voice:invalid})).data.voice,-1)
console.log('通过五种声线选择、自然男女声试听、取消、断点恢复、自动朗读、收藏和换声不多抽检查')

// 通过真实 game.js 启动，用同一视口的舞台取得控件中心，向微信事件回调发送触摸。
function wxTest(){
  const c=context(), canvas={getContext:()=>c}
  const db={},callbacks={},audio=new Set(),clipboard=[]
  let refreshed=0,active=true
  let view={windowWidth:390,windowHeight:844,pixelRatio:2,safeArea:{top:47,bottom:810}}
  global.requestAnimationFrame=fn=>{callbacks.frame=fn;return ++refreshed}
  global.cancelAnimationFrame=()=>{active=false}
  global.wx={
    createCanvas:()=>canvas,
    getStorageSync:k=>db[k],setStorageSync:(k,v)=>db[k]=v,
    getWindowInfo:()=>view,getMenuButtonBoundingClientRect:()=>({bottom:81}),
    createInnerAudioContext:()=>({stop(){},play(){audio.add(this.src)}}),
    setClipboardData:({data,success})=>{clipboard.push(data);success()}
  }
  for(const id of ['TouchStart','TouchMove','TouchEnd','TouchCancel','Hide','Show','WindowResize'])
    wx['on'+id]=fn=>callbacks[id]=fn
  const reference=stage({...views[1],menu:{bottom:81}})
  require(dir+'game')
  function tap(id){
    const b=reference.box(id)
    const t={identifier:1,clientX:b.x+b.w/2,clientY:b.y+b.h/2}
    callbacks.TouchStart({touches:[t]})
    c.clear()
    callbacks.TouchEnd({changedTouches:[t],touches:[]})
    c.balanced()
    reference.tap(id)
  }
  const shown=s=>c.items().some(row=>row[0]===s)
  assert.equal(canvas.width,780)
  tap('person5');tap('topic6')
  assert(shown(people[5].topics[6]))
  const user=()=>JSON.parse(db[key])
  const expected=gifts[5][6][user().bags[106].last]
  tap('copy')
  assert.deepEqual(clipboard,[expected])
  assert(shown('已复制，可以去粘贴啦！'))
  tap('giftHeart')
  assert.deepEqual(user().hearts,[5300+user().bags[106].last])
  tap('hearts')
  // 微信端与参照舞台各自抽取，编号可能不同，但收藏栏按钮位置相同。
  tap(reference.ids(/^copy[0-9]+$/)[0])
  assert.deepEqual(clipboard,[expected,expected])
  tap('back')
  wx.setClipboardData=({fail})=>fail()
  tap('copy')
  assert(shown('复制受限，请手动复制这句话'))
  delete wx.setClipboardData
  tap('copy')
  assert(shown('复制受限，请手动复制这句话'))
  tap('newPerson');tap('self');tap('s0')
  assert(shown('颁奖狂魔'))
  tap('actor0')
  assert(shown('再夸我一句！'))
  assert.deepEqual(user().medals,[5])
  assert.deepEqual(user().awards,[0])
  assert(audio.has('audio/trophy.wav')&&audio.has('audio/tap.wav')&&audio.has('audio/save.wav'))
  for (const name of audio) assert(fs.existsSync(path.resolve(__dirname,dir,name)),name)
  // 没有 WebAudio 的环境使用短期本地 WAV，停播、结束和退到后台都要清除。
  let ended,played=0,stopped=0
  const files=new Map()
  wx.env={USER_DATA_PATH:'test-voice'}
  wx.getFileSystemManager=()=>({
    readFileSync(name){
      const buf=fs.readFileSync(path.resolve(__dirname,dir,name))
      return buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength)
    },
    writeFileSync(name,bytes){
      assert.equal(Buffer.from(bytes).toString('ascii',0,4),'RIFF')
      assert(bytes.byteLength>20000)
      files.set(name,bytes)
    },
    unlinkSync(name){files.delete(name)}
  })
  wx.createInnerAudioContext=()=>({
    play(){assert(files.has(this.src));played++},
    stop(){},onEnded(f){ended=f},onError(){},destroy(){stopped++}
  })
  tap('speak');assert.equal(played,1)
  assert(shown('停止朗读'));assert.equal(files.size,1)
  const selfDraw=user().bags[0], current=createModel(memory()).entry(selfDraw.last)
  const stale=ended
  tap('voice')
  assert.equal(played,1)
  assert.equal(files.size,0)
  assert.equal(stopped,1)
  function preview(mode){
    const before=played
    tap('pickVoice'+mode)
    assert.equal(played,before+1)
    assert.equal(user().voice,mode)
    assert.equal(files.size,1)
    assert.deepEqual(user().bags[0],selfDraw)
    const actual=Buffer.from(files.values().next().value)
    const expected=Buffer.from(voice.wav(voice.render(current,mode)))
    assert(actual.equals(expected),'微信 WAV 的声线或对应句子有误')
  }
  preview(3)
  stale();assert.equal(files.size,1)
  ended();assert.equal(files.size,0);assert.equal(stopped,2)
  if(reference.has('closeVoice'))tap('closeVoice')
  tap('voice');assert.equal(played,2)
  preview(4)
  ended()
  assert.equal(files.size,0);assert.equal(stopped,3)
  if(reference.has('closeVoice'))tap('closeVoice')
  tap('voice');tap('closeVoice')
  assert.equal(user().voice,4);assert.equal(played,3)
  tap('auto');assert(user().auto);assert.equal(played,4)
  tap('again');assert.equal(played,5);assert.equal(stopped,4)
  tap('volume');assert.equal(files.size,0);tap('volume')
  // 验证支持 WebAudio 的环境直接播放合成缓冲区。
  let direct=0,stopCount=0,lastBuffer
  wx.createWebAudioContext=()=>({
    state:'running',
    createBuffer(ch,n,rate){
      assert.equal(rate,16000)
      const a=new Float32Array(n)
      return {getChannelData:()=>a}
    },
    createBufferSource(){return {connect(){},start(){
      lastBuffer=this.buffer.getChannelData(0)
      assert(lastBuffer.some(v=>v>.15));direct++
    },stop(){stopCount++},disconnect(){}}}
  })
  tap('again');assert.equal(direct,1)
  const nextDraw=user().bags[0], nextLine=createModel(memory()).entry(nextDraw.last)
  assert.deepEqual(lastBuffer,voice.render(nextLine,4))
  tap('voice')
  assert.equal(stopCount,1);assert.equal(direct,1)
  tap('pickVoice3')
  assert.equal(direct,2);assert.deepEqual(lastBuffer,voice.render(nextLine,3))
  assert.deepEqual(user().bags[0],nextDraw)
  const before=refreshed
  callbacks.Hide()
  assert(!active);assert.equal(stopCount,2)
  callbacks.Show()
  assert.equal(refreshed,before+1)
  view={windowWidth:360,windowHeight:780,pixelRatio:3}
  c.clear()
  callbacks.WindowResize()
  assert.equal(canvas.width,1080)
  assert(shown('再夸我一句！'))
  console.log('通过真实 game.js 入口的微信模拟接口检查，覆盖触摸、复制、存储、音效文件、切后台和屏幕变化')
}
wxTest()

const speechModel=createModel(memory())
const bank=require(dir+'voice-bank')
const syllables=new Set()
for(let id=0;id<5500;id++){
  const it=speechModel.entry(id)
  const keys=voice.score(it)
  assert.equal(keys.filter(k=>k>=0).length,it.text.replace(/[^一-龥]/g,'').length)
  for(const k of keys)if(k>=0)syllables.add(k&1023)
  if(id%50===0){
    const waveforms=new Set()
    for(let mode=0;mode<voiceNames.length;mode++){
      const pcm=voice.render(it,mode)
      assert(pcm.length>16000&&pcm.length<16000*18)
      assert(pcm.some(x=>x>.14)&&pcm.every(x=>isFinite(x)&&Math.abs(x)<=1))
      // 正常配音不应带搞笑声线的前置电子提示音。
      if(mode>=3)assert(pcm.subarray(0,160).every(v=>v===0),'自然声线起始混入提示音')
      const wav=Buffer.from(voice.wav(pcm))
      assert.equal(wav.byteLength,44+pcm.length*2)
      assert.equal(wav.toString('ascii',0,4),'RIFF')
      assert.equal(wav.toString('ascii',8,12),'WAVE')
      assert.equal(wav.readUInt32LE(24),16000)
      assert.equal(wav.readUInt32LE(40),pcm.length*2)
      // 不同时长并非区分声线的必要条件，比较实际可播放的 PCM 数据。
      waveforms.add(createHash('sha256').update(wav.subarray(44)).digest('hex'))
    }
    assert.equal(waveforms.size,voiceNames.length,"存在完全相同的声线波形，台词编号 "+id)
  }
}
for(const n of syllables){
  for(const gender of ['male','female']){
    const sample=bank.bytes(gender,n)
    assert(sample.length>0 && sample.some(v=>v!==0),gender+' 缺少有效音节 '+n)
  }
}
console.log('通过 5500 句语音索引、男女声各 '+syllables.size+' 个音节、110 组各五种声线的波形及微信双播放路径、停止与清理检查')
