# 雾灯邮局 · Foglight Post

**[点这里直接玩](https://yangziyue-c.github.io/foglight-post/)**　·　[下载离线版 ZIP](https://github.com/yangziyue-c/foglight-post/releases/latest/download/foglight-post.zip)　·　[版本说明](https://github.com/yangziyue-c/foglight-post/releases/latest)

[![雪夜的雾岬岛，白猫年糕坐在灯塔外望向海面。点击开始游戏。](docs/cover.jpg)](https://yangziyue-c.github.io/foglight-post/)

跨年夜，末班船停航了。小满给守灯塔的哥哥写了一封信，约好收到信就把窗前的灯闪两下。

海那边却亮了三次。

## 送出第一封信

点「开始投递」，再点一下圆盘里的镜子。镜子会转 90°，光就能拐弯照亮信封。等所有信封和星标同时亮起，你就能读到这封信。

三章故事，一共十八封信。路上会遇见分光镜、漩涡和两种颜色的灯。金光找太阳，蓝光找月亮。卡住了可以点「提示」，用最少的步数送达还能拿到金邮戳。

## 写一封自己的信

打开「写明信片」，选好插画，写下想说的话。你可以保存成图片，也可以自己摆镜子、设计一道题，点「保存谜题」后把下载的 HTML 文件发给朋友。等朋友解开光路，就能读到你的明信片。

游戏不会替你发送消息。谜题文件里包含明信片原文，别写需要保密的内容。

## 游玩与存档

- **在线玩**　手机和电脑都可以用浏览器打开。第一次加载会一起下载插画和音乐。如果在 B 站内置浏览器里打不开，试试复制链接到系统浏览器。
- **离线玩**　下载 ZIP 并解压，用 Edge 或 Chrome 打开 `雾灯邮局.html`。无需安装，也不用注册。
- **保存进度**　进度留在当前浏览器。换设备、从网页版切换到离线版或清理浏览数据前，先在「投递簿 → 存档」导出主线进度，再到新位置导入。
- **键盘操作**　`Z` 撤销，`R` 重来，`H` 提示，`Esc` 返回。通关后，试着点一点夜空。

## 制作与运行

这个游戏始于跨年夜的一小时自由创作。程序和故事由 Codex 制作，插画由 ImageGen 生成，配乐和音效由 Sound 生成。标题字体采用 [Ma Shan Zheng](assets/MaShanZheng-OFL.txt)。

直接打开 [docs/index.html](docs/index.html) 的本地副本就能玩。想修改游戏，可以使用 Node.js 22 在仓库根目录运行以下命令。

```sh
npm ci
npm test
npm run build
```

游戏逻辑在 [src](src/)，关卡与信件在 [letters.mjs](src/letters.mjs)，包含剧情剧透。构建会把代码、字体、插画和音乐打包进 `docs/index.html`。
