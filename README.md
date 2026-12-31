# 武钢三中高三十五班元旦联欢趣味小游戏

《白羽》v1.0.0 · 基于 Vue 3 的互动晚会，提供静态网页版和 Electron 桌面版。可从剧情进入八场节目、三次中场互动与四种结局，也可以从首页直接玩 30 格小游戏。每场晚会独立保存剧情、书签和奖池。参与开发请看 [贡献指南](CONTRIBUTING.md)。

## 部署静态网页版

1. 有成品时解压 `Class15-Web-1.0.0.zip`，将里面的 `index.html` 和 `assets/` 一起上传。自行构建时先按下节安装依赖，再安装含 libx264 的 FFmpeg 并加入 PATH，执行 `npm run build:web`，只上传 `release/web/` **里面**的内容。不要把源码、缓存或个人存档放上服务器。
2. 支持域名根目录和子目录（如 `https://example.org/party/`，注意末尾斜杠），无需 Node 服务、数据库或路由回退。开启 HTTPS，保留文件名大小写，确保服务器正确返回 JS、CSS、MP4、M4A、MP3、WebP 的 MIME 类型，支持视频 Range 请求（206）。建议 HTML 不做长期缓存，先更新资源再更新首页。
3. 用手机竖屏和横屏各试一次：点开始解锁声音，进入小游戏后刷新验证进度，再播放一段视频并拖动进度。推荐近期 Safari、Chrome 或 Edge。部分内置浏览器限制全屏、自动播放或本地存储，请改用系统浏览器。现场网络不稳定时建议使用桌面版。

网页用 `localStorage` 的 `class15` 键；存档不上传，也不跨设备、浏览器或域名同步。同源子目录共享存档，部署不同班级版本建议使用不同子域名。清除站点数据会删除进度。**对外开放前请确认肖像、姓名、音乐及视频的传播授权**；班内回看建议在服务器设置访问限制。静态资源可被访客下载，不能用前端隐藏按钮代替权限控制。

### 腾讯云 EdgeOne Makers：从 Gitee 自动部署

**推荐：发布现成网页。** 在控制台选择生产分支 `web`，框架 Other，根目录和输出目录均为 `./`，安装和构建命令留空（必填时填 `echo skip`）。不需要把 `web` 合并回 `main`。

在 `main` 开发，先执行 `npm run deploy:web -- --dry-run` 对比本地缓存的 `origin/web`，不推送。完成测试并提交源码后执行 `npm run deploy:web`。它会获取远程网页基线，在临时目录构建和检查，仅在内容变化时向 `web` 追加提交，触发已配置的部署。不会自动推送 `main`，请单独备份源码。首次使用单分支克隆时先执行 `git fetch origin refs/heads/web:refs/remotes/origin/web`。若远程推送冲突，请检查他人改动，不要强推。

**另一种方式：由云端构建源码。** 仅在希望直接从 `main` 构建时使用以下配置，不要与上面的静态分支配置混用。

导入仓库，选择生产分支 `main`、框架 `Vite`、根目录 `./`、输出目录 `dist`。使用 Node.js 22.12+ 或 24，安装命令 `npm ci --ignore-scripts`，构建命令 `npm run build:edgeone`。不要用默认的 `npm run build`，它为桌面版保留大视频。部署成功后，推送到生产分支可触发自动更新。

云端无需 FFmpeg。`edge-media/` 内为预先转换的 H.264/AAC 版本。替换节目时同步替换对应的同名 MP4，更新 `edge-media/sources.json` 中原文件的 SHA-256（小写）。构建会检查源文件指纹、映射命中及 24 MB 单文件预算。需要在本地复测时注意该命令会重新生成 `dist/`。

## 用 AI 工具改成自己的晚会

在 DeepSeek Harness 或其他支持本地项目的编程助手中打开仓库根目录。先 `git switch -c customize-party`，将有权使用的素材放在独立目录。不要把含个人信息的照片、存档或密钥直接发给模型。每次只改一个模块，先审方案，再看差异、运行测试；不满意可切回原分支。

| 想改什么 | 先让助手阅读 | 验收重点 |
| --- | --- | --- |
| 班名、封面、致谢 | `index.html`、`src/App.vue`、`src/Party.vue`、`src/visual/Title.vue`、`prompts/致谢.txt` | 首页、关于和片尾一致，保留寄语分隔行 |
| 剧情与结局 | `prompts/galgame/story.md`、`src/story/script.js`、`src/story/flow.mjs`、`src/story/scenes.mjs` | 实际台词来自 JS；改行数后复核黑屏切点、CG、分值与回忆分支 |
| 换节目或视频 | `electron/programs.json`、`src/stage/Stage.vue`、`prompts/programs/`、`scripts/web.mjs` | 名称与编号一致，检查字幕、播放时间点及手机编码兼容 |
| 题库、奖池 | `src/games/`、`src/party.mjs`、`electron/save.cjs`、`tests/save.test.cjs` | 网页和桌面校验一致，旧存档不重抽，奖品总数与格数相符 |

可以直接复制下面的指令，把方括号内容换成你的需求：

```text
先只读 README、贡献指南及相关源码，列出把晚会改成[班级和主题]的最小改动清单。
第一步只替换首页标题、班名和致谢，不动剧情分支、存档格式和奖池。缺少的素材请列清单，不要自行联网下载。等我确认再修改。
```

```text
把[第 02 场]替换为我提供的[视频路径、节目名和表演者]，检查旧节目特效是否仍适用。
保留节目 ID、返回剧情和断点续播。修改后运行 npm test、npm run build:web 和 node tests/web.mjs，报告失败项与 git diff 摘要，不要自动提交或推送。
```

`node tests/web.mjs` 使用本机 Edge 在子目录模拟六种触屏尺寸；使用 Chrome 时可先设置 `$env:BROWSER_CHANNEL='chrome'`。模拟不能代替真机试播。大视频首次转换需要时间，后续按内容复用 `release/web-media/` 缓存。

## 开发与预览

在仓库根目录打开 PowerShell，使用 Windows 10/11 x64、Node.js 22.12+ 或 24 LTS（x64）和 npm。首次安装需要联网下载 Electron。

```powershell
npm ci
npm run dev     # 浏览器开发服务器，按 Ctrl+C 结束
npm run build   # 离线网页：用 Edge 或 Chrome 打开 dist/index.html
npm run build:web # 静态服务器版：release/web/，需 FFmpeg
npm start       # 重新构建并启动 Electron
```

若从其他 Electron 应用的终端运行，请先执行 `Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue`。浏览器使用 localStorage，不与桌面存档互通。

## Windows 打包与安装包

构建前先关闭正在运行的旧版。下面两种方式任选一种；安装包命令不依赖免安装目录。

| 目标 | 命令 | 分发内容 |
| --- | --- | --- |
| 免安装版 | `npm run pack` | `release/Class15/` 整个文件夹，不能只复制 exe |
| 安装向导 | `npm run installer` | 只需发送 `release/Class15-Setup-1.0.0-x64.exe`，版本取自 package.json |

**双击无窗口且未生成存档？** 部分工作区内 Electron 在加载应用前就会退出（曾观察到退出码 `0x80000003`）。请将整个 `release/Class15` 复制到工作区以外的可写新目录再启动，或用安装包安装到默认位置。换目录后不会自动同步新构建，更新前请备份存档。桌面测试在系统临时目录的独立副本上运行。

仅生成安装向导需要额外安装 [Inno Setup 6](https://jrsoftware.org/isdl.php)。将编译器所在目录加入 PATH，或在当前终端指定完整路径：

```powershell
$env:ISCC = 'C:\Program Files (x86)\Inno Setup 6\ISCC.exe' # 按实际路径修改
npm run installer
```

默认安装到 `%LOCALAPPDATA%\Programs\Class15`，不需要管理员权限，创建桌面和开始菜单快捷方式。建议保留默认路径，勿选择 Program Files 等受限目录。当前安装包未签名。卸载请通过 Windows 设置 → 应用。发新版时更新 package.json 和锁文件版本，保持安装脚本的 AppId 不变。

**发布前**：`npm test` 检查存档；`npm run pack` 后执行 `npm run test:desktop` 在副本上验证。用测试机离线安装，验证启动、全屏、选择、关闭重开、继续游戏和升级保留进度。编译成功不代表已通过桌面验收。

## 存档和升级

- 桌面版将 `party-save.json` 放在 exe 同目录，开发时在项目根目录。`version` 为格式版本，`current` 为当前编号或 null，`done` 为已完成编号数组。确认选择即保存，重开后点“继续游戏”恢复编号，不恢复小游戏内部临时状态。
- 安装包从全新临时目录构建，不打入试玩记录；升级时选择原目录。卸载不会主动删除运行时产生的存档。换机前请关闭应用并单独备份该文件。
- 免安装打包会复用输出目录。分发前请使用全新输出目录，避免带上旧资源或个人存档。目录不可写或存档损坏时应用提示并停止，不会自动改用其他路径。
