'use strict'
const lines = require('./lines')
const gifts = require('./gifts')
const people = require('./recipients')
const { scenes, cast } = require('./content')
const storageKey = 'kuakua.youli.v1'
const count = 50
// 0 至 2499 永久留给初版收藏，新增数据只往后追加。
const oldGroups = scenes.length * cast.length
const perPerson = 10
const groups = oldGroups + people.length*perPerson
const validId = (n,max) => Number.isInteger(n) && n >= 0 && n < max
const ids = (a,max) => Array.isArray(a) ? Array.from(new Set(a.filter(i => validId(i,max)))) : []
function entry(id) {
  const group = Math.floor(id/count)
  if(group>=oldGroups){
    const person=Math.floor((group-oldGroups)/perPerson)
    const topic=(group-oldGroups)%perPerson
    return {person,topic,id,text:gifts[person][topic][id%count]}
  }
  const who = group % cast.length, scene = Math.floor(group/cast.length)
  return {scene, who, id, text:lines[who][scene][id%count]}
}
function createModel(store, rand) {
  rand = rand || Math.random
  let saved = {}
  try { saved = JSON.parse(store.get(storageKey)) || {} } catch(e) {}
  const data = {voice:validId(saved.voice,5)?saved.voice:-1,auto:saved.auto===true,mute:saved.mute === true, awards:ids(saved.awards,scenes.length),
    hearts:ids(saved.hearts,count*groups), medals:ids(saved.medals,people.length),bags:{},
    lastGift:validId(saved.lastGift,groups)&&saved.lastGift>=oldGroups?saved.lastGift:null}
  for(let g=0;g<groups;g++){
    const bag=saved.bags && saved.bags[g]
    if(!bag || !validId(bag.last,count)) continue
    // 随机池换轮时会同时洗好多组。未抽的整副牌也包含上轮最后一句。
    const cards=ids(bag.rest,count)
    const rest=cards.length===count?cards:cards.filter(i=>i!==bag.last)
    data.bags[g]={rest,last:bag.last}
  }
  let stored = true
  function save(){
    try { store.set(storageKey,JSON.stringify(data)); stored=true } catch(e){ stored=false }
  }
  function refill(g){
    const b=data.bags[g] || (data.bags[g]={rest:[],last:-1})
    b.rest=Array.from({length:count},(_,i)=>i)
    for(let i=count-1;i>0;i--){
      const j=Math.floor(rand()*(i+1))
      const tmp=b.rest[i];b.rest[i]=b.rest[j];b.rest[j]=tmp
    }
    if(b.rest[count-1]===b.last){
      const j=Math.floor(rand()*(count-1))
      b.rest[count-1]=b.rest[j];b.rest[j]=b.last
    }
    return b
  }
  function next(g){
    let bag=data.bags[g]
    if(!bag||!bag.rest.length) bag=refill(g)
    bag.last=bag.rest.pop()
    return Object.assign(entry(g*count+bag.last),{number:count-bag.rest.length})
  }
  function draw(scene,who){
    const item=next(scene*cast.length+who)
    item.award=!data.awards.includes(scene)
    if(item.award)data.awards.unshift(scene)
    save()
    return item
  }
  // 随机和指定场景共享一副牌。随机模式只在仍有未读句子的组里抽。
  // 先均匀选人，再选场景，尽量避开上一位和上一场景。
  function remaining(group){return data.bags[group]?data.bags[group].rest.length:count}
  function pick(list,previous){
    const a=list.length>1?list.filter(n=>n!==previous):list
    return a[Math.floor(rand()*a.length)]
  }
  function drawGift(person=-1,topic=-1){
    const start=oldGroups+(person<0?0:person*perPerson)+(topic<0?0:topic)
    const total=person<0?groups-oldGroups:topic<0?perPerson:1
    const keys=Array.from({length:total},(_,i)=>start+i)
    let pool=keys.filter(g=>remaining(g)>0)
    if(!pool.length){
      if(total>1) keys.forEach(refill)
      pool=keys
    }
    const previous=data.lastGift
    if(person<0){
      const owner=g=>Math.floor((g-oldGroups)/perPerson)
      const roles=Array.from(new Set(pool.map(owner)))
      const role=pick(roles,previous===null?-1:owner(previous))
      pool=pool.filter(g=>owner(g)===role)
    }
    const g=pick(pool,previous)
    const item=next(g)
    data.lastGift=g
    item.award=!data.medals.includes(item.person)
    if(item.award)data.medals.unshift(item.person)
    save()
    return item
  }
  function heart(id){
    const i=data.hearts.indexOf(id)
    if(i<0)data.hearts.unshift(id)
    else data.hearts.splice(i,1)
    save()
    return i<0
  }
  function volume(){ data.mute=!data.mute;save() }
  function voice(id,auto){data.voice=id;data.auto=auto;save()}
  return {voice,data,entry,draw,drawGift,heart,volume,saved:()=>stored}
}
module.exports={createModel}
