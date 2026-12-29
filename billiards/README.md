# 桌球练习室

[在线练习](https://xlinsist.github.io/websites/billiards/) · [返回小站集](https://xlinsist.github.io/websites/)

九关基础训练和自由摆球练习。下载 `index.html` 后可以用浏览器直接打开。图形、脚本和样式都包含在文件里。练习成绩保存在浏览器本地，离线文件和线上页面的记录相互独立。

## 修改与构建

在仓库的 `billiards/` 目录下运行以下命令。构建和物理测试只使用 Node.js 内置模块。

```sh
node build.cjs
node build.cjs --check
node --test test/physics.test.cjs
```

修改 `src/` 后运行构建，提交源码和生成的 `index.html`。`--check` 仅核对生成结果，不写入文件。

| 源文件 | 内容 |
| --- | --- |
| `src/page.html`、`src/style.css` | 网页模板、桌面和手机布局 |
| `src/lessons.js` | 九关练法、击点、档位和本地成绩 |
| `src/physics.js` | 球路、摩擦、碰撞、碰库、旋转与落袋的教学模拟 |
| `src/felt.js`、`src/icons.js` | 球台、球杆、球体和关卡图标 |
| `src/main.js`、`src/game.js` | 控件、输入、演示、回放和过关判定 |
| `src/diagram.js` | 不同视角的实台动作图解 |

## 浏览器测试

可选的端到端测试需要 Playwright 和 Chromium。它在离线浏览器中依次完成九关，检查自由击球，以及刷新后能否读回成绩。

```sh
npm install --no-save --no-package-lock playwright
npx playwright install chromium
node --test test/browser.cjs
```

已有 Chromium 时可将环境变量 `CHROMIUM_PATH` 设为可执行文件路径，跳过浏览器安装。
