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
const marker = '<!--BUNDLE-->'
if (template.split(marker).length !== 2) throw new Error('网页模板中需要唯一的 '+marker+' 标记')

// 让浏览器在每段资源传输结束时执行一次更新，离线打开也使用相同的脚本。
const blocks = []
const chunkSize = 96 * 1024
for (const name of ['male', 'female']) {
  const data = encode(name+'.bin')
  for (let i=0; i<data.length; i+=chunkSize) {
    blocks.push(`kkBoot.voices.${name}.push('${data.slice(i,i+chunkSize)}')`)
  }
}
for (const file of fs.readdirSync(audio).sort()) {
  if (!file.endsWith('.wav')) continue
  const id = JSON.stringify(path.basename(file,'.wav'))
  blocks.push(`kkBoot.sounds[${id}]='data:audio/wav;base64,${encode(file)}'`)
}
const modules = ['voice-bank','voice','art','portraits','recipients','gifts','stage','model','content','lines']
for (const name of modules) {
  const body = read(path.join(game, name+'.js'))
  blocks.push(`kkBoot.modules['./${name}']=function(module,require){\n${body}\n}`)
}

// 使用已解析资源占全部资源的 UTF-8 字节比例，最后 1% 留给游戏初始化。
const total = blocks.reduce((sum, block) => sum+Buffer.byteLength(block), 0)
let parsed = 0
const scripts = blocks.map(block => {
  if (/<\/script/i.test(block)) throw new Error('内嵌代码含有脚本结束标记')
  parsed += Buffer.byteLength(block)
  const percent = Math.floor(99*parsed/total)
  return `<script>\n${block}\nkkBoot.advance(${percent})\n</script>`
}).join('\n')

fs.mkdirSync(path.dirname(output), {recursive:true})
fs.writeFileSync(output, template.replace(marker, ()=>scripts))
console.log('已生成 docs/play/index.html')

require('./site.cjs')
