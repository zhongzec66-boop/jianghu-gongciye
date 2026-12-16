# 江湖共此夜

《春风浅作序 · 江湖共此夜》在线版与源码。

- 在线浏览（GitHub Pages）：https://zhongzec66-boop.github.io/jianghu-gongciye/
- 电脑离线版：下载 [index.html](index.html) 后用 Chrome / Edge 打开
- 使用说明：[使用说明.txt](使用说明.txt)

所有模型、字体、音频与成员资料都内嵌在 `index.html` 中，无需安装程序。手机端建议使用系统浏览器打开在线版；手势控制需要浏览器支持 WebGL 并授权摄像头，画面仅在本地处理。

## 源码

源码位于 `源码/` 目录。需要 Node.js 18 或更新版本：

```sh
cd 源码
node rebuild.cjs
```

脚本会从根目录的 `index.html`（或同名的 `江湖共此夜_珍藏版.html`）提取本地模型，生成 `dist/` 和一份新的独立网页。生成竖屏成片的步骤见 [使用说明.txt](使用说明.txt)。

## 致谢与许可

作品改编了 Grand Luxury Tree 的部分散开运动、黄金角布局与手势计算，使用 Three.js、MediaPipe Hands 和马善政毛笔楷书。原项目来源：https://github.com/Timo8848/gesture-Christmas_tree-3d_with_photo

完整授权文本见 `源码/` 中的 `GRAND-TREE.txt`、`THREE.txt`、`FONT.txt`、`MEDIAPIPE.txt`，以及 `index.html` 内嵌声明。
