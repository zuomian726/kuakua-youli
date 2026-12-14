// 在 Node.js 隔离环境中加载浏览器实际使用的资源，避免试听包和游戏音库不一致。
'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const dir = path.join(__dirname, '..')
const model = require('../Kuakua-WeChat/model').createModel({})
const voice = require('../Kuakua-WeChat/voice')
require('../Kuakua-WeChat/voice-bank').setLoader(name =>
  fs.readFileSync(path.join(dir,'Kuakua-WeChat','audio',name+'.bin')))
const sandbox = vm.createContext({window:{}, atob})
for (const name of ['art.js','preview.js']) {
  vm.runInContext(fs.readFileSync(path.join(dir, 'docs/media', name),'utf8'), sandbox, {filename:name})
}
const {kkSamples, demoVoice, KK} = sandbox.window
assert.equal(typeof KK.drawing,'function')
assert.equal(typeof KK.makePortraits,'function')
assert.equal(kkSamples.length,7)
const ids = new Set()
let count = 0
for (const [index, group] of kkSamples.entries()) {
  assert.equal(group.length,5)
  for (const item of group) {
    const original = model.entry(item.id)
    assert(!ids.has(item.id),'试听台词重复 '+item.id)
    ids.add(item.id)
    assert.equal((original.person ?? -1)+1,index)
    assert.equal(item.text,original.text)
    assert(item.topicName)
    for (let mode=0;mode<5;mode++) {
      const pcm = demoVoice.render(item,mode)
      assert(pcm.length>0 && pcm.some(value=>Math.abs(value)>0.01))
      assert(Buffer.from(pcm.buffer).equals(Buffer.from(voice.render(original,mode).buffer)),
        '试听与游戏音频不一致，台词 '+item.id+'，声线 '+mode)
      count++
    }
  }
}
console.log('介绍页通过 '+ids.size+' 句台词、'+count+' 组内置配音一致性检查')
