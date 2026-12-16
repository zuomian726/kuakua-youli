# 夸夸有理！

**[App Store 下载与扫码](https://zuomian726.github.io/kuakua-youli/ios/)**　·　**[在线试玩](https://zuomian726.github.io/kuakua-youli/play/)**　·　[游戏介绍](https://zuomian726.github.io/kuakua-youli/)　·　[配音试听](https://zuomian726.github.io/kuakua-youli/#try)　·　[游戏实景](https://zuomian726.github.io/kuakua-youli/#how)

![金牌奖杯、大喇叭和平底锅为你喝彩](cover.png)

> 侦探社接到匿名举报，说你今天又在无证散发可爱。

一款会说话的中文小游戏。挑一个人和一件小事，听一声夸奖。也可以在莫名其妙被批评、好心帮忙没人谢，或者单纯想被夸的时候，把好话留给自己。

## 打开就能玩

**iPhone 和 iPad**　[美国商店](https://apps.apple.com/us/app/kuakua-mandarin-compliments/id6847389127) · [中国香港商店](https://apps.apple.com/hk/app/%E5%A4%B8%E5%A4%B8%E6%9C%89%E7%90%86/id6847389127) · [中国台湾商店](https://apps.apple.com/tw/app/%E5%A4%B8%E5%A4%B8%E6%9C%89%E7%90%86/id6847389127)。免费下载后可离线听完 5,500 句夸夸，无需注册。

如果点开后只看到 Today，请在已上架地区的 App Store 直接搜 `夸夸有理` 或 `KuaKua: Mandarin Compliments`。中国大陆商店暂未上架，可直接[用浏览器试玩](https://zuomian726.github.io/kuakua-youli/play/)。[使用帮助与隐私政策](https://zuomian726.github.io/kuakua-support/)

打开 [介绍页](https://zuomian726.github.io/kuakua-youli/)，选择想夸的人。七个头像各有五句试听，点击任意一种配音就能听，再点同一个按钮可以停止。点击「立即试玩」进入完整游戏。

想离线玩，点击介绍页的「下载离线版」，或下载仓库并解压，用浏览器打开 [docs/play/index.html](docs/play/index.html)。该文件已打包全部台词、插画、动画、音效和内置音库。

| 玩法 | 内容 | 句数 |
| --- | --- | ---: |
| 夸夸别人 | 媳妇、老公、孩子、老板、同事、老师，每人 10 个场景，每个场景 50 句 | 3,000 |
| 夸夸自己 | 10 个生活情境，每个情境有金牌奖杯、大喇叭、平底锅、打印机、放大镜 5 位搭子，每位 50 句 | 2,500 |
| 合计 | 70 个场景，110 组台词 | 5,500 |

首页可以直接随机抽取，也可以限定对象或场景。每组台词抽完一轮再洗牌，换轮时避开上一轮最后一句。可以翻回上一句、收藏、复制文字，或在荣誉墙查看 6 枚勋章和 10 张奖状。复制后由你决定发给谁。

<p>
  <img src="docs/media/home.png" width="23%" alt="选对象">
  <img src="docs/media/scene.png" width="23%" alt="挑场景">
  <img src="docs/media/listen.png" width="23%" alt="朗读夸夸">
  <img src="docs/media/medals.png" width="23%" alt="荣誉墙">
</p>

### 配音与存档

- 三种搞笑配音为尖叫鸡、霸总低音和漏电机器人。自然男声和自然女声各有独立音库。游戏中可以切换声线、开启自动朗读，或在收藏夹里再听一次。
- 介绍页和微信版使用内置音库。完整网页版优先使用设备上可用的匹配普通话声音，无法使用时自动切回内置音库。内置音库按音节合成，个别字音和停顿可能略生硬。
- 进度、收藏、荣誉和声音偏好保存在本机。更换设备、浏览器、网址或本地文件路径，可能无法读到原存档。iOS 版、微信版和网页版各自保存，进度不互通。

## 开发与自检

使用 Node.js 18 或更新版本，在仓库根目录执行，无需安装第三方依赖。

```sh
node tools/build.cjs
node tools/test.cjs
node tools/test-site.cjs
```

构建脚本从 `Kuakua-WeChat/` 读取游戏源码，生成独立网页版及介绍页共用的绘图、试听资源。游戏自检覆盖台词、存档、抽取、布局、声音和微信接口模拟。介绍页自检逐一比对 35 句台词的 175 组内置音频。修改台词时请同步更新 `voice-bank.js` 中对应编号的读音和校验值。

| 位置 | 用途 |
| --- | --- |
| [Kuakua-WeChat/](Kuakua-WeChat/) | 微信小游戏源码、画布、台词、存档和音库 |
| [docs/](docs/) | 可直接部署的静态单页、实景截图与完整试玩页 |
| [tools/web-template.html](tools/web-template.html) | 完整网页版模板 |
| [tools/site.cjs](tools/site.cjs) | 选择试听台词，生成介绍页插画模块和精简音库 |

微信开发者工具中选择「小游戏」，导入 `Kuakua-WeChat/` 目录。工程使用 `touristappid` 占位。正式预览或上传前需配置本游戏的有效 AppID，并在微信开发者工具及真机检查播放、切后台、复制和存档。

## 素材说明

内置男女声各 988 个普通话音节，取自 Christopher J. Howard 的 [cedict-tts](https://github.com/cjhoward/cedict-tts/blob/master/README.md)。原库 MP3 标注为 CC0 1.0。游戏对音节进行了裁剪、调时、音量调整和编码，播放时在本地合成。
