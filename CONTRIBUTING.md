# How to contribute · 贡献指南

## 认领一个游戏

先在 Issue 或班级协作群确认编号、玩法、人数、预计时长和所需道具，避免撞车。以下以 07 号为例。从最新主分支创建独立分支；没有推送权限时先 Fork，再克隆自己的副本。

```powershell
git switch -c game/07-guess
npm ci
npm run dev
```

打开终端显示的地址 → 开始游戏 → 7 号 → 选它！浏览器中已完成的编号需要重新开始才能再选；不要用活动现场的存档调试。

## 页面约定

`src/App.vue` 按两位编号自动加载 `src/games/01/index.vue` 到 `src/games/30/index.vue`。直接替换所认领页面的 `<EmptyGame />`，不改注册表，不重排编号。

```text
src/games/07/
├── index.vue     # 必需，游戏入口
├── data.js       # 可选，题目或规则
├── components/   # 可选，本游戏组件
└── assets/       # 可选，本游戏图片等素材
```

例如，一个点击揭晓答案的页面：

```vue
<script setup>
import { ref } from 'vue'
const revealed = ref(false)
</script>

<template>
  <section class="riddle">
    <p>什么东西越擦越湿？</p>
    <button @click="revealed = !revealed">{{ revealed ? '收起答案' : '揭晓答案' }}</button>
    <p v-if="revealed">毛巾</p>
  </section>
</template>

<style scoped>
.riddle { padding: 3vh; font-size: clamp(20px, 3vw, 48px); }
.riddle button { padding: .5em 1em; }
</style>
```

- 使用 Vue 3、`<script setup>` 和局部样式；不要覆盖全局 body、button 或操作其他游戏的 DOM。不要在模块加载时启动计时器，卸载时清理监听、音频和计时器。
- 外层统一管理编号、返回标题、返回重选、完成并返回、存档。游戏不要直接操作文件、Electron IPC 或全局进度。需要保存局内进度时先讨论数据格式和兼容性。
- 素材使用相对路径、本地打包，注明来源及授权；避免外部 CDN、联网依赖和未经同意的个人信息。新增 npm 依赖先沟通，再一并提交锁文件。

## 验收与提交

1. 运行 `npm test` 和 `npm run build`，离线打开 `dist/index.html`。检查 1366×768、1920×1080 下文字清晰、操作可见，主持人能顺利返回。
2. 验证取消选择、返回重选、完成后禁选、继续游戏、重新开始。修改桌面功能时按 [打包说明](README.md#windows-打包与安装包) 跑桌面测试；如改动 01 或 30 号，请同步检查 `tests/desktop.cjs` 中的占位页断言。
3. 只提交相关源码和授权素材，不提交构建目录、缓存、存档或密钥。

```powershell
git add src/games/07
git diff --cached --check
git commit -m "feat(game-07): 添加猜谜游戏"
git push -u origin game/07-guess
```

提交 Pull Request 时列明编号、主持人操作步骤、截图、素材来源、通过和未通过的测试。修复问题时附复现步骤、预期和实际结果；没有条件验证的环境请标为未测试。
