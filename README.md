# MyIELTS · 雅思 6.5 个人备考

用浏览器打开 `index.html` 即可离线学习。也可以在此目录运行 `python -m http.server 8000 --bind 127.0.0.1`，访问 [本地网站](http://127.0.0.1:8000/)。

## 制订个人计划

默认按学术类备考，听力和阅读各以 7.0 为目标，写作和口语各以 6.0 为目标。分项目标是本计划的建议组合。总分计算采用 [IELTS 官方评分规则](https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail)。

- 首次打开会优先读取旧版保存的考试日期。默认周期 12 周，每天 90 分钟。点右上角齿轮可修改目标日、时长和重点科目。
- 在「记录模考」中输入最近一次完整模考的四科分数。自动模式会为距离目标最远的科目分配更多时间。可以在「学习记录」中修改或删除成绩。
- 「开始今日学习」会优先继续未完成的任务。做完一组练习自动打卡，纸质材料练习可手动勾选。
- 「专项练习」支持选择主题或题号段。词汇、听写、同义替换和短文判断自动核对答案。翻译、作文和口语提供对照或自查要点，由学习者自行判断掌握情况。
- 「错题本」支持分科筛选和重练。点开「学习记录」中的日期可回看作答笔记。

计划、草稿、打卡、错题和成绩保存在当前浏览器的本地存储中。固定使用同一浏览器和网址，直接打开本地文件与通过本地网址访问的数据各自保存。清除站点数据也会清除进度。

## 学习材料

供个人非商业学习使用。词汇、音频、阅读考点词、翻译素材整理自本地参考项目 [my-ielts](https://github.com/hefengxian/my-ielts)。共收录 3,674 条主题词汇、179 条听写音频、376 个阅读考点词、100 句翻译。阅读题重新编写英文释义，另配 4 篇判断题短文、16 组口语话题和 6 组作文题。站内练习用于日常训练，模考分数由用户单独录入。

## 首页插画

[伦敦插画](assets/london.png) 使用内置 imagegen 生成。生成提示词如下。

> Use case: illustration-story. A single panoramic 3:1 landscape illustration, 2304x768, for a very wide study dashboard banner. An exceptionally charming, relaxed, hand-drawn travel journal illustration of London in spring sunshine. Composition vitally important: continuous very pale warm vanilla cream paper sky; entire left 30% almost empty warm cream negative space fading into the scene, no objects there except a little paper airplane in the sky around x=32% with loopy dotted hand drawn trail. All artwork visually weighted RIGHT. Across right two-thirds, draw London's Big Ben clock tower with ornate ochre yellow detailing and dark blue spire at 67% x (full spire within frame with 10% margin above!), the warm honey Houses of Parliament, a distinct bright vermilion red vintage double-decker bus in 3/4 side view traveling on a blue-green Westminster bridge across the bottom mid foreground at x=60%, the large delicate London Eye in the background to the right of Big Ben at x=84%, and a little Thames boat. A few birds, soft white clouds, sparse minty sky patches and low distant light muted blue skyline, soft blue river reflections. Lush clusters of spring leafy olive green trees and shrubs with tiny yellow flowers anchor far right edge and bottom right corner. Very pleasing, organic, lightly whimsical fine dark navy wobbly pen linework with detailed architecture, bold flat gouache watercolor fills with subtle granular paper texture and pencil hatches, like a premium illustrated editorial postcard. Light, airy, optimistic colors, distinct shapes and clean negative space. Keep subjects visible in a wide crop, no borders. No words, no text, no letters, no numbers, no logos or watermark, no UI.
