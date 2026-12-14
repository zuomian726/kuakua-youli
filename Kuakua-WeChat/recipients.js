'use strict'
// 顺序对应礼物文案与本地存档中的六位收件人。每个话题单独抽取。
const people = [
  {
    key:'wife', name:'媳妇', color:'#FFC5D5', accent:'#FE6889', tag:'今天也很心动', medal:'甜言蜜语收藏家',
    topics:['日常说爱你','今天真好看','做饭好吃','为家里操心','认真工作','照顾我','逗我开心','一起出门','心情不好时','纪念日'],
    icons:['love','mirror','dish','home','case','tea','smile','trip','sun','gift']
  },
  {
    key:'husband', name:'老公', color:'#BDE3FF', accent:'#439DE5', tag:'有你真好', medal:'日常浪漫发现家',
    topics:['日常说爱你','今天真帅','做饭好吃','主动做家务','认真工作','解决难题','照顾我','逗我开心','辛苦了一天','纪念日'],
    icons:['love','mirror','dish','home','case','bulb','tea','smile','moon','gift']
  },
  {
    key:'kid', name:'孩子', color:'#FFE497',accent:'#FF9C38',tag:'我看见你的努力啦',medal:'小小进步观察员',
    topics:['日常夸一夸','认真学习','取得进步','敢于尝试','遇到挫折','主动帮忙','学会分享','发挥创意','管理情绪','独立做事'],
    icons:['smile','book','medal','trip','sun','love','gift','bulb','flower','home']
  },
  {
    key:'boss', name:'老板', color:'#DED1FF',accent:'#9E84F2',tag:'带队有一手',medal:'带队好眼光奖',
    topics:['日常感谢','方向定得准','开会高效','带领团队','给我机会','耐心指导','解决难题','为团队撑腰','关心员工','项目成功'],
    icons:['flower','trip','clock','case','gift','book','bulb','shield','tea','medal']
  },
  {
    key:'coworker', name:'同事', color:'#BCEFD6',accent:'#46BE9A',tag:'跟你合作真愉快',medal:'黄金搭档认证官',
    topics:['日常夸夸','一起合作','及时帮忙','工作细致','效率超高','好点子','分享经验','紧急救场','活跃气氛','项目收官'],
    icons:['smile','case','tea','pencil','clock','bulb','book','bolt','sun','medal']
  },
  {
    key:'teacher', name:'老师',color:'#FFD2AD',accent:'#FB8251',tag:'谢谢您的用心',medal:'满分谢意传递员',
    topics:['日常感谢','讲课精彩','耐心答疑','用心批改','鼓励学生','关心学生','家校沟通','组织活动','毕业告别','教师节'],
    icons:['flower','book','bulb','pencil','sun','tea','chat','trip','hat','gift']
  }
]
module.exports=people
