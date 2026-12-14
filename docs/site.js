'use strict'
const pick = selector => document.querySelector(selector)
const all = selector => Array.from(document.querySelectorAll(selector))
const ink = '#292335', sun = '#ffcf32', pink = '#ff7ca0', red = '#ff624f'
const motion = matchMedia('(prefers-reduced-motion: reduce)')
for (const letter of all('h1 span')) letter.dataset.char = letter.textContent

function pens(canvas) {
  const c = canvas.getContext('2d')
  c.scale(2,2)
  c.lineCap = c.lineJoin = 'round'
  return {c, ...KK.drawing(c)}
}

// 先画好不动的底图，动画时只更新三个搭子。
function makeBackdrop() {
  const layer = document.createElement('canvas')
  layer.width = 1300
  layer.height = 1020
  const {c, enter, leave, oval, heart, shine, star, bolt, path, seg, box} = pens(layer)
  enter(331,263)
  oval(0,0,215,215,'#ffe27d')
  c.clip()
  for (let i=0; i<18; i++) {
    c.rotate(Math.PI / 9)
    path('M0 0 L-21 -230 L21 -230 Z','#ffcf47')
  }
  for (let i=-22; i<23; i++) {
    for (let j=-22; j<23; j++) {
      const r = (Math.hypot(i,j) - 13) / 4
      if (r > 0) oval(i*10,j*10,r,r,'#ffb739')
    }
  }
  leave()
  // 飘带、彩纸和手绘的心形贴纸。
  const flecks = [
    [71,178,-.65,red],[154,197,.65,'#ab88fb'],[226,51,.39,'#63d1a6'],
    [71,396,.29,'#66c7fc'],[603,208,-.5,'#63d1a6'],[535,183,-.49,red],
    [599,426,.6,'#b99dff'],[473,453,-1,red],[183,464,1,'#63d1a6'],
    [390,30,-.65,pink],[32,262,.22,sun],[273,459,.38,'#ab88fb']
  ]
  for (const [x,y,r,color] of flecks) {
    enter(x,y,1,r)
    box(-4,-9,8,18,1,color,ink,2.4)
    leave()
  }
  path('M57 126 Q85 127 77 105 C72 93 56 105 73 108 Q94 113 100 84',null,ink,8)
  path('M57 126 Q85 127 77 105 C72 93 56 105 73 108 Q94 113 100 84',null,'#5edcaa',3.9)
  enter(173,103,1,-.25)
  heart(2,4,32,ink,3.6)
  heart(0,0,32,red,3.6)
  path('M-20 -9 Q-20 -17 -12 -17',null,'white',4)
  leave()
  enter(407,412,1,.16)
  heart(0,0,17,pink,3)
  leave()
  star(105,218,20,sun,-.28,3.3)
  star(552,227,24,'#fff8ee',.23,3.5)
  shine(355,75,22,'white',.2,3.2)
  shine(224,338,16,'white',-.1,3)
  shine(510,425,18,sun,.15,3)
  shine(120,455,14,'#ff8eb0',-.12,3)
  shine(590,127,12,pink,0,2.5)
  bolt(604,166,1.25,.1)
  seg(264,99,251,75,ink,5)
  seg(243,107,222,92,ink,5)
  seg(284,92,282,72,ink,5)
  enter(491,84,1,.15)
  const bubble = 'M-88 -5 Q-86 -43 -28 -46 Q38 -51 70 -31 C105 -8 87 38 40 40 Q6 45 -32 40 Q-48 60 -73 63 Q-57 46 -58 34 Q-91 24 -88 -5Z'
  enter(2,4)
  path(bubble,ink,ink,4)
  leave()
  path(bubble,'#fffefa',ink,4)
  leave()
  oval(139,435,80,13,'#eaad444a')
  oval(327,397,98,15,'#aa682343')
  oval(520,435,79,13,'#eaad444a')
  return layer
}
const cast = pick('#cast')
const stage = pens(cast)
const backdrop = makeBackdrop()
let frame, lastPaint = 0
function drawCast(time) {
  const t = 1.2 + time / 1000
  stage.c.clearRect(0,0,650,510)
  stage.c.drawImage(backdrop,0,0,650,510)
  stage.actor(0,321,225,1.81,t,9,-.115)
  stage.actor(1,136,336,1.36,t,9,-.22)
  stage.actor(2,509,332,1.4,t,9,.16)
}
function animate(time) {
  if (time - lastPaint > 38) {
    drawCast(time)
    lastPaint = time
  }
  frame = requestAnimationFrame(animate)
}
function start() {
  cancelAnimationFrame(frame)
  drawCast(0)
  if (!motion.matches && !document.hidden && cast.getBoundingClientRect().bottom > 0) {
    frame = requestAnimationFrame(animate)
  }
}
start()
pick('.cheer').hidden = false
new IntersectionObserver(start).observe(cast)
motion.addEventListener('change',start)
for (const canvas of all('[data-actor]')) {
  const i = Number(canvas.dataset.actor)
  pens(canvas).actor(i,101,84,1.06,1.3,9,i===3 ? -.13 : .14)
}

// 先画角色和展示台词。网络慢时，等待音库的同时也能选人、换句和复制。
let player, context, loading = false
function playWav(data, finish) {
  const url = URL.createObjectURL(new Blob([data],{type:'audio/wav'}))
  const audio = new Audio(url)
  audio.onended = () => finish(true)
  audio.onerror = () => finish(false)
  audio.play().catch(() => finish(false))
  return () => { audio.pause(); URL.revokeObjectURL(url) }
}
function loadVoices() {
  if (loading || player) return
  loading = true
  const script = document.createElement('script')
  script.async = true
  script.src = 'media/preview.js'
  script.onerror = () => {
    loading = false
    script.remove()
    if (playing !== -1) {
      stop()
      statusText.textContent = '音库加载失败，请再点一次声线重试。'
    }
  }
  script.onload = () => {
    if (!window.demoVoice) return script.onerror()
    loading = false
    player = demoVoice.player(() => context, playWav)
    if (playing !== -1) playCurrent()
  }
  document.head.append(script)
}
const choices = ['自己','媳妇','老公','孩子','老板','同事','老师']
const colors = ['#ffdf75','#ffc5d5','#bde3ff','#ffe497','#ded1ff','#bcefd6','#ffd2ad']
const indexes = choices.map(() => 0)
const voices = all('.voices button')
const statusText = pick('#status')
let person = 0, playing = -1, copyTimer
const current = () => kkSamples[person][indexes[person]]

function stop() {
  if (player) player.stopReading()
  else statusText.textContent = ''
  if (playing !== -1) voices[playing].setAttribute('aria-pressed', 'false')
  playing = -1
}
function speak(mode) {
  const same = playing === mode
  stop()
  statusText.textContent = ''
  if (same) return
  playing = mode
  voices[mode].setAttribute('aria-pressed', 'true')
  // 在点按时激活移动端音频，保留音库就绪前的播放或取消操作。
  try {
    if (!context || context.state === 'closed') context = new (window.AudioContext || window.webkitAudioContext)()
    if (context.state === 'suspended') context.resume().catch(() => {})
  } catch {}
  if (player) playCurrent()
  else {
    statusText.textContent = '正在加载配音，准备好后就会播放。再点一次可取消。'
    loadVoices()
  }
}
function playCurrent() {
  statusText.textContent = ''
  player.read(current(), playing, ok => {
    stop()
    if (!ok) statusText.textContent = '声音没能播放，请检查浏览器的音频权限后重试。'
  })
}
for (const button of voices) {
  button.insertAdjacentHTML('afterbegin','<svg class="ico" aria-hidden="true"><use href="#play"/></svg><span class="bars" aria-hidden="true"><i></i><i></i><i></i></span>')
  button.setAttribute('aria-pressed','false')
  button.onclick = () => speak(Number(button.dataset.mode))
}
pick('#listen').onclick = event => {
  speak(0)
  if (pick('.voices').getBoundingClientRect().bottom - pick('#try').getBoundingClientRect().top > innerHeight - 12) {
    event.preventDefault()
    pick('.post').scrollIntoView({block:'center'})
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop()
  start()
})
window.addEventListener('pagehide',stop)

function update() {
  stop()
  statusText.textContent = ''
  pick('#clip span').textContent = '复制这句'
  all('#people button').forEach((btn,i) => btn.setAttribute('aria-pressed', String(i === person)))
  pick('#topic').textContent = current().topicName
  pick('#topic').style.setProperty('--accent',colors[person])
  pick('#line').textContent = current().text
}
choices.forEach((name,i) => {
  const btn = document.createElement('button')
  const portrait = document.createElement('canvas')
  portrait.width = portrait.height = 256
  portrait.setAttribute('aria-hidden','true')
  const d = pens(portrait)
  if (i===0) d.smile(64,61,45,-.19)
  else KK.makePortraits(d.c,d).portrait(i-1,64,65,.91,1.5)
  btn.style.setProperty('--color',colors[i])
  btn.append(portrait, name)
  btn.onclick = () => { person = i; update() }
  pick('#people').append(btn)
})
update()
loadVoices()
pick('#change').onclick = () => {
  indexes[person] = (indexes[person] + 1) % kkSamples[person].length
  update()
}
pick('#clip').onclick = async () => {
  const item = current()
  try {
    await navigator.clipboard.writeText(item.text)
    if (current() !== item) return
    pick('#clip span').textContent = '已复制'
    clearTimeout(copyTimer)
    copyTimer = setTimeout(() => { pick('#clip span').textContent = '复制这句' },2000)
  } catch {
    const range = document.createRange()
    range.selectNodeContents(pick('#line'))
    getSelection().removeAllRanges()
    getSelection().addRange(range)
    statusText.textContent = '请手动复制选中的夸夸。'
  }
}

const shots = all('.shots img')
const viewer = pick('#viewer')
let slide = 0
function show(index) {
  slide = (index + shots.length) % shots.length
  pick('#viewer img').src = shots[slide].src
  pick('#viewer img').alt = shots[slide].alt
}
all('.shots button').forEach((button, index) => {
  button.onclick = () => {
    stop()
    show(index)
    viewer.showModal()
  }
})
pick('.close').onclick = () => viewer.close()
pick('.prev').onclick = () => show(slide-1)
pick('.next').onclick = () => show(slide+1)
viewer.onclick = event => { if (event.target === viewer) viewer.close() }
viewer.onkeydown = event => {
  if (event.key === 'ArrowLeft') show(slide-1)
  if (event.key === 'ArrowRight') show(slide+1)
}
