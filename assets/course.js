'use strict';

const subjects = {
  vocab: { label: '词汇', icon: 'cards', title: '核心词汇记忆', unit: '词',
    tip: '读出单词，回忆词义。选完后结合例句再读一次。' },
  listening: { label: '听力', icon: 'headphones', title: '听力考点词听写', unit: '词', target: 7,
    tip: '先听一遍再拼写，核对词尾和空格。错词隔天再听一遍。' },
  reading: { label: '阅读', icon: 'book-open-text', title: '阅读同义替换', unit: '题', target: 7,
    tip: '先判断词义，再对照相关表达。回到文章中，检查主语、范围和程度是否一致。' },
  writing: { label: '写作', icon: 'pencil-line', title: '写作句子翻译', unit: '句', target: 6,
    tip: '先找主谓，再补充修饰成分。对照参考译文，检查时态、搭配和单复数。' },
  speaking: { label: '口语', icon: 'microphone', title: '口语话题练习', unit: '组', target: 6,
    tip: '先直接回答，再用一个具体细节展开。第二遍尽量减少停顿和重复。' }
};
const skillKeys = Object.keys(subjects).filter(key => subjects[key].target);
const goals = {
  listening: '完整套题以答对约 30 / 40 为参照。先盲听，再检查漏听、拼写和单复数，最后脱稿复听。',
  reading: '学术类套题以答对约 30 / 40 为参照。每道错题标出原文依据，区分反驳和未提及。',
  writing: '小作文先写整体趋势，再用数据支持。大作文回应题目每一问，每个主体段展开一个观点并举例。',
  speaking: '用原因和经历扩展简答。长回答按时间顺序展开，回听时标出影响理解的长停顿和发音问题。'
};

const stages = [
  ['基础巩固', '摸清起点，积累常用表达', '用一套完整模考记录四科起点。每天听写高频词，整理阅读替换词，用简单句描述自己的经历。', '完成一次模考，能说清四科最常出错的地方。'],
  ['题型突破', '从关键词回到完整语境', '听力重点练转折和更正信息，阅读练判断题。写作从翻译过渡到主题段，口语练习 1 分钟列提纲。', '每周完成一篇限时阅读、一次听力精听和两次口语复述。'],
  ['限时强化', '稳定听读，补齐输出短板', '听力整套连续做完，阅读 60 分钟内完成三篇。交替限时练习大小作文，口语录音后重讲一次。', '用完整试卷检查听读是否接近各 30 题，写说按四项标准复盘。'],
  ['考前冲刺', '模拟真实考试节奏', '每周按考试顺序完成一次整套模考，把错题按原因分组。考前两天减少新题，集中复习反复出错的内容。', '比较近两次模考的总分和各科目标，优先复习仍有差距的科目。']
];

bank.speaking = [
  ['家乡', 1, 'Where is your hometown? What do you like most about it? How has it changed in recent years?', '选一个熟悉的街区，用过去和现在的对比讲出变化。'],
  ['一次难忘的旅行', 2, 'Describe a journey you enjoyed. Say where you went, who you travelled with, what happened and why you remember it.', '用出发、意外、结果串起经历，最后说明感受。'],
  ['学习与工作', 1, 'Do you work or are you a student? What is the best part of a typical day? Is there anything you would like to change?', '给出一个普通工作日或上课日的具体例子。'],
  ['公共交通', 3, 'Why do some people prefer cars to public transport? How could cities encourage more people to take the bus?', '分别从通勤时间和出行成本讨论，再给一个改进方法。'],
  ['一本有用的书', 2, 'Describe a book that taught you something. Say how you found it, what it was about and how you used what you learnt.', '描述读书前后的一个具体变化。'],
  ['休闲活动', 1, 'What do you do in your free time? Do you prefer to spend it alone or with friends? Why?', '解释偏好，补充上个周末的一段经历。'],
  ['网络学习', 3, 'What skills are best learnt online? What can a teacher offer that a video cannot?', '用一项技能比较两种学习方式。'],
  ['帮助过你的人', 2, 'Describe a person who helped you. Say who they were, what you needed, what they did and how you felt afterwards.', '讲清楚当时的困难、对方的行动和后来的结果。'],
  ['居住环境', 1, 'What is your neighbourhood like? Where do you go to relax nearby? Would you like to live there in the future?', '用两个具体场所支撑回答。'],
  ['城市绿地', 3, 'Who benefits most from city parks? Should cities spend more money on parks or on sports facilities?', '比较两类人群的需求，解释预算取舍。'],
  ['学会的新技能', 2, 'Describe a skill you learnt recently. Say why you chose it, how you practised, what was difficult and how it helps you today.', '说明最难的一步，以及你是怎么跨过去的。'],
  ['音乐', 1, 'When do you usually listen to music? Has your taste changed since you were a child? How often do you go to concerts?', '用一首歌或一次现场经历说明偏好。'],
  ['值得推荐的地方', 2, 'Describe a place you would recommend to a visitor. Say where it is, how to get there, what to do and what makes it special.', '像给朋友介绍路线一样讲述，加入一种声音或气味。'],
  ['职业选择', 3, 'How important is salary when choosing a job? Why do people change careers? Should schools offer more career advice?', '先表明立场，再给出一个例外情况。'],
  ['照片', 1, 'Do you take many photos? What do you normally photograph? Do you like sharing pictures with other people?', '选一张印象深的照片，说明拍摄原因。'],
  ['一次改变计划的经历', 2, 'Describe a time you changed your plans. Say what the original plan was, why you changed it and how things turned out.', '用过去时交代经过，再用现在的视角评价。']
].map(([topic, part, prompt, hint]) => ({ topic, part, prompt, hint }));

bank.passage = [
  {
    topic: '社区图书馆',
    text: 'When Westford Library extended its opening hours last April, the council expected most evening visitors to be university students. A survey conducted three months later found that workers studying for professional qualifications made up the largest group. Although more people now use the building, the number of printed books borrowed each month has remained almost unchanged.',
    questions: [
      ['The survey was carried out after the new hours were introduced.', 'True', 'three months later 表明调查发生在调整时间之后。'],
      ['University students were the largest group of evening visitors in the survey.', 'False', '大学生是预期的主力。调查中人数最多的是在职备考者。'],
      ['The library hired extra staff to cover the evening hours.', 'Not Given', '文中没有说明人员安排。']
    ]
  },
  {
    topic: '城市树木',
    text: 'In a two-year trial, the city planted trees on the western side of six school playgrounds. Researchers recorded the surface temperature of the playgrounds at noon and again at three in the afternoon. The largest difference between shaded and unshaded areas was observed during the later measurement. The team did not collect any data on air temperature.',
    questions: [
      ['Measurements were taken twice on each observation day.', 'True', 'at noon 和 at three 对应两次测量。'],
      ['The greatest temperature difference was recorded at midday.', 'False', 'the later measurement 指下午三点。'],
      ['The trees were chosen because they grow quickly.', 'Not Given', '文中没有说明选择树种的原因。']
    ]
  },
  {
    topic: '远程办公',
    text: 'An engineering firm let volunteers work from home on Fridays for a six-month pilot. Participants reported fewer interruptions, but managers saw no change in the average time needed to finish a project. After the pilot, the company offered the arrangement to every employee, including those who had not joined the trial.',
    questions: [
      ['The trial involved only people who chose to take part.', 'True', 'volunteers 说明试点为自愿参加。'],
      ['Projects were completed faster on average during the trial.', 'False', 'no change 与 faster 矛盾。'],
      ['Most employees worked from home after the pilot.', 'Not Given', '所有人都获得了选择权，实际人数未提及。']
    ]
  },
  {
    topic: '海鸟调查',
    text: 'A coastal survey once relied on photographs taken from aircraft. Since 2020, volunteers have counted nesting birds from fixed points on the shore. This method costs less, but it leaves several small islands outside the survey area. Scientists still use the older images to estimate how many birds nested on those islands in the past.',
    questions: [
      ['Every island is included in the current count.', 'False', 'several small islands outside the survey area 说明覆盖范围有限。'],
      ['The old photographs still have a research use.', 'True', 'still use the older images 表明照片仍有用途。'],
      ['The number of nesting birds has risen since 2020.', 'Not Given', '文中比较的是调查方法，没有给出数量变化。']
    ]
  }
].flatMap(({topic, text, questions}) => questions.map(([prompt, answer, hint]) => ({topic, text, prompt, answer, hint})));

bank.essay = [
  ['教育与就业', 2, 'Some people believe universities should prepare students for specific jobs. Others think universities should provide a broad education. Discuss both views and give your own opinion.', '分别解释职业技能和通识教育的价值，再明确自己的取舍。'],
  ['出行方式', 1, 'The figures show how residents of a city travelled to work in 2000 and 2020. Summarise the main features and make relevant comparisons.\n\nMode · 2000 → 2020\nCar · 58% → 41%\nBus · 25% → 27%\nBicycle · 7% → 19%\nWalking · 10% → 13%', '总览指出汽车仍占首位但占比下降，再比较骑行增幅和公交变化。'],
  ['环境保护', 2, 'Governments should charge households according to the amount of waste they produce. To what extent do you agree or disagree?', '表明同意程度，用具体例子说明激励效果及执行难点。'],
  ['图书馆使用量', 1, 'The figures show annual visits to three libraries in thousands. Summarise the main features and make relevant comparisons.\n\nLibrary · 2010 / 2015 / 2020\nCentral · 90 / 85 / 75\nNorth · 40 / 55 / 80\nWest · 20 / 25 / 25', '指出 North 超过 Central，比较增长和持平的时期。注意单位为千人次。'],
  ['远程办公', 2, 'More employees are working from home for part of the week. Do the advantages of this development outweigh the disadvantages?', '比较通勤时间和团队协作成本，明确哪一方更重要。'],
  ['城市生活', 2, 'Many young adults are moving from small towns to large cities. What problems can this cause, and what measures could address them?', '每个问题配一个具体对策，解释措施如何起效。']
].map(([topic, part, prompt, hint]) => ({topic, part, prompt, hint}));
