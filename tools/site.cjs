// 介绍页直接复用游戏绘图和朗读模块。只提取试听用的台词、读音和男女声音节。
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const { scenes } = require('../Kuakua-WeChat/content')
const people = require('../Kuakua-WeChat/recipients')
const model = require('../Kuakua-WeChat/model').createModel({})
const bank = require('../Kuakua-WeChat/voice-bank')
const voice = require('../Kuakua-WeChat/voice')
const game = path.join(__dirname, '..', 'Kuakua-WeChat')
const media = path.join(__dirname, '..', 'docs', 'media')

// 每行对应一个头像，首行夸自己，之后按 recipients.js 中的顺序排列。
const groups = [
  [2451, 100, 1500, 2250, 2400],
  [2501, 2552, 2600, 2700, 2801],
  [3000, 3100, 3200, 3402, 3002],
  [3850, 3700, 3501, 3602, 3851],
  [4100, 4152, 4351, 4001, 4102],
  [4550, 4850, 4601, 4502, 4552],
  [5051, 5001, 5101, 5401, 5052]
]
const samples = groups.map((ids, index) => ids.map(id => {
  const {text, person, topic, scene} = model.entry(id)
  if ((person ?? -1) !== index - 1) throw Error('试听台词对象不匹配 '+id)
  const topicName = index === 0 ? scenes[scene][0] : people[person].topics[topic]
  return {id, text, topicName}
}))

// score 同时校验台词和读音是否仍然配对。低 10 位代表音节编号，其余位为变调标记。
bank.setLoader(name => fs.readFileSync(path.join(game, 'audio', name+'.bin')))
const subset = {rate:bank.rate, tones:{}, verify:{}, speech:{}}
const clips = {male:{}, female:{}}
for (const item of samples.flat()) {
  subset.verify[item.id] = bank.verify[item.id]
  subset.speech[item.id] = bank.speech[item.id]
  for (const key of voice.score(item)) {
    if (key < 0) continue
    const n = key & 1023
    if (subset.tones[n]) continue
    subset.tones[n] = bank.tones[n]
    for (const name of Object.keys(clips)) clips[name][n] = bank.bytes(name, n).toString('base64')
  }
}

// 原样封装游戏里的 CommonJS 文件，浏览器打开本地文件时也无需发起网络请求。
function moduleSource(name, dependencies = '{}') {
  const body = fs.readFileSync(path.join(game, name+'.js'), 'utf8').replace(/\r\n/g, '\n')
  return `(function(module, require){
${body}
return module.exports
})({exports:{}}, name => (${dependencies})[name])`
}
function write(name, source) {
  fs.writeFileSync(path.join(media, name), `// 由 tools/site.cjs 生成，请修改源文件后重新构建。
;(function(){
'use strict'
${source}
})()
`)
  console.log('已生成 docs/media/'+name)
}
fs.mkdirSync(media, {recursive:true})
write('art.js', `const art = ${moduleSource('art')}
const portraits = ${moduleSource('portraits', "{'./art':art}")}
window.KK = {drawing:art.drawing, makePortraits:portraits.makePortraits}
window.kkSamples = ${JSON.stringify(samples)}`)

write('preview.js', `const subset = ${JSON.stringify(subset)}
const clips = ${JSON.stringify(clips)}
subset.bytes = (name, n) => Uint8Array.from(atob(clips[name][n]), ch => ch.charCodeAt(0))
window.demoVoice = ${moduleSource('voice', "{'./voice-bank':subset}")}`)
