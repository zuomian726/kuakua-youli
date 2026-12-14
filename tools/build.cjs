// 在项目根目录运行 node tools/build.cjs，生成包含全部脚本、音效和音库的独立网页。
'use strict'
const fs = require('node:fs')
const path = require('node:path')

const game = path.join(__dirname, '..', 'Kuakua-WeChat')
const audio = path.join(game, 'audio')
const output = path.join(__dirname, '..', 'docs', 'play', 'index.html')
const read = file => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
const encode = file => fs.readFileSync(path.join(audio, file)).toString('base64')
const template = read(path.join(__dirname, 'web-template.html'))
const marker = '/*BUNDLE*/'
if (template.split(marker).length !== 2) throw new Error('网页模板中需要唯一的 '+marker+' 标记')

// 固定模块和音频的写入顺序，避免不同文件系统生成内容不同的网页。
const modules = ['voice-bank','voice','art','portraits','recipients','gifts','stage','model','content','lines']
let js = ''
for (const name of modules) {
  const body = read(path.join(game, name+'.js'))
  js += "modules['./"+name+"']=function(module,require){\n"+body+"\n}\n"
}
const banks = {male:encode('male.bin'), female:encode('female.bin')}
js += 'const embeddedVoices='+JSON.stringify(banks)+'\n'
js += `require('./voice-bank').setLoader(name=>{
  const raw=atob(embeddedVoices[name])
  const out=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i)
  return out
})
`
const sounds = {}
for (const file of fs.readdirSync(audio).sort()) {
  if (file.endsWith('.wav')) sounds[path.basename(file,'.wav')] = 'data:audio/wav;base64,'+encode(file)
}
js += 'const soundData='+JSON.stringify(sounds)+'\n'

fs.mkdirSync(path.dirname(output), {recursive:true})
fs.writeFileSync(output, template.replace(marker, ()=>js))
console.log('已生成 docs/play/index.html')

require('./site.cjs')
