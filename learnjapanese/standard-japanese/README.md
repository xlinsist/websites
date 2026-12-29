# 新标日初级上册 · 日语学习手帖

[在线学习](https://xlinsist.github.io/websites/learnjapanese/standard-japanese/) · [返回日语小站](https://xlinsist.github.io/websites/learnjapanese/)

在线版按需加载插画和朗读。点击页尾的「下载离线版」或用浏览器打开仓库里的 `offline.html` 即可离线自学。课文、译文、标音、朗读和插画都在这一个文件里。无需安装播放器或启动服务器。只有主动打开参考资料的外部链接才会访问网络。

## 自学

- 点横幅左上角的单元名或目录旁的「切换单元」，再选课次。每个单元会分别记住上次打开的课次和栏目。
- 「基本课文」含四个基本句及后续会话。「应用课文」按人物和场景展开。每课有六个语法要点，每个都配有可以跟读的课文例句。
- 点日文查词义，点假名或罗马音查看这一拍的读法。可以分别收起假名、罗马音、音调或中文。
- 点喇叭朗读一句，点「连续播放」依次朗读当前栏目。跟读时会高亮当前拍和对应词语。按空格可暂停或继续，Esc 可收起卡片或停止朗读。
- 按 `/` 搜索全册，也可限定单元。按书签收藏句子。收藏和学习位置需要浏览器允许本地存储。移动或重命名文件、更换浏览器后，原有记录可能无法读取。

| 单元 | 标题 | 课次 |
| --- | --- | --- |
| 一 | 小李赴日 | 1–4 |
| 二 | 小李的公司生活 ① | 5–8 |
| 三 | 小李在箱根 | 9–12 |
| 四 | 小李的公司生活 ② | 13–16 |
| 五 | 小李在日本迎新春 | 17–20 |
| 六 | 再见！日本 | 21–24 |

## 构建

进入仓库的 `learnjapanese/standard-japanese/` 目录。使用 Python 3.12 和仓库内的素材即可构建两个版本，无需重新合成语音或绘制图片。

```sh
python build.py --check
python build.py
```

`--check` 逐字节核对现有的 `index.html` 和 `offline.html`，不会写入文件。修改源文件后运行 `python build.py` 重新生成两份 HTML，再运行检查。

| 路径 | 用途 |
| --- | --- |
| `src/template.html`、`src/style.css`、`src/app.js` | 网页模板、手机和电脑布局、跟读及搜索交互 |
| `src/data/units.json`、`src/data/l1.json` 至 `l24.json` | 单元名称、分词、平假名、中文翻译和场景说明 |
| `src/data/grammar*.json`、`src/data/words*.json` | 语法要点和词条。语法例句的行号从 0 开始，包含场景行 |
| `audio/`、`src/voice/timing/` | 610 段朗读与同名的逐拍时长和重音数据。两个版本共用同一套 MP3 |
| `art/`、`src/covers/` | 在线版的横幅和缩略图，离线版的高清插画 |

## 浏览器测试

以下测试和重绘插画需要 Python Playwright 与 Chromium。脚本优先使用系统路径中的 `chromium`，也支持 Playwright 自带的浏览器。

```sh
python test/check_pages.py
python test/check.py
```

第一项通过本地 HTTP 服务检查首页入口、按需加载、收藏、搜索、连续播放、离线下载和全部音频的一致性。第二项在断网环境中检查离线版的音频解码、逐拍高亮、长句滚动和 14 种屏幕宽度。截图保存在 `test/screenshots/`。

## 维护素材

- 修改 `src/illustrate.js`、`src/urban.js` 或 `src/season.js` 后，运行 `python src/art.py` 重绘两版图片。也可在命令末尾加单元编号，只重绘指定单元。
- 朗读使用 VOICEVOX Nemo。音调折线供跟读参考。第 24 课森用中文道别的部分保留在场景说明里。使用音频时请保留[署名和使用条款](src/voice/credits.txt)。
- 仅在需要重新合成时，按 [synthesize.py](src/voice/synthesize.py) 文件开头的说明准备依赖、模型和运行库。可通过 `VOICE_WORK` 指定本地资源目录，默认使用本目录下的 `.voice-work/`。先运行 `python src/voice/synthesize.py --check` 检查读音。运行 `python src/voice/synthesize.py --workers 4` 会重写缺少缓存或内容已改变的 MP3 和配套 JSON。首次合成时若没有缓存，会处理全册。
- 更新素材后重新构建。网站首页入口在 `../index.html`。源码和测试保存在 `main`，GitHub Pages 使用 `gh-pages` 中的 `index.html`、`offline.html`、`audio/` 和 `art/`。

## 资料

课文对照《新版中日交流标准日本语》初级上册的公开学习笔记整理。参考 [BingoJP](https://github.com/bingoyesbingoyes/BingoJP/blob/main/data/lessons.json)、[LearnJapan](https://github.com/wizicer/LearnJapan/blob/gh-pages/_data/lessons.yml) 和 [Whiteboard](https://github.com/bingwb/Whiteboard/tree/main/2026/Japanese/text/elementary)。中文译文、词义、场景说明和语法解说为学习用整理，不同印次的标点、数字与汉字写法可能略有差异。
