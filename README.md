# 请月亮吃饭

一件可以在平常夜晚玩的小小互动作品。写下一句心愿，给月亮摆一桌饭，再读一封只有一句话的回信。

<p align="center">
  <img src="./小工具工程/src/moonaltar.webp" width="256" alt="一轮明月照着两盏烛火，桌前的水碗里也有一枚小小的月亮">
</p>

## [在线试玩](https://belendali.github.io/moon-supper/)

手机竖屏打开即可体验，桌面上也可以用鼠标操作。点右上角「EN」切换到英文，点「中」切回中文。心愿只留在当前页面。需要离线体验时，下载 [请月亮吃饭.html](./请月亮吃饭.html)，再用浏览器打开。

**Dinner with the Moon** · [Play in your browser](https://belendali.github.io/moon-supper/) and tap **EN** at the top right. Write a wish, set the table and offer incense to receive a note from the Moon.

1. **许愿**　点红纸上的字写下心愿，或点「换一句」。把纸折好，压在碗底。
2. **摆供**　左右滑动，看看二十四件供品各自的寓意。把喜欢的供品拖到桌上，摆好后还能挪动。试试轻点水碗。
3. **祈福**　向烛火借火，持香三拜，插香入炉，等月亮回信。

作品从民间拜月习俗中取意。折纸、摆供和祈福的互动顺序是为作品设计的。详见[玩法、民俗出处与制作说明](./小工具工程/README.md)。

## 本地构建

安装 Node.js、npm 和 `zip` 后，在仓库根目录执行以下命令。

```sh
cd 小工具工程
npm ci
npm test
npm run build
```

构建会生成 `小工具工程/dist/`，并在仓库根目录更新单文件 HTML 和[离线小工具包](./请月亮吃饭.zip)。

推送到 `main` 后，[GitHub Actions](./.github/workflows/pages.yml) 会运行测试并构建项目，将 `小工具工程/dist/` 发布到 GitHub Pages。
