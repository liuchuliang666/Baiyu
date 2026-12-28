# 武钢三中高三十五班元旦联欢趣味小游戏

Electron + Vue 3 联欢抽奖应用。标题页提供开始、继续和全屏；抽奖页有 30 个编号，子页面目前为占位页。参与开发请看 [How to contribute / 贡献指南](CONTRIBUTING.md)。

## 开发与预览

在仓库根目录打开 PowerShell，使用 Windows 10/11 x64、Node.js 22.12+ 或 24 LTS（x64）和 npm。首次安装需要联网下载 Electron。

```powershell
npm ci
npm run dev     # 浏览器开发服务器，按 Ctrl+C 结束
npm run build   # 离线网页：用 Edge 或 Chrome 打开 dist/index.html
npm start       # 重新构建并启动 Electron
```

若从其他 Electron 应用的终端运行，请先执行 `Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue`。浏览器使用 localStorage，不与桌面存档互通。

## Windows 打包与安装包

构建前先关闭正在运行的旧版。下面两种方式任选一种；安装包命令不依赖免安装目录。

| 目标 | 命令 | 分发内容 |
| --- | --- | --- |
| 免安装版 | `npm run pack` | `release/Class15/` 整个文件夹，不能只复制 exe |
| 安装向导 | `npm run installer` | 只需发送 `release/Class15-Setup-0.1.0-x64.exe`，版本取自 package.json |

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
