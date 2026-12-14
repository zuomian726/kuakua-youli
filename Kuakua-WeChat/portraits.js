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
