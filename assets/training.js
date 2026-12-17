'use strict';

let session;
let audio;
let clockInterval;
let deadline;
const selfMarked = ['writing','speaking','essay'];
function begin(kind, count, minutes, {start = state.cursor[kind] || 0, retry = false} = {}) {
  const indices = Array.from({length: count}, (_, i) => (start + i) % bank[kind].length);
  session = (!retry && state.drafts[kind]) || {
    kind, minutes, retry, indices,
    position: 0, correct: 0, response: '', notes: []
  };
  persistSession();
  displayQuestion();
}
function currentItem() {
  return bank[session.kind][session.indices[session.position]];
}
function persistSession() {
  if (!session.retry) state.drafts[session.kind] = session;
  save();
}
function shuffled(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const index = Math.floor(Math.random() * (i+1));
    [copy[i],copy[index]] = [copy[index],copy[i]];
  }
  return copy;
}
function choices(kind, item) {
  if (kind === 'passage') return ['True','False','Not Given'];
  const options = new Set([item.answer || item.meaning]);
  for (const candidate of shuffled(bank[kind])) {
    if (String(candidate.word) !== String(item.word)) options.add(candidate.answer || candidate.meaning);
    if (options.size === 4) break;
  }
  return shuffled([...options]);
}
function feedbackText(kind,item) {
  const safe = escapeHTML;
  switch (kind) {
    case 'vocab': return `<strong>${safe(item.word.join(' / '))}</strong>　${safe(item.type)} ${safe(item.meaning)}<p>${safe(item.example)}</p>`;
    case 'listening': return `<strong>${safe(item.word)}</strong>　${safe(item.type)} ${safe(item.meaning)}<p>相关表达　${safe(item.replace.join(' · '))}</p>`;
    case 'reading': return `<strong>${safe(item.word)}</strong>　${safe(item.meaning)}<p>替换表达　${safe(item.answer)}</p>`;
    case 'passage': return `<strong>${item.answer}</strong>　${item.hint}`;
    case 'writing': return `<b>参考译文</b><p lang="en">${safe(item.en)}</p>检查主谓一致、冠词和常用搭配。表达方式可以不同。`;
    case 'essay': return `<b>自查要点</b><p>${item.hint}</p>逐段检查任务回应、衔接、用词和句式。把最不清楚的一句话改写一遍。`;
    case 'speaking': return `<b>自查要点</b><p>${item.hint}</p>回想回答是否连贯，是否用了准确的词和多种句式，发音是否清楚。再脱稿说一遍。`;
  }
}
function exerciseBody(kind, item) {
  const safe = escapeHTML;
  const locked = session.revealed ? 'disabled' : '';
  const response = safe(session.response);
  if (kind === 'listening') {
    return `<p>听音频，写出你听到的单词或短语。</p>
      <div class="audio-box">${button('play',icon('speaker-high',29)+'播放音频','btn sound')}</div>
      <input class="answer" aria-label="听写答案" required autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="输入英文，按 Enter 检查" value="${response}" ${locked}>`;
  }
  if (selfMarked.includes(kind)) {
    const speaking = kind === 'speaking';
    const essay = kind === 'essay';
    let lead = '请将下列句子译成英文。';
    if (speaking) lead = `Part ${item.part} · ${item.topic}　${item.part === 2 ? '准备 1 分钟，再回答 1–2 分钟。' : '请逐题开口回答，尝试用例子展开。'}`;
    if (essay) lead = `Task ${item.part} · ${item.topic}　${session.minutes < item.part*20 ? '本组练习写一个主体段' : '全文至少 ' + (item.part === 1 ? 150 : 250) + ' 词'}`;
    return `<p>${safe(lead)}</p><div class="prompt" lang="${kind === 'writing' ? 'zh' : 'en'}">${safe(item.cn || item.prompt)}</div>
      ${(speaking || essay) && !locked ? timerControl() : ''}
      <textarea class="answer" rows="${essay ? 9 : 4}" aria-label="我的回答" ${speaking ? '' : 'required'} ${locked}
        placeholder="${speaking ? '可以记下关键词或需要改进的地方（选填）' : '在这里输入英文…'}">${response}</textarea>
      <div class="muted writing-info"><span>${session.retry ? '错题重练' : '自动保存草稿'}</span><span id="wordCount"></span></div>`;
  }
  const passage = kind === 'passage';
  const question = passage ? `<p class="article" lang="en">${safe(item.text)}</p><div class="prompt" lang="en">${safe(item.prompt)}</div>` :
    `<p>${kind === 'reading' ? '哪一个英文表达与下列考点词的意思最接近？' : '选择单词的正确含义。'}</p>
    <div class="word" lang="en">${safe(kind === 'vocab' ? item.word[0] : item.word)}</div>`;
  session.options ||= choices(kind, item);
  const answer = item.answer || item.meaning;
  return question + `<div class="options">${session.options.map((option,i) => {
    let style = '';
    if (locked && option === answer) style = 'correct';
    else if (locked && option === session.response) style = 'incorrect';
    return `<button type="button" class="option ${style}" data-action="choose" data-value="${i}" ${locked}><b>${'ABCD'[i]}</b>${safe(option)}</button>`;
  }).join('')}</div>`;
}
function displayQuestion() {
  const {kind, position, indices, revealed, passed} = session;
  const item = currentItem();
  const self = selfMarked.includes(kind);
  const last = position === indices.length - 1;
  let controls = '';
  if (revealed) {
    const result = self ? '' : `<h3>${passed ? '回答正确' : '再看一遍'}</h3>`;
    const buttons = self ? button('unfamiliar','加入错题本') + button('mastered','已掌握','btn primary') :
      button('advance',last ? '完成练习' : '下一题' + icon('arrow-right',17),'btn primary');
    controls = `<div class="feedback ${!self && !passed ? 'wrong' : ''}" role="status">${result}${feedbackText(kind,item)}</div><div class="actions">${buttons}</div>`;
  } else if (kind === 'listening' || self) {
    const label = kind === 'listening' ? '检查答案' : kind === 'writing' ? '对照译文' : '完成并自评';
    controls = `<div class="actions"><button class="btn primary">${label}</button></div>`;
  }
  modal(exerciseTitle(kind), `
    <div class="progress-label"><span>${session.retry ? '错题重练' : subjects[subjectOf(kind)].label + '练习'}</span><b>${position+1} / ${indices.length}</b></div>
    <div class="track ${subjectOf(kind)}"><span style="width:${(position+1)*100/indices.length}%"></span></div>
    <form id="question">${exerciseBody(kind,item)}${controls}</form>`, true);
  const input = $('.answer');
  if (input) {
    updateWordCount();
    input.oninput = () => {
      session.response = input.value;
      updateWordCount();
      persistSession();
    };
    if (kind === 'listening' && !revealed) {
      input.focus();
      playWord();
    }
  }
  $('#question').onsubmit = e => {
    e.preventDefault();
    if (session.revealed) return;
    if (kind !== 'speaking' && !session.response.trim()) {
      input.focus();
      return;
    }
    reveal();
  };
  if (revealed) {
    $('#question .actions .primary').focus({preventScroll:true});
    $('.feedback').scrollIntoView({block:'nearest'});
  }
}
function updateWordCount() {
  if ($('#wordCount')) $('#wordCount').textContent = (session.response.trim().match(/\S+/g)?.length || 0) + ' 词';
}
function playWord() {
  audio?.pause();
  audio = new Audio('assets/audio/' + encodeURIComponent(currentItem().word) + '.mp3');
  audio.play().catch(error => {
    if (error.name !== 'AbortError') {
      $('.audio-box')?.insertAdjacentHTML('beforeend','<p>请点击播放音频，或检查浏览器的音频权限。</p>');
    }
  });
}
function timerControl() {
  const item = currentItem();
  session.remaining ??= session.kind === 'essay' ? session.minutes*60 : [0, 90, 180, 120][item.part];
  return `<div class="timer">${icon('timer')}<b id="remaining">${formatTime(session.remaining)}</b>
    ${button('timer', session.remaining ? '开始计时' : '重新计时', 'subtle')}
    ${iconButton('resetTimer','arrow-counter-clockwise','重置计时')}</div>`;
}
function formatTime(seconds) {
  return pad(Math.floor(seconds/60)) + ':' + pad(seconds%60);
}
function pauseClock() {
  if (!clockInterval) return;
  clearInterval(clockInterval);
  clockInterval = null;
  session.remaining = Math.max(0,Math.ceil((deadline - Date.now())/1000));
  persistSession();
}
function changeTimer() {
  const toggle = $('[data-action="timer"]');
  if (clockInterval) {
    pauseClock();
    toggle.textContent = '继续计时';
    return;
  }
  if (!session.remaining) resetTimer();
  toggle.textContent = '暂停';
  deadline = Date.now() + session.remaining * 1000;
  clockInterval = setInterval(() => {
    session.remaining = Math.max(0,Math.ceil((deadline - Date.now())/1000));
    $('#remaining').textContent = formatTime(session.remaining);
    if (!session.remaining) {
      pauseClock();
      toggle.textContent = '时间到，重新计时';
    }
  }, 250);
}
function resetTimer() {
  pauseClock();
  delete session.remaining;
  $('.timer').outerHTML = timerControl();
  persistSession();
}
function reveal() {
  pauseClock();
  const item = currentItem();
  const kind = session.kind;
  session.revealed = true;
  if (kind === 'listening') {
    const normalize = s => s.trim().toLowerCase().replace(/\s+/g,' ').replace(/is(e|ation)\b/g,'iz$1').replace('jewellery','jewelry');
    session.passed = normalize(session.response) === normalize(item.word);
  } else if (!selfMarked.includes(kind)) {
    session.passed = session.response === (item.answer || item.meaning);
  }
  if (!selfMarked.includes(kind)) rememberResult(session.passed);
  persistSession();
  displayQuestion();
}
function rememberResult(passed) {
  const {kind,position,indices,response} = session;
  const index = indices[position];
  const id = kind + '-' + index;
  if (passed) {
    session.correct++;
    delete state.errors[id];
  } else {
    state.errors[id] = {kind,index,day:today,answer:response,count:(state.errors[id]?.count || 0)+1,time:Date.now()};
  }
}
function advance(passed) {
  const {kind, indices, retry} = session;
  audio?.pause();
  if (selfMarked.includes(kind)) {
    rememberResult(passed);
    const item = currentItem();
    if (session.response.trim()) session.notes.push({title:item.cn || item.prompt, value:session.response});
  }
  session.position++;
  if (session.position < indices.length) {
    session.response = '';
    session.revealed = false;
    delete session.options;
    delete session.passed;
    persistSession();
    displayQuestion();
    return;
  }
  const subject = subjectOf(kind);
  if (!retry) {
    delete state.drafts[kind];
    state.cursor[kind] = (indices.at(-1) + 1) % bank[kind].length;
  }
  state.logs.push({kind,day:today,total:indices.length,correct:session.correct,notes:session.notes,retry});
  mark(today,subject,true);
  const missed = indices.length - session.correct;
  const label = selfMarked.includes(kind) ? '自评掌握' : '答对';
  const again = retry ? '' : button('practice','再练一组','btn',kind);
  modal('练习完成', `<div class="result">${icon('trophy-duotone',52)}
    <h2>${label} ${session.correct} / ${indices.length} 题</h2><p>${subjects[subject].label}已打卡。${missed ? missed + ' 题已放入错题本。' : retry ? '已从错题本移出。' : '本组全部通过。'}</p>
    <div class="note">${subjects[subject].tip}</div></div>
    <div class="actions">${again}${button('close','完成','btn primary')}</div>`);
  session = null;
  render();
}
Object.assign(actions,{
  play:playWord, timer:changeTimer, resetTimer,
  choose(index) {
    session.response = session.options[index];
    reveal();
  },
  unfamiliar: () => advance(false),
  mastered: () => advance(true),
  advance: () => advance()
});
popup.addEventListener('close', () => {
  audio?.pause();
  pauseClock();
  if (session) {
    persistSession();
    session = null;
    render();
  }
});
window.addEventListener('pagehide',pauseClock);
