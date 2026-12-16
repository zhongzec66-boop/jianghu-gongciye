# 江湖共此夜

《春风浅作序 · 江湖共此夜》在线版与源码。

- 在线浏览（GitHub Pages）：https://zhongzec66-boop.github.io/jianghu-gongciye/
- 完整离线版：从 [Releases](https://github.com/zhongzec66-boop/jianghu-gongciye/releases/latest) 下载原始压缩包，解压后用 Chrome / Edge 打开其中的「江湖共此夜_珍藏版.html」
- 使用说明：[使用说明.txt](使用说明.txt)
- 源码：[源码/](源码/)

在线版按需加载：页面本体、字体、配乐和成员资料直接加载；手势模型放在 `hands/` 目录，只有首次开启「手势控制」时才会下载。离线版则把所有模型、字体、音频与成员资料都内嵌在一个 HTML 中，无需联网。

手机端建议使用系统浏览器打开在线版；手势控制需要浏览器支持 WebGL 并授权摄像头，画面仅在本地处理。

## 源码

源码位于 `源码/` 目录。需要 Node.js 18 或更新版本：

```sh
cd 源码
node rebuild.cjs
```

脚本会依次从完整的离线 HTML（`江湖共此夜_珍藏版.html`）、内嵌模型的 `index.html` 或根目录 `hands/` 模型目录读取模型文件，生成 `dist/` 目录（在线版）和一份新的、包含全部资源的独立网页。生成竖屏成片的步骤见 [使用说明.txt](使用说明.txt)。

## 致谢与许可

作品改编了 Grand Luxury Tree 的部分散开运动、黄金角布局与手势计算，使用 Three.js、MediaPipe Hands 和马善政毛笔楷书。原项目来源：https://github.com/Timo8848/gesture-Christmas_tree-3d_with_photo

完整授权文本见 `源码/` 中的 `GRAND-TREE.txt`、`THREE.txt`、`FONT.txt`、`MEDIAPIPE.txt`，以及 `index.html` 内嵌声明。
