'use strict';

const $ = selector => document.querySelector(selector);
const app = $('#app');
const popup = $('#popup');
const storageKey = 'myielts.study.6.5';
const weekNames = '一二三四五六日';
const routes = ['home', 'plan', 'practice', 'review', 'history'];
const pad = n => String(n).padStart(2, '0');
const dateKey = d => [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-');
const localDate = key => new Date(key + 'T12:00:00');
const daysBetween = (from, to) => Math.round((localDate(to) - localDate(from)) / 86400000);
function offset(key, days) {
  const d = localDate(key);
  d.setDate(d.getDate() + days);
  return dateKey(d);
}
function dateLabel(key) {
  const d = localDate(key);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}
function escapeHTML(value) {
  return String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}
function icon(name, size = 20) {
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 256 256" aria-hidden="true">${icons[name]}</svg>`;
}
function button(action, content, css = 'btn', value = '') {
  return `<button type="button" class="${css}" data-action="${action}" data-value="${escapeHTML(value)}">${content}</button>`;
}
function iconButton(action, symbol, label, value = '', size = 20) {
  return `<button type="button" class="icon-button" title="${label}" aria-label="${label}" data-action="${action}" data-value="${escapeHTML(value)}">${icon(symbol, size)}</button>`;
}
function tile(key) {
  return `<span class="tile ${key}">${icon(subjects[key].icon + '-duotone', 29)}</span>`;
}

let today = dateKey(new Date());
let page = 'home';
let filter = 'all';
let toastTimeout;
let storageOK = true;
let oldDate;
let saved;
try {
  oldDate = localStorage.getItem('ielts.examDate');
  saved = JSON.parse(localStorage.getItem(storageKey));
} catch {
  storageOK = false;
}
const state = saved || {
  name: '我的备考', start: today, exam: oldDate || offset(today, 84), minutes: 90, focus: 'auto',
  days: {}, scores: [], logs: [], errors: {}, drafts: {}, cursor: {}
};
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    storageOK = true;
  } catch {
    storageOK = false;
    notify('浏览器无法写入本地数据，本次进度暂存在当前页面');
  }
}
function notify(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => { toast.hidden = true; }, 3000);
}
function modal(title, body, wide = false) {
  popup.className = wide ? 'wide' : '';
  popup.innerHTML = `<div class="modal-top"><h2 id="modalTitle">${title}</h2>${iconButton('close', 'x', '关闭')}</div>${body}`;
  if (!popup.open) popup.showModal();
  popup.scrollTop = 0;
}
function overall(scores) {
  return (Math.round(skillKeys.reduce((sum, k) => sum + scores[k], 0) / 2) / 2).toFixed(1);
}
function weakest() {
  const recent = state.scores[0];
  if (!recent) return '';
  const gap = key => subjects[key].target - recent[key];
  return skillKeys.filter(k => gap(k) > 0).sort((a, b) => gap(b) - gap(a))[0] || '';
}
function stageInfo(key) {
  const elapsed = Math.max(0, daysBetween(state.start, key));
  const total = Math.max(1, daysBetween(state.start, state.exam));
  const stage = Math.min(3, Math.floor(elapsed / total * 4));
  return { elapsed, total, stage, left: daysBetween(key, state.exam) };
}
const checked = key => state.days[key] || [];
const activeDays = () => Object.keys(state.days).filter(key => checked(key).length);
function streak() {
  let key = checked(today).length ? today : offset(today, -1);
  let count = 0;
  while (checked(key).length) {
    count++;
    key = offset(key, -1);
  }
  return count;
}
function mark(day, subject, done) {
  const set = new Set(checked(day));
  if (done) set.add(subject);
  else set.delete(subject);
  state.days[day] = [...set];
  save();
}
const subjectOf = kind => ({passage: 'reading', essay: 'writing'})[kind] || kind;
const exerciseTitle = kind => ({passage: '短文判断题', essay: '限时作文'})[kind] || subjects[kind].title;
function nextItem(kind) {
  const draft = state.drafts[kind];
  return bank[kind][draft ? draft.indices[0] : state.cursor[kind] || 0];
}
function tasksFor(key) {
  const focus = state.focus === 'auto' ? weakest() : state.focus;
  const { stage, elapsed } = stageInfo(key);
  const base = { vocab: 15, listening: 20, reading: 20, writing: 20, speaking: 15 };
  const keys = Object.keys(base);
  const units = state.minutes / 5;
  // Allocate five-minute blocks, including at least one block per subject.
  const blocks = Object.fromEntries(keys.map(k => [k, 1]));
  if (focus) base[focus] += 20;
  for (let i = keys.length; i < units; i++) {
    const priority = k => base[k] / (blocks[k] + .5);
    const best = keys.reduce((a,b) => priority(a) >= priority(b) ? a : b);
    blocks[best]++;
  }
  return keys.map(subject => {
    const minutes = blocks[subject] * 5;
    let kind = subject;
    if (subject === 'reading' && stage && elapsed % 2) kind = 'passage';
    if (subject === 'writing' && stage && elapsed % 3 === 1) kind = 'essay';
    const unfinished = Object.keys(state.drafts).find(k => subjectOf(k) === subject);
    if (unfinished) kind = unfinished;
    const item = nextItem(kind);
    const counts = {
      vocab: Math.round(minutes * 4 / 3), listening: minutes, reading: Math.ceil(minutes / 2),
      writing: Math.ceil(minutes / 7), speaking: 1, essay: 1, passage: 3
    };
    const count = state.drafts[kind]?.indices.length || counts[kind];
    const descriptions = {
      vocab: `${item.topic} · ${count} 个单词`,
      listening: `高频词与短语 · ${count} 题`,
      reading: `阅读考点词 · ${count} 道选择题`,
      writing: `${item.topic} · ${count} 句中译英`,
      speaking: `Part ${item.part} · ${item.topic}`,
      passage: `${item.topic} · 3 道判断题`,
      essay: `Task ${item.part} · ${item.topic} · ${minutes < item.part * 20 ? '段落练习' : '全文练习'}`
    };
    return {subject, minutes, kind, count, description: descriptions[kind]};
  });
}
function home() {
  const {left, stage, elapsed} = stageInfo(today);
  const done = checked(today).length;
  const day = localDate(today);
  const timeLeft = left > 0 ? `距目标日还有 <b>${left}</b> 天` : left === 0 ? '今天是目标日' : '设置新的目标日';
  const next = done === 5 ? '自由练习' : done || Object.keys(state.drafts).length ? '继续学习' : '开始今日学习';
  return `<section class="hero">
    <div class="date">${icon('calendar-blank',19)}${day.getFullYear()}年${dateLabel(today)} <span>星期${weekNames[(day.getDay()+6)%7]}</span></div>
    <h1>雅思 <em>6.5</em> 冲刺计划</h1>
    <div class="countdown"><span>${timeLeft}</span><i></i><span>第 ${Math.floor(elapsed / 7) + 1} 周 · ${stages[stage][0]}</span>${iconButton('settings','pencil-simple','修改计划','',17)}</div>
    ${button('start',next + icon('arrow-right',19),'btn primary')}
  </section>
  <div class="dashboard">
    <section class="panel tasks">
      <div class="section-head">
        <div class="inline"><h2>今日任务</h2><span class="badge"><b>${done}</b> / 5</span></div>
        <div class="task-meta">${icon('clock',17)}预计 ${state.minutes} 分钟<span class="divider"></span>${button('settings',icon('sliders-horizontal',19)+'调整','subtle')}</div>
      </div>
      <div class="task-list">${tasksFor(today).map(taskRow).join('')}</div>
    </section>
    <aside>${checkin()}${targetPanel()}</aside>
  </div>`;
}
function taskRow({subject, kind, description, minutes}) {
  const done = checked(today).includes(subject);
  const draft = state.drafts[kind];
  const last = done && state.logs.findLast(log => log.day === today && subjectOf(log.kind) === subject);
  if (last && !draft) {
    kind = last.kind;
    description = `${last.retry ? '错题重练' : '已完成'} · ${last.correct} / ${last.total} 题通过`;
  }
  return `<div class="task ${done ? 'complete' : ''}">
    <button class="check" role="checkbox" aria-label="${subjects[subject].title}打卡" aria-checked="${done}" data-action="toggle" data-value="${subject}">${done ? icon('check-circle-fill',25) : ''}</button>
    ${tile(subject)}
    <div class="task-text"><h3>${exerciseTitle(kind)}</h3><div class="muted">${draft ? '已练 ' + draft.position + ' / ' + draft.indices.length + ' · ' : ''}${description}</div></div>
    <span class="duration">${icon('clock',16)}${minutes} 分钟</span>
    ${button('daily', (draft ? '继续' : done ? '再练' : '开始') + icon('caret-right',14),'btn small',subject)}
  </div>`;
}
function checkin() {
  const monday = offset(today, -(localDate(today).getDay()+6)%7);
  const dates = [...weekNames].map((weekday, i) => {
    const key = offset(monday, i);
    const done = checked(key).length;
    return `<button data-action="day" data-value="${key}" class="day ${key === today ? 'today' : ''} ${done ? 'filled' : ''}" aria-label="${dateLabel(key)} 完成${done}项"><span>周${weekday}</span><b>${done ? icon('check-bold',17) : localDate(key).getDate()}</b></button>`;
  });
  const days = activeDays();
  const total = days.reduce((sum,key) => sum + checked(key).length, 0);
  return `<section class="panel week">
    <div class="section-head"><h2>本周打卡</h2><span class="streak">${icon('flame-fill',18)}连续 ${streak()} 天</span></div>
    <div class="days">${dates.join('')}</div>
    <div class="week-total"><span>累计学习 <b>${days.length}</b> 天</span><span>完成任务 <b>${total}</b> 项</span></div>
  </section>`;
}
function targetPanel() {
  return `<section class="panel goals">
    <div class="section-head"><h2>单项目标</h2>${button('score','记录模考'+icon('caret-right',15),'subtle')}</div>
    <div class="bars">${skillKeys.map(k => {
      const {label,icon: symbol,target} = subjects[k];
      return `<div class="goal ${k}">${icon(symbol === 'book-open-text' ? 'book-open' : symbol, 21)}<span>${label}</span>
        <div class="track"><span style="width:${target / 9 * 100}%"></span></div><b>${target.toFixed(1)}</b></div>`;
    }).join('')}</div>
  </section>`;
}
function pageHeading(title, description, actions = '') {
  return `<div class="page-head"><div><h1>${title}</h1><p>${description}</p></div>${actions}</div>`;
}
function planPage() {
  const {stage, total, left} = stageInfo(today);
  const focus = state.focus === 'auto' ? weakest() : state.focus;
  return pageHeading('备考计划', `学术类 · 目标总分 6.5 · 每天 ${state.minutes} 分钟 · ${focus ? '重点加强' + subjects[focus].label : '均衡练习'}`,
    button('settings',icon('sliders-horizontal')+'调整计划','btn primary')) +
    `<section class="panel block"><div class="section-head"><h2>阶段安排</h2><span class="muted">目标日　${state.exam}</span></div>
      <div class="stages">${stages.map(([name, headline, action, check], i) => {
        const start = offset(state.start, Math.min(total - 1, Math.ceil(total * i / 4)));
        const end = offset(state.start, Math.max(0, Math.ceil(total * (i+1)/4)-1));
        const current = stage === i && left > 0;
        return `<article class="${current ? 'current' : ''}"><small>${dateLabel(start)} – ${dateLabel(end)}</small><h3>${name}${current ? '<span class="badge">当前</span>' : ''}</h3><b>${headline}</b><p>${action}</p><div class="note">${check}</div></article>`;
      }).join('')}</div></section>
    <section class="panel block">
      <div class="section-head"><h2>6.5 分目标拆解</h2>${button('score',icon('plus',16)+'记录模考','subtle')}</div>
      <p>${scoreAdvice()}</p>
      ${skillKeys.map(k => `<div class="strategy">${tile(k)}<div><h3>${subjects[k].label} · 目标 ${subjects[k].target.toFixed(1)}${state.scores.length ? '　最近 ' + state.scores[0][k].toFixed(1) : ''}</h3><p>${goals[k]}</p></div>${button('daily','练习'+icon('caret-right',15),'btn small',k)}</div>`).join('')}
      <p class="muted">听读题数为参考值，随试卷略有变化。四科平均分取最近的半分，尾数 .25 或 .75 向上取整。 <a class="link" href="https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail" target="_blank" rel="noopener noreferrer">IELTS 官方评分说明 ↗</a></p>
    </section>`;
}
function scoreAdvice() {
  if (!state.scores.length) return '听读各争取 7.0，写作和口语各争取 6.0。录入第一次模考成绩后，可按分差调整每日练习。';
  const score = overall(state.scores[0]);
  const key = weakest();
  return `最近模考总分 ${score}，${score >= 6.5 ? '已达到总分目标。' : '距目标还差 ' + (6.5-score).toFixed(1) + ' 分。'}` +
    (key ? `${subjects[key].label}距单项目标还差 ${(subjects[key].target - state.scores[0][key]).toFixed(1)} 分，建议优先加强。` : '四科均达到目标，建议安排整套限时模考。');
}
function practiceOptions(kind, draft) {
  if (draft) return `<span class="muted">已练 ${draft.position} / ${draft.indices.length} 题</span>`;
  const items = bank[kind];
  const groups = [['next', '按进度继续']];
  items.forEach((item, index) => {
    if (!item.topic) {
      if (index % 10 === 0) groups.push([index, `第 ${index+1} – ${Math.min(index+10, items.length)} 题`]);
      return;
    }
    if (items[index-1]?.topic === item.topic) return;
    const prefix = item.part ? (kind === 'essay' ? 'Task ' : 'Part ') + item.part + ' · ' : '';
    groups.push([index, escapeHTML(prefix + item.topic)]);
  });
  return `<select id="group-${kind}" aria-label="${exerciseTitle(kind)}选题">${selectOptions(groups,'next')}</select>`;
}
function practicePage() {
  const details = {
    vocab: '个单词 · 看词选义', listening: '段音频 · 听音拼写', reading: '个考点词 · 英文释义匹配',
    writing: '句翻译 · 对照修改', speaking: '组话题 · 计时表达', passage: '道判断题 · 原文定位', essay: '组题目 · 计时与字数统计'
  };
  return pageHeading('专项练习', '按题型单独练习，完成一组后自动打卡对应科目。') +
    `<div class="practice-grid">${Object.keys(details).map(kind => {
      const key = subjectOf(kind);
      const draft = state.drafts[kind];
      return `<section class="panel block">
        ${tile(key)}<h2>${exerciseTitle(kind)}</h2><p>${bank[kind].length} ${details[kind]}</p>
        <div class="section-head">${practiceOptions(kind, draft)}
        ${button('practice', (draft ? '继续' : '开始') + icon('arrow-right',17), 'btn small',kind)}</div>
      </section>`;
    }).join('')}</div>`;
}
function reviewPage() {
  const errors = Object.values(state.errors).sort((a,b) => b.time - a.time);
  const selected = errors.filter(e => filter === 'all' || subjectOf(e.kind) === filter);
  const tabs = ['all', ...Object.keys(subjects)].map(k => {
    const count = k === 'all' ? errors.length : errors.filter(e => subjectOf(e.kind) === k).length;
    return button('filter', (subjects[k]?.label || '全部') + ' ' + count, filter === k ? 'btn active' : 'btn', k);
  });
  return pageHeading('错题本', '答错或标记待复习的题目会保留在这里，重练通过后自动移出。') +
    `<div class="tabs">${tabs.join('')}</div><section class="panel block">
    ${selected.map(e => {
      const item = bank[e.kind][e.index];
      const title = item.cn || item.prompt || (e.kind === 'vocab' ? item.word[0] : item.word);
      return `<div class="strategy">${tile(subjectOf(e.kind))}<div>
        <h3>${escapeHTML(title)}</h3><p>${exerciseTitle(e.kind)} · ${dateLabel(e.day)} · 待复习 ${e.count} 次</p>
        <details><summary>查看解析</summary>${feedbackText(e.kind,item)}${e.answer ? '<p>上次作答　' + escapeHTML(e.answer) + '</p>' : ''}</details>
      </div>${button('retry','重练'+icon('caret-right',15),'btn small',e.kind+'-'+e.index)}</div>`;
    }).join('') || empty('notebook-duotone','暂无待复习的错题','去专项练习','practice')}
    </section>`;
}
function empty(symbol, title, label, route) {
  return `<div class="empty">${icon(symbol,47)}<h3>${title}</h3><a class="link" href="#${route}">${label} →</a></div>`;
}
function historyPage() {
  const days = activeDays().length;
  const dates = [...new Set([...activeDays(), ...state.logs.map(e => e.day)])].sort().reverse();
  return pageHeading('学习记录', `累计打卡 ${days} 天 · 完成 ${state.logs.length} 组练习 · 模考 ${state.scores.length} 次`,
    button('score', icon('plus',18)+'记录模考', 'btn primary')) +
    `<section class="panel block"><h2>模考成绩</h2><p>${scoreAdvice()}</p>
      ${state.scores.map((s,i) => `<div class="score-row"><span>${s.day}</span><strong>总分 ${overall(s)}</strong>
        <div>${skillKeys.map(k => subjects[k].label + ' ' + s[k].toFixed(1)).join('　')}</div>
        <div>${iconButton('editScore','pencil-simple','修改成绩',i)}${iconButton('removeScore','trash','删除成绩',i)}</div></div>`).join('')}
    </section>
    <section class="panel block"><h2>学习足迹</h2>${dates.map(day =>
      `<button class="history-day" data-action="day" data-value="${day}"><b>${day}</b><span>${checked(day).map(k => subjects[k].label).join(' · ') || '练习记录'}</span>${icon('caret-right',18)}</button>`
    ).join('') || empty('calendar-check-duotone','完成第一项任务后，这里会显示当天记录','查看今日任务','home')}</section>`;
}
function showDay(key) {
  const logs = state.logs.filter(l => l.day === key).reverse();
  const day = checked(key);
  const content = key > today ? `<p>预计学习 ${state.minutes} 分钟</p>` +
    tasksFor(key).map(t => `<div class="strategy">${tile(t.subject)}<b>${exerciseTitle(t.kind)}</b><span>${t.minutes} 分钟</span></div>`).join('') :
    `<p>已完成 ${day.length} / 5 项任务</p><div class="tags">${day.map(k=>`<span class="badge">${subjects[k].label}</span>`).join('')}</div>
    ${logs.map(l=>`<div class="entry"><b>${exerciseTitle(l.kind)} · ${l.retry ? '错题重练' : '专项练习'}</b>
      <p>${l.correct} / ${l.total} 题通过</p>${l.notes?.map(n => `<details><summary>${escapeHTML(n.title)}</summary><p>${escapeHTML(n.value)}</p></details>`).join('') || ''}</div>`).join('')}
    ${!logs.length ? '<p>当天暂无站内练习记录。</p>' : ''}`;
  modal(key + (key > today ? ' 计划' : ' 学习记录'), content);
}
function selectOptions(options, active) {
  return options.map(([value, label]) => `<option value="${value}" ${String(active) === String(value) ? 'selected' : ''}>${label}</option>`).join('');
}
function settings() {
  const focus = [['auto','自动 · 优先补强模考分差最大的科目'],['','均衡安排'], ...skillKeys.map(k => [k, subjects[k].label])];
  modal('备考设置', `<form id="settingsForm">
    <label>昵称<input name="name" maxlength="20" value="${escapeHTML(state.name)}" required></label>
    <label>考试或备考目标日<input name="exam" type="date" min="${today}" max="2099-12-31" value="${escapeHTML(state.exam)}" required></label>
    <label>每日学习时长<select name="minutes">${selectOptions([30,45,60,90,120,150].map(n=>[n,n+' 分钟']),state.minutes)}</select></label>
    <label>重点加强<select name="focus">${selectOptions(focus,state.focus)}</select></label>
    <p class="muted">未设置考试日时，默认安排 12 周。修改后将重新分配每天的练习时间，已开始的题组可继续作答。</p>
    <div class="actions">${button('close','取消')}<button class="btn primary">保存计划</button></div>
  </form>`);
  $('#settingsForm').onsubmit = event => {
    event.preventDefault();
    const values = new FormData(event.target);
    state.name = values.get('name').trim() || '我的备考';
    state.exam = values.get('exam');
    state.minutes = Number(values.get('minutes'));
    state.focus = values.get('focus');
    save();
    popup.close();
    render();
    if (storageOK) notify('备考计划已更新');
  };
}
function scoreForm(index = -1) {
  const original = state.scores[index];
  modal(original ? '修改模考' : '记录模考', `<form id="scoreForm">
    <label>模考日期<input type="date" name="day" max="${today}" required value="${original?.day || today}"></label>
    <div class="fields">${skillKeys.map(k=>`<label>${subjects[k].label}<input type="number" step="0.5" min="0" max="9" required name="${k}" placeholder="目标 ${subjects[k].target.toFixed(1)}" value="${original?.[k] ?? ''}"></label>`).join('')}</div>
    <div class="score-preview">总分 <strong id="preview">—</strong><span>目标 6.5</span></div>
    <p class="muted">请填写 0 至 9 的整分或半分。自动模式会优先加强最近一次模考中分差最大的科目。</p>
    <div class="actions">${button('close','取消')}<button class="btn primary">保存成绩</button></div>
  </form>`);
  const form = $('#scoreForm');
  const values = () => Object.fromEntries(skillKeys.map(k => [k, form.elements[k].valueAsNumber]));
  form.oninput = () => { $('#preview').textContent = form.checkValidity() ? overall(values()) : '—'; };
  form.oninput();
  form.onsubmit = event => {
    event.preventDefault();
    const score = {...values(),day:form.elements.day.value};
    if (original) state.scores[index] = score;
    else state.scores.unshift(score);
    state.scores.sort((a,b) => b.day.localeCompare(a.day));
    save();
    popup.close();
    render();
    if (storageOK) notify('模考成绩已保存 · 总分 ' + overall(score));
  };
}
function render() {
  const pages = {home, plan:planPage, practice:practicePage, review:reviewPage, history:historyPage};
  document.querySelectorAll('nav a').forEach(link=>{
    if (link.hash === '#' + page) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  $('#username').textContent = state.name;
  app.innerHTML = pages[page]();
}
function navigate() {
  if (popup.open) popup.close();
  const route = location.hash.slice(1);
  page = routes.includes(route) ? route : 'home';
  filter = 'all';
  render();
  window.scrollTo(0,0);
}
function updateDay() {
  const current = dateKey(new Date());
  if (current !== today) {
    today = current;
    render();
  }
}
function profile(open) {
  $('#profileMenu').hidden = !open;
  $('.profile').setAttribute('aria-expanded',String(open));
}
function daily(key) {
  const task = tasksFor(today).find(t => t.subject === key);
  begin(task.kind, task.count, task.minutes);
}
const actions = {
  settings, daily, profile: () => profile($('#profileMenu').hidden),
  close: () => popup.close(),
  score: () => scoreForm(),
  editScore: value => scoreForm(Number(value)),
  removeScore: value => modal('删除模考', `<p>删除 ${state.scores[value].day} 的这条成绩？</p><div class="actions">${button('close','取消')}${button('deleteScore','确认删除','btn primary', value)}</div>`),
  deleteScore(value) {
    state.scores.splice(Number(value),1);
    save();
    popup.close();
    render();
  },
  start() {
    const pending = tasksFor(today).filter(t => !checked(today).includes(t.subject));
    const next = pending.find(t => state.drafts[t.kind]) || pending[0];
    if (next) daily(next.subject);
    else location.hash = 'practice';
  },
  toggle(key) {
    const done = !checked(today).includes(key);
    mark(today, key, done);
    render();
    if (storageOK) notify(subjects[key].label + (done ? '已打卡' : '已取消打卡'));
  },
  filter(value) { filter = value; render(); },
  day: showDay,
  practice(kind) {
    const counts = {vocab:10, listening:10, reading:10, writing:3, speaking:1, passage:3, essay:1};
    const choice = $('#group-' + kind)?.value;
    const selected = choice && choice !== 'next' ? Number(choice) : undefined;
    const start = selected ?? state.cursor[kind] ?? 0;
    const item = bank[kind][start];
    let count = counts[kind];
    if (selected !== undefined) {
      count = bank[kind].slice(start, start + count).filter(q => q.topic === item.topic).length;
    }
    begin(kind, count, kind === 'essay' ? item.part * 20 : 0, {start});
  },
  retry(id) {
    const {kind,index} = state.errors[id];
    begin(kind,1,kind === 'essay' ? bank[kind][index].part * 20 : 0, {start:index, retry:true});
  }
};
document.addEventListener('click', event => {
  const target = event.target.closest('[data-action]');
  if (!target?.classList.contains('profile')) profile(false);
  if (target) {
    updateDay();
    actions[target.dataset.action](target.dataset.value);
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') profile(false); });
window.addEventListener('hashchange',navigate);
window.addEventListener('focus',updateDay);
setInterval(updateDay,60000);
$('.tools > .icon-button').innerHTML = icon('gear-six',24);
$('#down').innerHTML = icon('caret-down',15);
if (!saved && storageOK) save();
if (!storageOK) notify('本地存储不可用，本次进度暂存在当前页面');
navigate();
