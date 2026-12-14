// 由 tools/site.cjs 生成，请修改源文件后重新构建。
;(function(){
'use strict'
const art = (function(module, require){
'use strict'
// 原创矢量小剧场。路径只用绝对坐标，兼容微信的 Canvas 2D。
const ink='#292335', paper='#FFFEF8', sun='#FFCF32', coral='#FF624F'
function drawing(c) {
  const cache={}
  function paint(f,s,w){
    if(f){c.fillStyle=f; c.fill()}
    if(s && w!==0){c.strokeStyle=s; c.lineWidth=w||3; c.stroke()}
  }
  function path(d,f,s,w){
    const a=cache[d] || (cache[d]=d.match(/[MLCQZ]|-?\d*\.?\d+/g))
    c.beginPath()
    let i=0
    while(i<a.length){
      switch(a[i++]){
      case 'M':c.moveTo(+a[i++],+a[i++]);break
      case 'L':c.lineTo(+a[i++],+a[i++]);break
      case 'C':c.bezierCurveTo(+a[i++],+a[i++],+a[i++],+a[i++],+a[i++],+a[i++]);break
      case 'Q':c.quadraticCurveTo(+a[i++],+a[i++],+a[i++],+a[i++]);break
      case 'Z':c.closePath()
      }
    }
    paint(f,s,w)
  }
  function box(x,y,w,h,r,f,s,b){
    r=Math.min(r,w/2,h/2)
    c.beginPath(); c.moveTo(x+r,y)
    c.lineTo(x+w-r,y); c.quadraticCurveTo(x+w,y,x+w,y+r)
    c.lineTo(x+w,y+h-r); c.quadraticCurveTo(x+w,y+h,x+w-r,y+h)
    c.lineTo(x+r,y+h); c.quadraticCurveTo(x,y+h,x,y+h-r)
    c.lineTo(x,y+r); c.quadraticCurveTo(x,y,x+r,y); c.closePath()
    paint(f,s,b)
  }
  function enter(x,y,z=1,r=0,sy=z){ c.save();c.translate(x,y); if(r)c.rotate(r); c.scale(z,sy) }
  function leave(){c.restore()}
  function oval(x,y,w,h,f,s,b){
    c.beginPath()
    if(w===h) c.arc(x,y,w,0,2*Math.PI)
    else {enter(x,y,w,0,h);c.arc(0,0,1,0,2*Math.PI);leave()}
    paint(f,s,b)
  }
  function seg(x,y,u,v,s=ink,w=3){
    c.beginPath(); c.moveTo(x,y);c.lineTo(u,v);paint(null,s,w)
  }
  function star(x,y,r,color=sun,turn=0,b=2.4){
    enter(x,y,r/20,turn)
    path('M-3 -17 Q0 -23 4 -16 L9 -8 L18 -6 Q24 -5 19 1 L12 8 L13 17 Q13 23 7 20 L0 16 L-9 20 Q-15 22 -13 15 L-12 7 L-19 0 Q-23 -5 -16 -6 L-8 -8 Z',color,ink,b*20/r)
    leave()
  }
  function shine(x,y,r,color=sun,turn=0,b=2){
    enter(x,y,r/15,turn)
    path('M0 -17 Q3 -3 13 0 Q3 3 0 17 Q-3 3 -13 0 Q-3 -3 0 -17 Z',color,ink,b*15/r)
    leave()
  }
  function heart(x,y,r,f=coral,b=2){
    enter(x,y,r/14)
    path('M0 12 C-25 -3 -10 -19 0 -9 C11 -19 24 -3 0 12 Z',f,ink,b*14/r)
    leave()
  }
  function bolt(x,y,s,turn=0){
    enter(x,y,s,turn);path('M-2 -17 L12 -17 L4 -3 L13 -4 L-8 20 L-3 4 L-13 6 Z',sun,ink,2.7);leave()
  }
  function eye(x,y,w=4,h=8){
    oval(x,y,w,h,ink)
    oval(x-0.7,y-h*.47,w*.34,w*.38,paper)
  }
  function mouth(x,y,s=1){
    enter(x,y,s)
    path('M-14 -6 Q0 -2 14 -6 C12 19 -12 19 -14 -6 Z',ink,ink,3)
    path('M-8 4 Q-3 -3 8 4 C5 11 -5 11 -8 4 Z','#FF746F')
    leave()
  }
  function cheeks(w,y){
    for(let i of [-1,1]){
      oval(i*w,y,7.5,4,'#FF8879')
      seg(i*w-2,y+1,i*w-1,y-1,'#EF5244',1.4)
      seg(i*w+1,y+1,i*w+2,y-1,'#EF5244',1.4)
    }
  }
  function glove(x,y,s,r,wave){
    enter(x,y,s,r,Math.abs(s))
    path(wave?'M-11 11 Q-18 8 -18 -2 Q-19 -9 -12 -6 L-9 -3 L-13 -14 Q-12 -22 -6 -18 L-2 -9 L-1 -21 Q4 -27 7 -20 L6 -9 L11 -16 Q18 -19 18 -11 L14 2 Q10 12 4 12 Z':
      'M-10 10 Q-17 6 -16 -5 Q-16 -10 -11 -10 Q-10 -17 -2 -14 Q3 -18 8 -13 Q18 -14 16 -5 L15 2 Q13 9 6 11 Z',paper,ink,3.7)
    if(!wave)path('M-13 -8 Q-3 -10 1 -5 Q3 1 -4 2 L-8 2 M-2 -13 L-2 -9 M7 -12 L7 -7',null,ink,2.6)
    else path('M-8 -3 Q-1 -2 -2 4',null,ink,2.5)
    box(-10,9,18,6,3,paper,ink,3)
    leave()
  }
  function arms(t,v,style){
    for(let i of [-1,1]){
      const up=style===1 || (style===0&&i===1) || (style===3&&i===-1)
      const y=(up?-27:26)+Math.sin(t*4+i)*4-v*19
      const x=up?74:68
      enter(0,0,i,0,1)
      c.beginPath();c.moveTo(38,4);c.quadraticCurveTo(66,up?17:37,x,y);paint(null,ink,7)
      glove(x,y,.86,up?.35:1.45-v,up&&i===1)
      leave()
    }
  }
  function feet(t,v,f){
    for(let i of [-1,1]){
      const kick=(1+Math.sin(t*4+i*1.57))*v
      enter(0,0,i,0,1)
      enter(16,36,1,-.23-kick*.55)
      path('M0 -8 Q-4 12 2 26',null,ink,8)
      path('M-5 19 Q5 14 13 17 Q29 18 26 32 Q19 37 -6 34 Q-12 32 -5 19 Z',f||paper,ink,4)
      path('M-6 29 L24 28',null,ink,2.5)
      seg(6,20,11,20,paper,3)
      leave();leave()
    }
  }
  function trophy(t,v,blink){
    feet(t,v,coral)
    arms(t,v,1)
    for(let side of [-1,1]){
      enter(0,0,side,0,1)
      path('M37 -42 Q74 -59 68 -24 Q66 -3 34 4 L32 -7 Q57 -14 57 -32 Q57 -41 40 -30 Z',sun,ink,4.5)
      leave()
    }
    path('M-12 8 L12 8 Q4 27 23 34 L-23 34 Q-4 27 -12 8 Z','#FFAA18',ink,4)
    box(-31,31,62,16,6,ink,ink,4)
    box(-21,34,42,9,3,sun)
    path('M-48 -49 L48 -49 Q47 16 0 18 Q-47 16 -48 -49 Z','#FFD336',ink,4.5)
    path('M-29 4 Q31 20 36 -44 L45 -44 Q42 13 0 16 Q-17 15 -29 4','#FF9E1A')
    path('M-37 -40 Q-36 -25 -32 -19',null,'#FFF6A8',6)
    box(-53,-60,106,15,7,sun,ink,4.5)
    seg(-40,-54,-13,-54,paper,4)
    cheeks(28,-10)
    if(!blink) eye(-17,-21,5,9);else seg(-22,-20,-13,-20,ink,4)
    path('M12 -25 L23 -21 L12 -16',null,ink,4.8)
    mouth(0,-9,1+v*.16)
    shine(44,-54,13,paper,.1,2.5)
  }
  function horn(t,v,blink){
    feet(t,v,'#FFAD36')
    arms(t,v,3)
    path('M-22 5 L9 4 L-1 45 Q-19 51 -28 39 Z',coral,ink,4)
    box(-62,-33,34,44,12,'#FAC545',ink,4.5)
    seg(-54,-18,-54,-7,ink,3)
    path('M-46 -34 Q-5 -33 35 -58 L36 34 Q-12 12 -46 13 Z','#FFF3C6',ink,4.5)
    path('M-43 3 Q-10 4 32 18 L32 30 Q-12 10 -43 10 Z','#FFC056')
    oval(36,-12,25,54,coral,ink,4.4)
    oval(41,-12,16,43,'#BD3643',ink,3.7)
    path('M28 -31 Q52 -34 50 -14 Q51 7 28 5 Q24 -11 28 -31 Z',paper,ink,3)
    oval(45,-13,4,11,ink)
    path('M-37 -18 L-28 -15 L-36 -12 M3 -24 L-6 -19 L4 -16',null,ink,4)
    oval(-16,-7,8+v,11+v,ink); oval(-16,-2,5,4,'#F55550')
    oval(-34,-5,5,3,'#FF8E76');oval(6,-7,5,3,'#FF8E76')
    for(let i=-1;i<2;i++) seg(69,-16+i*12,82+v*5,-16+i*21,ink,4.5)
    path('M-31 -44 L-40 -55 M-21 -45 L-22 -59',null,coral,4)
  }
  function pan(t,v,blink){
    feet(t,v,'#67D2A3'); arms(t,v,0)
    enter(2,-1,1,.79)
    box(-11,-94,22,71,11,'#58CC9D',ink,4.8);oval(0,-82,4,4,ink)
    seg(-8,-56,8,-56,ink,3)
    leave()
    path('M-39 -28 Q-66 -52 -72 -38 Q-67 -31 -50 -29 Q-68 -28 -70 -16 Q-49 -14 -39 -28 Z',coral,ink,4)
    oval(0,-2,53,52,'#63D1A6',ink,4.8)
    oval(0,-5,46,45,'#45445B',ink,4)
    // 煎蛋脸与飘动的红头巾
    path('M-38 -6 C-44 -35 -17 -33 0 -30 C22 -37 41 -23 34 -8 C50 10 23 23 14 23 C-4 40 -31 31 -30 18 Q-47 9 -38 -6 Z',paper,ink,3)
    oval(-1,0,23,22,sun,ink,2.8)
    path('M-48 -31 Q0 -38 48 -29 L51 -16 Q0 -24 -51 -18 Z',coral,ink,3.8)
    seg(-34,-27,-12,-29,'#FFA688',3)
    path('M-21 -10 L-9 -6 M18 -10 L7 -6',null,ink,4)
    if(!blink){eye(-13,-2,3.2,5);eye(11,-2,3.2,5)}
    else {seg(-16,-2,-10,-2,ink,3);seg(8,-2,14,-2,ink,3)}
    path('M-9 9 Q1 12 9 5',null,ink,3.4)
    cheeks(26,7)
  }
  function sheet(y){
    enter(0,y)
    path('M-32 2 L-36 -45 L34 -45 L31 2 Z',paper,ink,4)
    seg(-25,-34,3,-34,ink,3)
    seg(-25,-26,14,-26,ink,3)
    heart(18,-22,9,coral,2)
    leave()
  }
  function printer(t,v,blink){
    feet(t,v,'#A990F2');arms(t,v,2)
    box(-45,-41,89,41,6,'#8067C7',ink,4)
    sheet(-23-v*15)
    box(-54,-28,108,69,13,'#AA8DEB',ink,4.3)
    box(-54,-31,108,56,13,'#C5ACFF',ink,4.3)
    path('M-45 -12 Q-46 -24 -33 -23 L-16 -23',null,'#E6D9FF',4)
    oval(38,-19,4,4,'#56DEB5',ink,2)
    seg(-29,-5,-16,-5,ink,4.5);seg(15,-5,28,-5,ink,4.5)
    if(!blink){oval(-22,-1,3.6,5,ink);oval(22,-1,3.6,5,ink)}
    seg(-5,4,5,4,ink,3.3);cheeks(34,6)
    box(-40,14,80,11,4,ink,ink,2)
    enter(0,21,1,0,.76+v*.55+.04*Math.sin(t*4))
    path('M-29 0 L29 0 Q28 22 38 31 Q8 39 -34 33 Q-28 16 -29 0 Z',paper,ink,3.8)
    heart(-14,17,9,coral,1.9);seg(0,13,19,13,ink,3);seg(0,20,13,20,ink,3)
    leave()
  }
  function lens(t,v,blink){
    feet(t,v,'#53BDFA')
    path('M-40 12 Q-65 11 -64 25 M41 5 Q68 3 66 -20',null,ink,7)
    glove(66,-25-v*7,.8,.35,true)
    enter(0,-3,1,-.83)
    box(-11,31,22,62,10,'#F9AE39',ink,4.4)
    box(-13,42,26,15,4,'#FFF5DE',ink,4)
    seg(-4,64,-4,79,paper,3.5)
    leave()
    oval(-4,-8,53,53,'#50BAF0',ink,4.8)
    oval(-4,-8,43,43,'#BFF2FF',ink,4)
    path('M-40 -12 Q-38 -33 -21 -36 M12 24 Q27 15 29 4',null,paper,5)
    oval(-14,-10,22,24,paper,ink,3.4)
    oval(-11+Math.sin(t*2)*3,-8,12,17,ink)
    shine(-9,-13,7,paper,0,0)
    path('M11 -18 Q18 -28 25 -18',null,ink,4.4)
    mouth(9,10,.7);oval(24,-1,7,4,'#FF8E83')
    path('M-29 -35 Q-20 -42 -6 -37',null,ink,4)
    shine(34,-45,13,sun,.16,2.6)
    glove(-60,24,-.85,.1,false)
  }
  function actor(i,x,y,s,t=0,a=9,tilt=0){
    const pulse=a<.72?Math.pow(1-a/.72,2)*Math.sin(Math.min(1,a/.24)*Math.PI*.85):0
    const bob=Math.sin(t*3+i)*2
    const blink=(t+i*.73)%4<.14
    const flip=i===2&&a<.66?2*Math.PI*(1-Math.pow(1-a/.66,2)):0
    const scale=s*(1+pulse*(i===4?.5:.09))
    const wobble=i===1&&a<.58?Math.sin(a*82)*.12*(1-a/.58):0
    enter(x,y+(bob-pulse*(i===2?37:16))*s,scale,tilt+Math.sin(t*2.5+i)*.025+flip+wobble)
    if(i===3 && a<.67){
      enter(0,-a*128,1,a*.69);sheet(-20);leave()
    }
    ;[trophy,horn,pan,printer,lens][i](t,pulse,blink)
    leave()
  }
  // 选择情境的十枚手绘图标
  function mood(i,x,y,s=1,r=-.09){
    enter(x,y,s,r)
    switch(i){
    case 0:
      path('M-15 8 C-25 7 -26 -9 -14 -11 C-12 -24 6 -25 9 -14 C22 -17 26 -4 20 2 Q17 9 8 8 Z','#ABA8EC',ink,2.4)
      path('M-12 -6 L-7 -4 M10 -5 L6 -4 M-5 3 Q-1 -2 3 3',null,ink,2.3)
      bolt(-3,13,.54,.19)
      seg(12,13,10,17,'#449BE8',3);seg(-16,13,-17,16,'#449BE8',3)
      break
    case 1:
      path('M-6 18 Q14 -6 16 11 Q14 19 -6 18 M-6 18 Q-26 15 -20 5 Q-10 1 -6 18','#74DE99',ink,2.1)
      path('M-6 18 Q-7 -3 6 -6',null,ink,2.9)
      enter(3,-6,1,.24)
      path('M-5 -11 C-3 -22 10 -17 9 -9 C18 -12 22 2 12 3 C18 14 4 18 0 10 C-6 19 -16 10 -11 3 C-23 1 -17 -13 -7 -9 Z','#FF805B',ink,2.2)
      oval(0,0,9,9,sun,ink,2);seg(-5,-1,-3,-1,ink,2);seg(3,-1,5,-1,ink,2)
      path('M-2 5 Q0 2 2 5',null,ink,1.7);leave();break
    case 2:
      path('M-15 -15 L12 -15 Q22 -15 22 -6 L22 2 Q22 12 12 12 L-1 12 L-12 20 L-12 12 Q-22 12 -22 2 L-22 -5 Q-22 -15 -15 -15 Z','#67C1FF',ink,2.5)
      for(let xx=-9;xx<=9;xx+=9) oval(xx,-1,2.7,2.7,ink)
      oval(17,-14,6,6,coral,ink,2);break
    case 3:
      enter(0,-3,1,.41);box(-4,7,8,19,4,'#FFA8C2',ink,2.2)
      oval(0,-3,15,17,'#FF99BE',ink,2.3);oval(0,-3,11,13,'#AEECFF',ink,1.8)
      seg(-7,-2,2,-11,paper,3.2);seg(-5,4,5,-6,paper,2);leave()
      shine(-16,-9,6,sun,0,1.6);shine(15,10,5,paper,0,1.4);break
    case 4:
      oval(0,1,19,19,'#FFB759',ink,2.4)
      oval(-8,-1,3.4,4,paper,ink,1.9);oval(7,-1,3.4,4,paper,ink,1.9)
      oval(-8,0,1.6,1.6,ink);oval(7,0,1.6,1.6,ink)
      oval(0,9,3,4,ink);cheeks(10,6)
      path('M13 -10 Q15 -18 19 -22 Q30 -6 19 -5 Q14 -5 13 -10 Z','#5DCFFF',ink,2);break
    case 5:
      seg(-18,-5,18,-11,ink,3);seg(0,-8,0,16,ink,3);seg(-9,16,9,16,ink,3)
      oval(0,-8,4,4,sun,ink,2)
      path('M-22 6 L-15 -5 L-8 6 M9 1 L15 -10 L22 1',null,ink,1.9)
      path('M-24 5 L-6 5 Q-15 21 -24 5 Z','#FF907B',ink,2)
      path('M7 0 L24 0 Q16 17 7 0 Z','#66C4FF',ink,2);break
    case 6:
      path('M-20 -4 Q-23 -13 -14 -10 Q-9 -12 6 -9 Q20 -14 17 -4 L18 10 Q22 18 12 16 L-13 16 Q-24 21 -20 10 Z',paper,ink,2.3)
      path('M-14 1 Q-11 5 -8 1 M2 1 Q5 5 8 1',null,ink,2)
      oval(-3,8,2,3,ink);oval(-14,7,3,2,'#FEA498')
      path('M7 -14 L12 -14 L7 -9 L12 -9 M14 -21 L21 -21 L14 -15 L21 -15',null,ink,2.2);break
    case 7:
      heart(0,2,21,'#FF7374',2.4)
      enter(-6,-3,1,-.56);box(-12,-5,24,10,4,'#FFE5A0',ink,1.8)
      for(let a of [-8,8])oval(a,0,1,1,ink)
      seg(-2,0,2,0,ink,1.6);seg(0,-2,0,2,ink,1.6);leave()
      shine(17,-14,6,sun,0,1.5);break
    case 8:
      path('M-22 16 L-8 -8 L0 4 L9 -14 L23 16 Z','#74C9F9',ink,2.3)
      path('M2 -1 L9 -14 L16 0 L10 -3 L7 0 Z',paper,ink,1.8)
      seg(9,-12,9,-23,ink,2)
      path('M9 -23 L21 -19 L9 -15 Z',coral,ink,1.8)
      path('M-22 16 L-8 -8 L5 16 Z','#8BE1B5',ink,2.2);break
    default:
      smile(0,0,20,.06)
      shine(19,-13,5,paper,0,1.4)
    }
    leave()
  }
  function smile(x,y,size,r){
    enter(x,y,size/20,r);star(0,0,20,sun,0,2.5)
    oval(-6,0,2,3.7,ink);oval(6,0,2,3.7,ink)
    path('M-4 5 Q0 11 4 5',null,ink,2.1)
    oval(11,4,2.6,1.8,'#FF7965');oval(-11,4,2.6,1.8,'#FF7965')
    leave()
  }
  function icon(name,x,y,s=1,fill){
    enter(x,y,s)
    switch(name){
    case 'sound':case 'mute':
      path('M-12 -5 L-7 -5 L0 -11 L0 11 L-7 5 L-12 5 Z',sun,ink,2.3)
      path(name==='sound'?'M5 -5 Q10 0 5 5 M9 -9 Q18 0 9 9':'M5 -4 L13 4 M5 4 L13 -4',null,ink,2.5);break
    case 'hearts':heart(0,1,12,fill||coral,2.1);break
    case 'awards':
      path('M-5 1 L-11 12 L-5 11 L-1 15 L2 5 L7 14 L9 10 L14 10 L6 0 Z',coral,ink,2)
      oval(0,-3,10,10,sun,ink,2.2);star(0,-3,6,paper,0,1.5);break
    case 'back':path('M1 -8 L-8 0 L1 8 M-7 0 L11 0',null,ink,3);break
    case 'dice':
      enter(0,0,1,.25);box(-11,-11,22,22,5,paper,ink,2.2)
      for(let p of [-6,0,6])oval(p,p,2.1,2.1,ink)
      oval(-6,6,2.1,2.1,ink);oval(6,-6,2.1,2.1,ink);leave();break
    case 'lock':
      box(-6,-12,12,16,6,null,ink,2.8);box(-10,-3,20,15,4,paper,ink,2.4);seg(0,3,0,7,ink,3);break
    case 'next':path('M-3 -6 L3 0 L-3 6',null,ink,3);break
    case 'prev':path('M3 -6 L-3 0 L3 6',null,ink,3);break
    case 'close':path('M-6 -6 L6 6 M-6 6 L6 -6',null,ink,2.7);break
    case 'again':
      path('M9 -4 C3 -15 -13 -8 -9 4 Q-3 16 8 7 M9 -11 L9 -3 L1 -3',null,ink,2.8);break
    }
    leave()
  }
  return {enter,leave,path,box,seg,oval,star,shine,heart,bolt,smile,icon,actor,mood}
}
module.exports={drawing,ink,paper,sun,coral}

return module.exports
})({exports:{}}, name => ({})[name])
const portraits = (function(module, require){
'use strict'
const {ink,paper,sun,coral}=require('./art')
function makePortraits(c,d){
  const {enter,leave,box,oval,seg,path,shine,heart,star,mood,smile,icon,bolt}=d
  const brown='#643735', black='#393349'
  function portrait(i,x,y,s,t=0,a=8,r=0){
    const blink=(t+i*.79)%4.5<.116
    const pop=a>=0&&a<.58?Math.sin(Math.PI*a/.58)*(1-a/.58):0
    const bob=Math.sin(t*2.62+i)
    enter(x,y+s*(bob*1.7-pop*12),s*(1+.135*pop),r+.023*Math.sin(t*1.9+i)+pop*.076)
    const skin=['#FFDBB7','#FEC596','#FFD4A6','#FFDCBB','#FFCD9D','#FCD1A3'][i]
    const hair=[brown,black,'#723B2B','#513647','#AC5844','#434052'][i]
    const shirt=['#FF718D','#609EFA','#FE8843','#8970DB','#4BC197','#DD9256'][i]
    // 发髻、卷发和衣领包在同一个轮廓内。
    if(i===0){
      path('M-51 -8 C-59 -44 -29 -63 -7 -58 Q17 -68 42 -42 Q55 -26 51 -4 Q53 20 61 29 Q56 47 11 46 L-35 44 Q-66 42 -61 27 Q-50 23 -51 -8 Z',hair,ink,4)
      path('M-52 29 Q-47 35 -40 31 M44 26 Q49 32 53 27',null,'#AA6355',3.3)
    }else if(i===3){
      oval(29,-52,20,17,hair,ink,4)
      path('M21 -44 Q31 -51 40 -53',null,'#A36969',3.6)
      path('M-47 16 C-69 -34 -23 -65 7 -55 Q57 -52 48 6 L39 26 L-35 28 Z',hair,ink,4)
    }else if(i===4){
      path('M-45 -5 C-61 -12 -49 -41 -37 -42 Q-29 -60 -8 -53 C13 -69 27 -52 33 -47 Q62 -43 50 -10 Q60 3 44 15 L-38 19 Z',hair,ink,4)
    }else{
      oval(0,-11,47,43,hair,ink,4)
    }
    // 领口和服装
    path('M-43 58 Q-40 27 -14 26 L14 26 Q41 28 44 58 Q21 68 -8 66 Q-31 65 -43 58 Z',shirt,ink,4)
    if(i===0){
      path('M-24 31 Q-29 46 -12 48 Q-5 48 0 42 Q12 56 24 42 L23 31 Z',paper,ink,3.3)
      oval(0,57,2.6,2.6,paper,ink,1.4)
    }else if(i===1||i===4){
      path('M-26 28 Q-27 43 -3 50 L0 44 Q11 51 25 33',null,ink,3)
      seg(-11,48,-12,58,paper,3);seg(10,48,10,54,paper,3)
      if(i===4)path('M-29 53 L-20 58 L-11 52',null,'#007C69',2.8)
    }else if(i===2){
      path('M-26 34 L-26 62 Q-2 69 25 63 L25 33 L16 34 L15 48 L-15 48 L-16 33 Z','#65B2FF',ink,3)
      oval(-20,51,2.7,2.7,sun,ink,1.7);oval(20,51,2.7,2.7,sun,ink,1.7)
      star(0,55,6,sun,0,1.6)
    }else{
      path('M-20 32 L0 65 L18 31 Z',paper,ink,3.2)
      if(i===3){
        path('M-21 30 L-29 39 L-19 43 L-26 49 L-6 64 M22 30 L27 38 L20 42 L24 46 L7 64',null,ink,2.6)
        shine(31,51,6,sun,0,1.65)
      }else{
        path('M-16 36 L-11 48 L0 39 L11 48 L17 36',paper,ink,2.8)
        path('M0 41 L-5 47 L0 61 L5 47 Z','#5779B9',ink,2.5)
        seg(20,53,33,53,ink,2.4)
      }
    }
    for(const side of [-1,1]){
      oval(43*side,4,9.5,11,skin,ink,3.7)
      seg(45*side,3,47*side,6,'#D37D6E',2.5)
      if(i===0||i===3)oval(45*side,14,4.2,4.2,i===3?paper:sun,ink,2)
    }
    path('M-42 -12 Q-35 -47 0 -44 Q36 -46 42 -12 L42 4 C47 50 -47 49 -42 3 Z',skin,ink,4)
    if(i===0){
      path('M-44 -19 Q-39 -49 -10 -47 Q22 -60 42 -29 L45 -1 Q22 -4 5 -30 Q-4 -12 -29 -9 L-22 -18 Q-32 -10 -45 -7 Z',hair,ink,3.5)
      path('M-34 -32 Q-27 -40 -18 -40 M14 -39 Q24 -38 28 -31',null,'#AC6453',4)
      enter(37,-36,.92,.25)
      for(let k=0;k<5;k++){
        enter(0,0,1,k*2*Math.PI/5)
        oval(0,-8,6.3,7.3,'#FFFAEE',ink,2.6);leave()
      }
      oval(0,0,6,6,sun,ink,2.6);leave()
    }
    if(i===1){
      path('M-43 -1 L-54 -18 Q-49 -17 -43 -24 Q-53 -22 -54 -34 Q-39 -31 -28 -44 C-19 -54 -12 -64 -3 -57 Q10 -66 21 -57 Q42 -61 48 -41 Q58 -27 43 -5 Q32 -14 28 -27 Q16 -14 -5 -16 L0 -25 Q-12 -12 -32 -16 Z',hair,ink,4)
      path('M-31 -33 Q-18 -34 -11 -45 M9 -41 Q17 -48 28 -42',null,'#666079',4.3)
      seg(-29,-8,-14,-5,ink,4);seg(13,-6,28,-10,ink,4)
    }
    if(i===2){
      path('M-43 -5 Q-49 -33 -29 -44 L33 -41 L43 -8 L27 -20 L20 -12 L9 -22 L-4 -14 L-9 -24 L-25 -13 L-26 -20 Z',hair,ink,3.1)
      enter(0,-10,1,-.125)
      oval(-5,-50,7,6,sun,ink,3)
      path('M-50 -9 Q-51 -49 -8 -51 Q33 -56 43 -21 L-6 -14 Z',coral,ink,3.8)
      path('M-11 -50 Q-23 -45 -22 -22',null,ink,2.6)
      path('M-49 -9 Q3 -26 48 -22 Q67 -18 49 -11 Q1 -15 -37 -5 Z',sun,ink,3.4)
      star(9,-34,9,paper,0,2.4);leave()
    }
    if(i===3){
      path('M-46 -9 Q-53 -28 -33 -41 Q-16 -57 16 -50 Q46 -45 45 -7 Q27 -9 20 -33 Q1 -13 -33 -13 L-42 -2 Z',hair,ink,3.6)
      path('M-33 -28 Q-17 -29 -3 -41 M-21 -24 Q-13 -26 -10 -29',null,'#956066',3.7)
      path('M-29 -6 Q-23 -11 -13 -8 M13 -8 Q25 -11 30 -6',null,ink,2.7)
    }
    if(i===4){
      path('M-44 -3 Q-56 -21 -41 -33 C-40 -55 -24 -53 -13 -46 Q5 -66 22 -47 Q42 -50 43 -33 Q53 -20 40 -4 L31 -21 Q16 -5 0 -22 Q-12 -9 -22 -19 L-33 -12 L-34 -20 Z',hair,ink,3.5)
      path('M-28 -36 Q-33 -28 -24 -26 M3 -40 Q12 -49 19 -38 M15 -30 Q22 -23 28 -33',null,'#F29467',4)
      // 耳机
      path('M-53 0 C-58 -75 50 -80 54 -4',null,ink,9)
      path('M-53 0 C-58 -75 50 -80 54 -4',null,'#54D4B3',4)
      for(const k of [-1,1]){
        box(49*k-8,-9,16,28,7,'#53D4B4',ink,3.4);seg(49*k,-1,49*k,10,paper,2.6)
      }
    }
    if(i===5){
      path('M-44 1 Q-60 -35 -31 -45 Q-29 -51 -35 -55 Q-25 -59 -15 -52 C1 -66 39 -54 40 -40 Q55 -36 43 -2 L32 -11 L23 -31 C14 -22 -19 -17 -31 -26 Z',hair,ink,3.7)
      path('M-34 -27 Q-40 -24 -39 -11 M28 -38 Q40 -38 42 -27 M-20 -37 Q-4 -32 9 -42',null,'#A49BAC',4.4)
      path('M-27 -11 L-15 -12 M13 -12 L26 -10',null,ink,3.2)
    }
    // 每个人的笑容和眼神
    for(let k of [-1,1]){
      enter(18*k,4,i===2?1.08:1)
      if(blink||i===4||(i===1&&k===1)||(i===0&&k===-1)){
        path('M-6 0 Q0 -9 6 0',null,ink,4)
      }else{
        oval(0,-1,4.8,7.4,ink);oval(1,-4,1.65,1.9,paper)
        if(i===0||i===3)seg(2*k,-6,6*k,-9,ink,2)
      }
      oval(k*8,10,7.2,4.6,'#FB9183')
      if(i===2)for(let j of [-1,1])oval(k*8+j*2.6,10,1,1,brown)
      leave()
    }
    if(i===5||i===3){
      const lens=i===3?'#452E45':'#2D2C44'
      for(let k of [-1,1]){
        if(i===5)oval(k*19,4,14,14,'rgba(255,255,255,.08)',lens,3.2)
        else box(k*19-14,-3.5,28,17.5,8,'rgba(255,255,255,.1)',lens,3.2)
      }
      seg(-5,2,5,2,lens,3.2);seg(-42,-1,-34,2,lens,3);seg(34,2,42,-1,lens,3)
    }
    if(i===3||i===5||i===1){
      path('M-8 16 Q-1 25 9 15',null,ink,3.3)
    }else{
      path('M-9 12 Q0 14 9 12 C7 29 -7 29 -9 12 Z',ink,ink,2.6)
      path('M-5 20 Q1 15 5 20 Q1 26 -5 20','#FF8F93')
    }
    leave()
  }
  function topicIcon(name,x,y,s,r=0){
    enter(x,y,s,r)
    switch(name){
    case 'mirror':mood(3,0,0,.95);break
    case 'smile':smile(0,0,19,-.16);break
    case 'love':heart(0,1,20,'#FF7289',2.6);shine(16,-13,6,paper,.1,1.7);break
    case 'chat':mood(2,0,0,.89);break
    case 'trip':mood(8,0,1,.88);break
    case 'medal':icon('awards',0,0,1.39);break
    case 'bolt':bolt(0,0,1,.15);break
    case 'home':
      box(-15,-3,30,20,3,'#FFE298',ink,2.5)
      path('M-20 -1 L0 -19 L21 -1 L17 3 L0 -10 L-16 3 Z',coral,ink,2.6)
      box(-5,5,10,12,2,paper,ink,2.3);break
    case 'gift':
      path('M0 -8 C-24 -10 -9 -28 0 -9 C8 -28 25 -9 0 -8 Z','#FF9CB1',ink,2.3)
      box(-15,-5,30,22,3,'#FF918F',ink,2.3);box(-18,-9,36,9,3,'#FFB7BD',ink,2.3);box(-3,-9,7,26,1,sun,ink,2.2);break
    case 'case':
      box(-8,-15,16,13,4,null,ink,3.4);box(-19,-9,38,25,5,'#69BFFF',ink,2.5)
      box(-19,-9,38,13,5,'#AFDAFF',ink,2);box(-4,0,8,8,2,sun,ink,1.9);break
    case 'dish':
      path('M-18 2 C-23 -12 -11 -13 -8 -12 Q-1 -25 10 -12 Q19 -12 18 1 Z',paper,ink,2.3)
      path('M-20 0 L20 0 Q16 14 0 15 Q-17 14 -20 0 Z','#FF8C66',ink,2.5)
      seg(-6,16,6,16,ink,3.3);seg(7,-8,18,-20,ink,2.7);seg(11,-7,23,-16,ink,2.7);break
    case 'tea':
      oval(12,2,9,8,paper,ink,2.5)
      path('M-17 -6 L11 -6 Q14 15 -3 15 Q-18 15 -17 -6 Z','#7BDDBF',ink,2.4)
      path('M-9 -12 Q-13 -16 -8 -19 M1 -12 Q-3 -16 2 -20',null,ink,2.3)
      heart(-3,4,6,paper,1.4);break
    case 'sun':
      for(let j=0;j<8;j++){enter(0,0,1,j*.7854);seg(0,-16,0,-20,ink,2.65);leave()}
      oval(0,0,12.5,12.5,sun,ink,2.4)
      path('M-7 -2 L-7 0 M7 -2 L7 0 M-3 4 Q0 8 3 4',null,ink,2.1);break
    case 'moon':
      path('M4 -17 C-21 -19 -23 22 7 18 Q17 16 20 6 Q-3 13 4 -17 Z',sun,ink,2.6)
      star(11,-7,7,'#BD9DF5',.3,1.9);break
    case 'bulb':
      path('M-7 9 Q-6 3 -10 -1 C-30 -27 30 -27 10 -1 Q6 4 7 9 Z',sun,ink,2.4)
      box(-7,8,14,8,4,paper,ink,2.2);seg(-4,18,4,18,ink,2.4)
      path('M-5 -3 L0 2 L5 -3 M0 2 L0 7 M-18 -6 L-22 -7 M18 -6 L22 -7',null,ink,2.3);break
    case 'clock':
      oval(0,1,17,17,'#92CBFA',ink,2.4);oval(0,1,12,12,paper,ink,1.8)
      path('M0 -6 L0 2 L6 6',null,ink,2.7);oval(0,1,2,2,coral);break
    case 'shield':
      path('M0 -19 Q10 -12 17 -13 Q21 10 0 20 Q-22 9 -17 -13 Q-7 -13 0 -19 Z','#88DCDA',ink,2.5)
      star(0,-1,9,sun,0,1.85);break
    case 'flower':
      for(let j=0;j<6;j++){enter(0,0,1,j*Math.PI/3);oval(0,-11,7.3,8,'#FF93AD',ink,2.2);leave()}
      oval(0,0,9,9,sun,ink,2.3)
      path('M-4 -1 L-4 1 M4 -1 L4 1 M-2 4 Q0 6 2 4',null,ink,1.7);break
    case 'hat':
      path('M-13 -1 L-13 11 Q0 20 13 11 L13 -2 Z','#C8B7FF',ink,2.4)
      path('M-21 -6 L0 -16 L22 -6 L0 4 Z','#9D8CFE',ink,2.4);seg(19,-5,19,9,ink,2);oval(19,10,3,4,sun,ink,1.6);break
    case 'pencil':
      enter(0,0,1,.67)
      box(-6,-19,12,28,2,sun,ink,2.5);box(-6,-20,12,8,2,'#FF9594',ink,2.2)
      path('M-6 9 L6 9 L0 20 Z',paper,ink,2.5);seg(0,-8,0,5,'#FFF9BE',2.2)
      leave();break
    case 'book':
      path('M-20 -13 Q-9 -16 0 -9 Q8 -16 20 -13 L20 13 Q9 10 0 16 Q-9 10 -20 13 Z',paper,ink,2.5)
      seg(0,-8,0,15,ink,2.1)
      path('M-15 -6 L-6 -4 M-15 1 L-6 3 M-15 7 L-6 9',null,'#8993AC',2.35)
      path('M8 -13 L8 3 L12 0 L16 2 L16 -13 Z',coral,ink,1.8);break
    }
    leave()
  }
  return {portrait,topicIcon}
}
module.exports={makePortraits}

return module.exports
})({exports:{}}, name => ({'./art':art})[name])
window.KK = {drawing:art.drawing, makePortraits:portraits.makePortraits}
window.kkSamples = [[{"id":2451,"text":"侦探社接到匿名举报，说你今天又在无证散发可爱。","topicName":"没什么，就是想被夸！"},{"id":100,"text":"你这肩膀天生就该披披风。背什么锅？我自己有腿！","topicName":"莫名其妙被批评了"},{"id":1500,"text":"恭喜你以零步优势，拿下本届静止组冠军！","topicName":"今天躺了一整天"},{"id":2250,"text":"你来啦？本届颁奖礼唯一的获奖条件已达成。","topicName":"没什么，就是想被夸！"},{"id":2400,"text":"申请理由填了“想被夸”。简洁、诚实、切中要点。满分公文。","topicName":"没什么，就是想被夸！"}],[{"id":2501,"text":"跟你过日子真有意思，连等水烧开都有话聊。","topicName":"日常说爱你"},{"id":2552,"text":"你刚刚抬眼看我那一下，我差点忘了自己想说什么。","topicName":"今天真好看"},{"id":2600,"text":"媳妇，你这顿饭做得太香了，我想把碗也洗得格外认真。","topicName":"做饭好吃"},{"id":2700,"text":"你讲起自己做的事，眼睛亮亮的，那一刻我特别崇拜你。","topicName":"认真工作"},{"id":2801,"text":"你讲笑话前自己先笑的样子，比笑话还招人喜欢。","topicName":"逗我开心"}],[{"id":3000,"text":"老公，路过你身边就想抱一下，你身上是不是装了小磁铁？","topicName":"日常说爱你"},{"id":3100,"text":"老公，你刚才试味道那一勺，直接把我试成了回头客。","topicName":"做饭好吃"},{"id":3200,"text":"老公，你一聊到自己擅长的领域，整个人就像切到了发光模式。","topicName":"认真工作"},{"id":3402,"text":"你忙了一整天还记得问我过得怎样，我心里真是又暖又心疼。","topicName":"辛苦了一天"},{"id":3002,"text":"今天有件小事要汇报，我又想你了，频率还挺高。","topicName":"日常说爱你"}],[{"id":3850,"text":"你给太阳画了双拖鞋，原来它下班也得回家，太有趣了。","topicName":"发挥创意"},{"id":3700,"text":"积木倒了你还肯捡起第一块，我真欣赏你这股韧劲。","topicName":"遇到挫折"},{"id":3501,"text":"跟你散步真有趣，连路边的小草都有了名字。","topicName":"日常夸一夸"},{"id":3602,"text":"你这次能多坚持一小会儿，我知道那一小会儿有多不容易。","topicName":"取得进步"},{"id":3851,"text":"一个旧纸箱被你改成了小剧场，我已经等着买票了。","topicName":"发挥创意"}],[{"id":4100,"text":"您这会开得利落，我的咖啡还热着，事已经定了。","topicName":"开会高效"},{"id":4152,"text":"我喜欢您带队的节奏，走得快也会回头看看大家。","topicName":"带领团队"},{"id":4351,"text":"您站出来说那几句话，给了我们很实在的底气。","topicName":"为团队撑腰"},{"id":4001,"text":"跟您说事总能等到个准信，这点真让人踏实。","topicName":"日常感谢"},{"id":4102,"text":"散会时我那页问号全变成了勾，您主持得真好。","topicName":"开会高效"}],[{"id":4550,"text":"跟你搭档有种省电的快乐，很多话说一半就懂了。","topicName":"一起合作"},{"id":4850,"text":"刚才你一接手，我那颗提到嗓子眼的心就坐回去了。","topicName":"紧急救场"},{"id":4601,"text":"我刚卡住，你就把路指给我了，今天运气真好。","topicName":"及时帮忙"},{"id":4502,"text":"你随手一句提醒，经常能救下我半个上午。","topicName":"日常夸夸"},{"id":4552,"text":"我刚想问缺什么，你就把清单发来了，默契满分。","topicName":"一起合作"}],[{"id":5051,"text":"经您这么一画，书上那段绕口的解释忽然就有了形状。","topicName":"讲课精彩"},{"id":5001,"text":"谢谢您把每个孩子的名字都叫得那么亲切。","topicName":"日常感谢"},{"id":5101,"text":"同一道题问到第二遍，您又换了种讲法，这份耐心真好。","topicName":"耐心答疑"},{"id":5401,"text":"谢谢您陪大家走完这一程，书包里装着书，心里装着您给的底气。","topicName":"毕业告别"},{"id":5052,"text":"您把生活里的买菜故事讲进课堂，连数字都有了烟火气。","topicName":"讲课精彩"}]]
})()
