# 江湖共此夜

《春风浅作序 · 江湖共此夜》在线版与源码。

- 在线浏览（GitHub Pages）：https://zhongzec66-boop.github.io/jianghu-gongciye/
- 完整离线版：从 [Releases](https://github.com/zhongzec66-boop/jianghu-gongciye/releases/latest) 下载原始压缩包，解压后用 Chrome / Edge 打开其中的「江湖共此夜_珍藏版.html」
- 使用说明：[使用说明.txt](使用说明.txt)
- 源码：[源码/](源码/)

在线版做了两级加载：GitHub Pages 上的 `index.html` 只是一个约 2 KB 的引导页，会从 jsDelivr CDN 拉取完整的 `site.html`（压缩传输约 880 KB），CDN 不可用时会自动回退到 GitHub Pages；实际页面里的手势模型放在 `hands/` 目录，只有首次开启「手势控制」时才会从 CDN 下载。离线版则把所有模型、字体、音频与成员资料都内嵌在一个 HTML 中，无需联网。

手机端建议使用系统浏览器打开在线版；手势控制需要浏览器支持 WebGL 并授权摄像头，画面仅在本地处理。

## 源码

源码位于 `源码/` 目录。需要 Node.js 18 或更新版本：

```sh
cd 源码
node rebuild.cjs
```

脚本会依次从完整的离线 HTML（`江湖共此夜_珍藏版.html`）、内嵌模型的 `index.html` 或根目录 `hands/` 模型目录读取模型文件，生成 `dist/` 目录（在线版）和一份新的、包含全部资源的独立网页。生成竖屏成片的步骤见 [使用说明.txt](使用说明.txt)。

## 更新在线版

修改 `源码/` 或更换 `hands/` 里的模型后，在仓库根目录运行：

```sh
node tools/build-online.cjs
```

脚本会重新生成 `site.html`（完整页面）和 `index.html`（引导页），并把页面版本号写入引导页。提交并推送后，GitHub Pages 会自动发布。jsDelivr 的 `@main` 分支解析可能短时间返回旧版，建议让引导页引用**站点提交的完整 SHA**：先推送新的 `site.html`，再用该次提交的 SHA 重新生成 `index.html` 并再次提交推送。

```sh
SITE_REF=<site.html 所在提交的完整 SHA> node tools/build-online.cjs
```

如果只是临时排查旧缓存，可用浏览器打开下面这个地址清一次 jsDelivr 的 `@main` 分支缓存（返回 finished 即成功；只清单个文件有时不会更新分支解析）：

```text
https://purge.jsdelivr.net/gh/zhongzec66-boop/jianghu-gongciye@main
```

`tools/online-shell.html` 是引导页模板，CDN 地址写死在 `tools/build-online.cjs` 顶部；如果仓库改名或改用自己的域名，请同步修改。

## 与「春风浅作序」网站版联动

星夜树可以从搭好的网站读取已审核成员上传的头像，按昵称（含 `alias`）对应到原有 78 个位置上，只更新照片，不新增位置。配合的 Flask 网站版需要提供只读跨域访问的 `GET /state`（成员数组含 `nick`、`pic`）和 `GET /pic/<name>`。

从网站导航的「星夜」入口打开时，会带上 `?api=网站地址`，例如：

```text
https://zhongzec66-boop.github.io/jianghu-gongciye/?api=https://your-site.example.com
```

页面会定时静默刷新成员照片；成员在网站版「我的江湖」里上传或更换头像后刷新星夜页即可看到，不需要重新部署。当前仓库的默认联动网站已设为 `https://chunfeng.duckdns.org`，所以直接打开 GitHub 星夜链接也会读取该站点的成员照片。需要换站点时可在构建时覆盖默认网站地址后重新生成并发布：

```sh
GUILD_API=https://your-site.example.com node tools/build-online.cjs
```

PowerShell 对应写法为 `$env:GUILD_API='https://your-site.example.com'; node tools/build-online.cjs`。更新后记得按上一节的方法清一次 jsDelivr 缓存。

## 致谢与许可

作品改编了 Grand Luxury Tree 的部分散开运动、黄金角布局与手势计算，使用 Three.js、MediaPipe Hands 和马善政毛笔楷书。原项目来源：https://github.com/Timo8848/gesture-Christmas_tree-3d_with_photo

完整授权文本见 `源码/` 中的 `GRAND-TREE.txt`、`THREE.txt`、`FONT.txt`、`MEDIAPIPE.txt`，以及 `index.html` 内嵌声明。
