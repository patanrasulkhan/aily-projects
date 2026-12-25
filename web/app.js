/* Browser UI; all user-authored strings are escaped before rendering. */
(function () {
  'use strict';
  const C = window.Daylight, KEY='daylight.workspace.v1';
  const $ = s => document.querySelector(s);
  const e = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let state, storageError=false, corrupt=false, selectedNote='', focusMinutes=25, focusLabel='Focus', formKind='', editId='', taskView='board', taskFilters={query:'',priority:'',project:'',due:''};
  let focusWeekOffset=0, tourStep=0, tourOpener, renderedView;
  let globalSearchQuery=$('#global-search').value;
  let toastTimeout, noteTimeout, noteFilters={query:'',folder:''}, crossTabBlocked=false;
  try {const raw=localStorage.getItem(KEY);state=raw?C.normalize(JSON.parse(raw)):C.empty();} catch {state=C.empty();storageError=true;corrupt=true;}
  const now = () => new Date();
  const formatDate = (date,options={month:'short',day:'numeric'}) => new Date(date+'T12:00:00').toLocaleDateString(undefined,options);
  const dateLabel = date => !date?'':date===C.dayKey()?'Today':formatDate(date);
  const route = () => ['overview','tasks','habits','notes','focus','search'].includes(location.hash.slice(1))?location.hash.slice(1):'overview';
  const toast = message => {clearTimeout(toastTimeout);$('#toast').textContent=message;$('#toast').classList.add('visible');toastTimeout=setTimeout(()=>$('#toast').classList.remove('visible'),4200);};
  function save(next) {if(corrupt){toast('Import a valid backup or reset storage in settings first.');return false;} try {localStorage.setItem(KEY,JSON.stringify(next));state=next;storageError=false;return true;} catch {storageError=true;toast('Could not save. Your browser storage may be full. Export a backup.');return false;}}
  function commit(next,message,{clearQuickTask=false}={}) {if(save(next)){render(undefined,clearQuickTask);if(message)toast(message);return true;}return false;}
  const head=(title,subtitle,action='task',label='New task')=>`<div class="page-head"><div><div class="eyebrow">${e(now().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'}))}</div><h1>${e(title)}</h1><p class="intro">${e(subtitle)}</p></div><button class="button primary" data-action="${action}"><span class="plus" aria-hidden="true">＋</span>${label}</button></div>`;
  const empty = (title,sub='')=>`<div class="empty"><strong>${e(title)}</strong>${e(sub)}</div>`;
  const repeatLabel=t=>t.repeat?`<span>Repeats ${t.repeat==='custom'?`every ${e(t.repeatEvery)} day${t.repeatEvery===1?'':'s'}`:t.repeat==='monthly'?`monthly · day ${e(t.repeatMonthDay)} (last day if shorter)`:t.repeat==='weekly'?'weekly':'daily'}</span>`:'';
  function taskRow(t) {return `<div class="task-row"><input type="checkbox" class="task-check" data-task-check="${e(t.id)}" ${t.status==='done'?'checked':''} aria-label="${e((t.status==='done'?'Reopen ':'Complete ')+t.title)}"><div class="task-main"><button class="text-button task-title ${t.status==='done'?'done':''}" data-action="edit-task" data-id="${e(t.id)}" aria-label="Edit task: ${e(t.title)}">${e(t.title)}</button><div class="task-meta"><span class="project-tag">${e(t.project)}</span>${repeatLabel(t)}${t.due?`<span>${t.due<C.dayKey()&&t.status!=='done'?'Overdue · ':''}${e(dateLabel(t.due))}</span>`:''}</div></div><span class="priority ${t.priority}">${e(t.priority)}</span></div>`;}
  function overview() {
    const open=state.tasks.filter(t=>t.status!=='done'),done=state.tasks.filter(t=>t.status==='done'),checked=state.habits.filter(h=>h.days.includes(C.dayKey())).length;
    const focus=state.sessions.filter(s=>s.day===C.dayKey()).reduce((n,s)=>n+s.minutes,0);
    const priorities=C.filterTasks(state).filter(t=>t.status!=='done').slice(0,4);
    const greeting=now().getHours()<12?'Good morning':now().getHours()<18?'Good afternoon':'Good evening';
    const note=state.notes.find(n=>n.pinned)||state.notes[0];
    const week=[];for(let i=6;i>=0;i--){const d=now();d.setDate(d.getDate()-i);const key=C.dayKey(d);week.push({key,name:d.toLocaleDateString(undefined,{weekday:'short'}),count:done.filter(t=>t.completedAt&&C.dayKey(t.completedAt)===key).length});}
    const max=Math.max(3,...week.map(x=>x.count));
    return head(greeting+'.','A clear mind. A little focus. A day that feels like yours.')+`<section class="stats" aria-label="Your progress"><article class="stat"><p class="stat-label">Open tasks</p><div class="stat-value">${open.length}</div><span class="stat-icon" aria-hidden="true">☷</span><div class="stat-foot">${open.filter(t=>t.due&&t.due<=C.dayKey()).length} to give attention today</div></article><article class="stat"><p class="stat-label">Tasks completed</p><div class="stat-value">${done.length}</div><span class="stat-icon" aria-hidden="true">✓</span><div class="stat-foot"><span class="positive">One step closer</span> to your goals</div></article><article class="stat"><p class="stat-label">Daily habits</p><div class="stat-value">${checked}<small>/ ${state.habits.length}</small></div><span class="stat-icon" aria-hidden="true">◉</span><div class="stat-foot">Small actions, lasting change</div></article><article class="stat"><p class="stat-label">Focused today</p><div class="stat-value">${Math.round(focus)}<small>min</small></div><span class="stat-icon" aria-hidden="true">◷</span><div class="stat-foot">Time well spent, just for you</div></article></section>
    <div class="dashboard-grid"><div class="stack"><section class="card"><div class="card-header"><div><h2>Your next little steps</h2><p class="card-subtitle">Make room for what matters most.</p></div><a href="#tasks" class="small-link">View all tasks <span aria-hidden="true">↗</span></a></div>${priorities.map(taskRow).join('')||empty('A fresh start','Add one small thing you want to move forward.')}<form class="quick-add" id="quick-task"><span aria-hidden="true">＋</span><input name="title" aria-label="Quick task title" maxlength="200" placeholder="What’s one thing you’d like to do?" required><button id="quick-task-submit" class="icon-button" aria-label="Add task">↵</button></form></section><section class="card"><div class="card-header"><div><h2>A little progress, every day</h2><p class="card-subtitle">Your completed tasks over the last seven days.</p></div><span class="small-link">This week</span></div><div class="chart" role="img" aria-label="${e(week.map(d=>d.name+': '+d.count+' completed').join(', '))}">${week.map(d=>`<div class="bar-group ${d.key===C.dayKey()?'today':''}"><div class="bar-track"><div class="bar-fill" data-height="${Math.round(d.count/max*100)}"></div></div><span>${e(d.name)}</span></div>`).join('')}</div><div class="chart-legend"><i></i>Completed tasks</div><div class="quote"><span>“You don’t have to see the whole staircase. Just take the first step.”</span></div></section><section class="card"><div class="card-header"><h2>A place for your thoughts</h2><a class="small-link" href="#notes">Open notes ↗</a></div>${note?`<div class="note-preview"><h3>${note.pinned?'⌑ ':''}${e(note.title)}</h3><p>${e(note.body)}</p><div class="note-date">${note.updatedAt?e(new Date(note.updatedAt).toLocaleDateString(undefined,{month:'long',day:'numeric'})):''}</div></div>`:empty('Ideas welcome here','Capture a thought before it slips away.')}</section></div><div class="stack"><section class="card"><div class="card-header"><div><h2>Your daily rhythm</h2><p class="card-subtitle">${e(now().toLocaleDateString(undefined,{month:'long',year:'numeric'}))}</p></div><a href="#habits" class="small-link">View all habits <span aria-hidden="true">↗</span></a></div>${weekStrip()}${state.habits.slice(0,4).map(h=>habitRow(h)).join('')||empty('Start a small habit','A little consistency goes a long way.')}</section><section class="focus-teaser"><div class="eyebrow">A MOMENT OF FOCUS</div><h2>One thing at a time.</h2><p>Quiet the noise and give your next step your full attention.</p><a class="button primary" href="#focus">${state.timer?'Return to timer':'Start a focus session'} <span aria-hidden="true">↗</span></a></section><section class="card"><div class="card-header"><h2>Make this space yours</h2></div><div class="note-preview"><p>Back up your workspace whenever you like. No account, no noise. Just you and what’s next.</p><button class="text-button" data-action="export">Export your workspace ↗</button></div></section></div></div>`;
  }
  function weekStrip(){const d=now();const weekday=(d.getDay()+6)%7;d.setDate(d.getDate()-weekday);return `<div class="week">${Array.from({length:7},(_,i)=>{const x=new Date(d);x.setDate(d.getDate()+i);return `<div class="day ${C.dayKey(x)===C.dayKey()?'current':''}"><span>${e(x.toLocaleDateString(undefined,{weekday:'narrow'}))}</span><b>${x.getDate()}</b><i class="day-dot"></i></div>`;}).join('')}</div>`;}
  function habitRow(h){const checked=h.days.includes(C.dayKey());return `<div class="habit-row"><button class="habit-toggle ${checked?'checked':''}" data-action="habit-toggle" data-id="${e(h.id)}" aria-pressed="${checked}" aria-label="${e(h.title)} today">${checked?'✓':'○'}</button><div class="task-main">${e(h.title)}</div><span class="streak">✧ ${C.streak(h)} day${C.streak(h)===1?'':'s'}</span></div>`;}
  const taskStatuses=[['todo','To do'],['doing','In progress'],['done','Completed']];
  function taskStatus(t){return `<select data-task-status="${e(t.id)}" aria-label="Status for ${e(t.title)}">${taskStatuses.map(([value,label])=>`<option value="${value}" ${t.status===value?'selected':''}>${label}</option>`).join('')}</select>`;}
  function taskList(filtered){return `<section class="card task-list" aria-label="Task list">${filtered.length?`<ul>${filtered.map(t=>`<li><div class="task-row"><input type="checkbox" class="task-check" data-task-check="${e(t.id)}" ${t.status==='done'?'checked':''} aria-label="${e((t.status==='done'?'Reopen ':'Complete ')+t.title)}"><div class="task-main"><button class="text-button task-title ${t.status==='done'?'done':''}" data-action="edit-task" data-id="${e(t.id)}" aria-label="Edit task: ${e(t.title)}">${e(t.title)}</button>${t.description?`<p class="list-description">${e(t.description)}</p>`:''}<div class="task-meta"><span class="project-tag">${e(t.project)}</span>${repeatLabel(t)}<span class="priority ${t.priority}">${e(t.priority)} priority</span><span>${t.due?`${t.due<C.dayKey()&&t.status!=='done'?'Overdue · ':''}${e(dateLabel(t.due))}`:'No due date'}</span></div></div>${taskStatus(t)}</div></li>`).join('')}</ul>`:empty('No tasks match','Try another filter or add a new task.')}</section>`;}
  function filterCount(shown,total,kind){
    const count=shown+' of '+total+' '+kind+(total===1?'':'s');
    const region=$('#filter-status');
    if(region.textContent!==count)region.textContent=count;
    return '<p class="task-count">'+count+'</p>';
  }
  function tasks(){
    const filtered=C.filterTasks(state,taskFilters), projects=[...new Set(state.tasks.map(t=>t.project))].sort();
    const missingProject=taskFilters.project&&!projects.includes(taskFilters.project);
    const clearFilters=Object.values(taskFilters).some(Boolean)
      ? '<button type="button" class="text-button" data-action="clear-task-filters">Clear task filters</button>' : '';
    return head('Room for what matters.','Turn your intentions into small, manageable steps.')+`<div class="task-toolbar"><div class="view-switch" role="group" aria-label="Task view">${['board','list'].map(view=>`<button class="button secondary" data-action="task-view" data-task-view="${view}" aria-pressed="${taskView===view}">${view==='board'?'Board':'List'}</button>`).join('')}</div>${clearFilters}${filterCount(filtered.length,state.tasks.length,'task')}</div><div class="filters"><input id="task-search" type="search" aria-describedby="search-help" placeholder="Search tasks…" aria-label="Search tasks" value="${e(taskFilters.query)}"><select id="due-filter" aria-label="Filter unfinished tasks by due date">${[['','All dates'],['overdue','Overdue'],['today','Today'],['attention','Overdue & today']].map(([value,label])=>`<option value="${value}" ${taskFilters.due===value?'selected':''}>${label}</option>`).join('')}</select><select id="priority-filter" aria-label="Filter by priority"><option value="">All priorities</option>${['high','medium','low'].map(p=>`<option ${taskFilters.priority===p?'selected':''}>${p}</option>`).join('')}</select><select id="project-filter" aria-label="Filter by project"><option value="">All projects</option>${missingProject?`<option selected value="${e(taskFilters.project)}">${e(taskFilters.project)} (no tasks)</option>`:''}${projects.map(p=>`<option ${taskFilters.project===p?'selected':''}>${e(p)}</option>`).join('')}</select></div>`+(taskView==='list'?taskList(filtered):`<div class="board">${[['todo','To do'],['doing','In progress'],['done','Completed']].map(([status,label])=>`<section class="column" data-drop="${status}" aria-label="${label}"><div class="column-head">${label}<b>${filtered.filter(t=>t.status===status).length}</b></div>${filtered.filter(t=>t.status===status).map(t=>`<article class="board-card" draggable="true" data-drag="${e(t.id)}"><span class="priority ${t.priority}">${e(t.priority)} priority</span><h2 class="task-title ${t.status==='done'?'done':''}">${e(t.title)}</h2>${t.description?`<p>${e(t.description)}</p>`:''}<div class="task-meta"><span class="project-tag">${e(t.project)}</span>${repeatLabel(t)}<span>${e(dateLabel(t.due))}</span></div><div class="card-bottom"><select data-task-status="${e(t.id)}" aria-label="Status for ${e(t.title)}">${[['todo','To do'],['doing','In progress'],['done','Completed']].map(([s,l])=>`<option value="${s}" ${status===s?'selected':''}>${l}</option>`).join('')}</select><button class="icon-button" data-action="edit-task" data-id="${e(t.id)}" aria-label="Edit task: ${e(t.title)}">⋯</button></div></article>`).join('')||empty('Nothing here yet')}</section>`).join('')}</div>`);
  }
  function habitProgress(h){const w=C.habitWeek(h);return `<div class="habit-progress"><label for="habit-progress-${e(h.id)}">${w.count} / ${w.target} days this week${w.met?' · Goal met':''}</label><progress id="habit-progress-${e(h.id)}" max="${w.target}" value="${Math.min(w.count,w.target)}">${w.count} of ${w.target}</progress><span>Monday–Sunday · ${e(formatDate(w.start))}–${e(formatDate(w.end))}</span></div>`;}
  function habits(){return head('Small things, done often.','Build a rhythm that feels good. Every check-in counts.','habit','New habit')+`<div class="habits-grid">${state.habits.map(h=>`<section class="card habit-card">${habitRow(h)}${habitProgress(h)}<div class="habit-days">${Array.from({length:7},(_,i)=>{const d=now();d.setDate(d.getDate()-(6-i));const day=C.dayKey(d),checked=h.days.includes(day);return `<div class="habit-day"><span>${e(d.toLocaleDateString(undefined,{weekday:'short'}))}</span><button class="${checked?'checked':''}" data-action="habit-toggle" data-id="${e(h.id)}" data-day="${day}" aria-label="${e(h.title)} on ${e(formatDate(day))}" aria-pressed="${checked}">${checked?'✓':d.getDate()}</button></div>`;}).join('')}</div><div class="habit-total"><span>${h.days.length} total check-ins · ${C.streak(h)} day streak</span><button class="text-button" data-action="edit-habit" data-id="${e(h.id)}" aria-label="Edit ${e(h.title)}">Edit</button><button class="icon-button" data-action="delete-habit" data-id="${e(h.id)}" aria-label="Delete ${e(h.title)}">×</button></div></section>`).join('')||`<section class="card">${empty('The best time to begin is today.','Try a walk, a page of reading, or a moment to reflect.')}</section>`}</div>`;}
  function noteFolderOptions(folders){return `<option value="">All folders</option><option value="unfiled" ${noteFilters.folder==='unfiled'?'selected':''}>Unfiled</option>${folders.map(f=>`<option value="${e('folder:'+f)}" ${noteFilters.folder==='folder:'+f?'selected':''}>${e(f)}</option>`).join('')}${noteFilters.folder.startsWith('folder:')&&!folders.includes(noteFilters.folder.slice(7))?`<option value="${e(noteFilters.folder)}" selected>${e(noteFilters.folder.slice(7))}</option>`:''}`;}
  function notes(){
    const sorted=C.filterNotes(state,noteFilters),folders=[...new Set(state.notes.map(n=>n.folder).filter(Boolean))].sort();
    if(!sorted.some(n=>n.id===selectedNote))selectedNote=sorted[0]?.id||'';
    const n=sorted.find(x=>x.id===selectedNote);
    return head('Let your thoughts land.','A quiet corner for ideas, notes, and everything in between.','note','New note')+`<div class="filters note-filters"><label for="note-search">Search notes<input id="note-search" type="search" aria-describedby="search-help" value="${e(noteFilters.query)}" placeholder="Search titles and text…"></label><label for="note-folder-filter">Folder<select id="note-folder-filter">${noteFolderOptions(folders)}</select></label><button class="button secondary" data-action="clear-note-filters">Clear filters</button>${filterCount(sorted.length,state.notes.length,'note')}</div><div class="notes-layout"><div class="note-list" aria-label="Your notes">${sorted.map(n=>`<button class="note-list-item ${selectedNote===n.id?'active':''}" aria-label="${e(n.title)} · ${e(n.folder||'Unfiled')}${n.pinned?' · Pinned':''}" aria-pressed="${selectedNote===n.id}" data-action="select-note" data-id="${e(n.id)}"><strong>${n.pinned?'⌑ ':''}${e(n.title)}</strong><p>${e(n.body)||'An empty page. A new possibility.'}</p><small>${e(n.folder||'Unfiled')} · ${n.updatedAt?e(new Date(n.updatedAt).toLocaleDateString()):''}</small></button>`).join('')}</div><section class="card note-editor">${n?`<label class="visually-hidden" for="note-title">Note title</label><input id="note-title" maxlength="100" value="${e(n.title)}" placeholder="Untitled note"><label class="note-folder-label" for="note-folder">Folder <span>(optional; leave empty for Unfiled)</span></label><input id="note-folder" maxlength="60" value="${e(n.folder||'')}" list="note-folders" placeholder="e.g. Ideas"><datalist id="note-folders">${folders.map(f=>`<option value="${e(f)}"></option>`).join('')}</datalist><label class="visually-hidden" for="note-body">Note text</label><textarea id="note-body" maxlength="30000" placeholder="What’s on your mind?">${e(n.body)}</textarea><div class="note-editor-bar"><span id="note-save" role="status">Saved on this device</span><div><button class="text-button" data-action="save-note">Save now</button><button class="icon-button" data-action="pin-note" data-id="${e(n.id)}" aria-label="${n.pinned?'Unpin':'Pin'} note">⌑</button><button class="icon-button" data-action="delete-note" data-id="${e(n.id)}" aria-label="Delete note">×</button></div></div>`:empty(state.notes.length?'No notes match':'Your next idea starts here.',state.notes.length?'Try another search or clear the filters.':'Create a note to begin.')}</section></div>`;
  }
  function focusHistory(){
    const w=C.focusWeek(state,now(),focusWeekOffset),max=Math.max(1,...w.days.map(d=>d.minutes));
    const range=formatDate(w.start,{month:'short',day:'numeric',year:'numeric'})+' – '+formatDate(w.end,{month:'short',day:'numeric',year:'numeric'});
    return `<section class="card focus-history" aria-labelledby="focus-history-title"><div class="card-header"><div><h2 id="focus-history-title">Focus by week</h2><p class="card-subtitle">Monday–Sunday · Completed focus sessions</p></div></div><div class="focus-week-controls"><button class="button secondary" data-action="focus-week" data-direction="previous" aria-label="Previous week" ${state.sessions.some(s=>s.day<w.start)?'':'disabled'}>←</button><p id="focus-week-range" role="status" tabindex="-1">${e(range)}<br><strong>${e(Number(w.minutes.toFixed(2)))} minutes · ${w.count} session${w.count===1?'':'s'}</strong></p><button class="button secondary" data-action="focus-week" data-direction="next" aria-label="Next week" ${focusWeekOffset<0?'':'disabled'}>→</button><button class="text-button" data-action="focus-week" data-direction="current" ${focusWeekOffset===0?'disabled':''}>This week</button></div><p class="focus-history-help">Daily totals are listed below the chart. Future days are marked with a dash.</p><div class="chart" aria-hidden="true">${w.days.map(d=>`<div class="bar-group ${d.day===C.dayKey()?'today':''}"><div class="bar-track"><div class="bar-fill" data-height="${Math.round(d.minutes/max*100)}"></div></div><span>${e(formatDate(d.day,{weekday:'short'}))}</span></div>`).join('')}</div><table class="focus-week-table"><caption class="visually-hidden">Daily focus totals for ${e(range)}</caption><thead><tr><th scope="col">Day</th><th scope="col">Minutes</th><th scope="col">Sessions</th></tr></thead><tbody>${w.days.map(d=>`<tr><th scope="row">${e(formatDate(d.day,{weekday:'short',month:'short',day:'numeric'}))}</th><td>${d.day>C.dayKey()?'—':Number(d.minutes.toFixed(2))}</td><td>${d.day>C.dayKey()?'—':d.count}</td></tr>`).join('')}</tbody></table>${w.count?'':'<p class="focus-history-help">No completed focus sessions this week. A little time is a good place to start.</p>'}</section>`;
  }
  function timerStatus(){
    const label=state.timer?.label||focusLabel;
    const minutes=(state.timer?state.timer.duration:focusMinutes*60)/60;
    return `${label} · ${minutes} minutes · ${state.timer?(state.timer.endAt?'Running':'Paused'):'Ready'}`;
  }
  function focus(){const minutes=state.sessions.filter(s=>s.day===C.dayKey()).reduce((n,s)=>n+s.minutes,0);return head('Be here, for a little while.','Choose one thing. Give it your attention. The rest can wait.')+`<div class="timer-layout"><section class="card timer-card"><div class="timer-tabs" role="group" aria-label="Session duration">${[[25,'Focus'],[50,'Deep work'],[5,'Break']].map(([m,l])=>`<button class="${(state.timer?state.timer.label:focusLabel)===l?'selected':''}" data-action="timer-mode" data-minutes="${m}" data-label="${l}" aria-label="${l}, ${m} minutes" aria-pressed="${(state.timer?state.timer.label:focusLabel)===l}">${l}</button>`).join('')}</div><div class="timer-face"><div class="timer-digits" data-timer role="timer" aria-live="off" aria-label="Time remaining">${timerText()}</div><span>${e(state.timer?.label||focusLabel).toUpperCase()}</span></div><div class="timer-actions"><button class="button primary" data-action="timer-start">${state.timer?.endAt?'Pause':state.timer?'Resume session':'Begin session'}</button><button class="button secondary" data-action="timer-reset">Reset</button></div><p class="card-subtitle">${e(timerStatus())}</p></section><div class="stack">${focusHistory()}<section class="card"><div class="card-header"><div><h2>Your time, well spent</h2><p class="card-subtitle">${Math.round(minutes)} focused minutes today</p></div></div><ul class="session-list">${state.sessions.slice(-8).reverse().map(s=>`<li><span>${e(dateLabel(s.day))}</span><strong>${s.minutes} min</strong></li>`).join('')||'<li>No completed sessions yet.</li>'}</ul></section><section class="focus-teaser"><div class="eyebrow">MAKE A LITTLE SPACE</div><h2>Less, but better.</h2><p>Close an extra tab. Put your phone aside. Start with just the next step.</p></section></div></div>`;}
  function search(){const q=globalSearchQuery.trim();const matching=C.filterTasks(state,{query:q});const notesFound=state.notes.filter(n=>(n.title+' '+n.body).toLowerCase().includes(q.toLowerCase()));const status=`${matching.length} task${matching.length===1?'':'s'} and ${notesFound.length} note${notesFound.length===1?'':'s'} found for ${q||'all items'}.`;if($('#search-status').textContent!==status)$('#search-status').textContent=status;return head('Find a little clarity.',`Results for “${q}”`)+`<div class="search-results"><section class="card"><h2>Tasks (${matching.length})</h2>${matching.map(taskRow).join('')||empty('No matching tasks')}</section><section class="card"><h2>Notes (${notesFound.length})</h2>${notesFound.map(n=>`<button class="note-list-item" aria-label="${e(n.title)} · ${e(n.folder||'Unfiled')}${n.pinned?' · Pinned':''}" data-action="open-note" data-id="${e(n.id)}"><strong>${e(n.title)}</strong><p>${e(n.body)}</p></button>`).join('')||empty('No matching notes')}</section></div>`;}
  // Preserve keyboard position when workspace controls are replaced. Compare
  // attribute values directly so imported IDs never become CSS selectors.
  function rememberFocus(){
    const active=document.activeElement;
    if(!active||!$('#main').contains?.(active))return null;
    const attributes=['id','data-action','data-id','data-day','data-minutes','data-direction','data-task-view','data-task-check','data-task-status','name','href'];
    const identity=attributes.filter(key=>active.hasAttribute?.(key)).map(key=>[key,active.getAttribute(key)]);
    return identity.length?{identity,start:active.selectionStart,end:active.selectionEnd}:null;
  }
  function returnFocus(saved){
    if(!saved)return;
    const control=[...document.querySelectorAll('#main button, #main a, #main input, #main select, #main textarea')].find(el=>!el.disabled&&saved.identity.every(([key,value])=>el.getAttribute(key)===value));
    const target=control||$('#main');target.focus();
    if(control&&typeof saved.start==='number'){
      try{control.setSelectionRange?.(saved.start,saved.end);}catch{} // Some input types cannot select text.
    }
  }
  let editorFocus;
  $('#editor').addEventListener?.('close',()=>{
    if($('#editor').open||$('#tour').open||$('#shortcuts').open)return;
    if(editorFocus?.opener?.isConnected)editorFocus.opener.focus();
    else returnFocus(editorFocus?.workspace);
    editorFocus=null;
  });
  function render(focusSelector,clearQuickTask=false){
    // Carry unfinished text only between renders of the same Overview.
    const quickTitle=()=>$("#main").querySelector?.("#quick-task input");
    const draft=!clearQuickTask&&renderedView==="overview"&&route()==="overview"?quickTitle()?.value:"";
    const status=timerStatus();if($('#timer-status').textContent!==status)$('#timer-status').textContent=status;const savedFocus=focusSelector?null:rememberFocus();const view=route();if(view!=='search')$('#search-status').textContent='';if(view!=='tasks'&&view!=='notes'&&$('#filter-status').textContent)$('#filter-status').textContent='';renderedView=view;document.querySelectorAll('[data-view]').forEach(a=>{const active=a.dataset.view===view;a.classList.toggle('active',active);active?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');});$('#breadcrumb').textContent=({overview:'Overview',tasks:'Tasks',habits:'Habits',notes:'Notes',focus:'Focus timer',search:'Search'})[view];$('#task-badge').textContent=state.tasks.filter(t=>t.status!=='done').length;const notice=corrupt?'<div class="notice error-notice">Your saved workspace could not be read. It has not been overwritten. Open settings to download it, import a backup, or reset.</div>':storageError?'<div class="notice error-notice">Changes cannot be saved. Export a backup and check browser storage settings.</div>':state.sample?'<div class="notice">You’re exploring a sample workspace. <button class="text-button" data-action="fresh">Start fresh with your own plans ↗</button></div>':'';$('#main').innerHTML=notice+(view==='overview'?'<div class="notice">Make yourself at home. <button class="text-button" data-action="tour">Take a quick tour ↗</button></div>':'')+({overview,tasks,habits,notes,focus,search}[view])();document.querySelectorAll('[data-height]').forEach(b=>{b.style.height=b.dataset.height+'%';});
    if(draft)quickTitle().value=draft;
    if (focusSelector)($(focusSelector)||$('#main')).focus();
    else returnFocus(savedFocus);
  }
  function timerText(){const seconds=state.timer?C.remaining(state.timer):focusMinutes*60;return `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;}
  function openEditor(kind,id=''){editorFocus={opener:document.activeElement,workspace:rememberFocus()};formKind=kind;editId=id;const h=state.habits.find(h=>h.id===id)||{title:'',weeklyTarget:7};const t=state.tasks.find(t=>t.id===id)||{title:'',description:'',project:'Personal',priority:'medium',status:'todo',due:''};$('#dialog-title').textContent=kind==='task'?(id?'Edit task':'A new little step'):kind==='habit'?(id?'Edit habit':'Build a daily rhythm'):'Workspace & backups';$('.dialog-actions').hidden=kind==='settings';$('#editor-fields').innerHTML=kind==='task'?`<label class="field">Task title<input name="title" value="${e(t.title)}" maxlength="200" required autofocus></label><div class="field-row"><label class="field">Project<input name="project" value="${e(t.project)}" maxlength="60"></label><label class="field">Due date<input type="date" name="due" value="${e(t.due)}"></label></div><div class="field-row"><label class="field">Priority<select name="priority">${['high','medium','low'].map(p=>`<option ${p===t.priority?'selected':''}>${p}</option>`).join('')}</select></label><label class="field">Status<select name="status">${[['todo','To do'],['doing','In progress'],['done','Completed']].map(([v,l])=>`<option value="${v}" ${v===t.status?'selected':''}>${l}</option>`).join('')}</select></label></div><label class="field">Repeat<select name="repeat" aria-describedby="repeat-help">${[['','Does not repeat'],['daily','Daily'],['weekly','Weekly'],['monthly','Monthly'],['custom','Every N days']].map(([v,l])=>`<option value="${v}" ${(t.repeat||'')===v?'selected':''}>${l}</option>`).join('')}</select></label><label class="field">Custom interval (days)<input type="number" name="repeatEvery" min="1" max="365" step="1" value="${e(t.repeatEvery||2)}" aria-describedby="repeat-interval-help"></label><p id="repeat-interval-help" class="settings-description">Used only for Every N days. Choose 1–365 whole days.</p><p id="repeat-help" class="settings-description">Completing creates one next task, due one day, one week, one month, or your custom interval after its due date (or today if undated). Monthly keeps the original day of the month, using the last day in shorter months, then returning to the original day (January 31 → February 28 → March 31). An undated monthly task keeps today's day when saved and advances from the month it is completed. Changing its due date resets that monthly day; editing other details preserves it. Late tasks advance one occurrence at a time. Reopening does not create another copy. To stop future repeats, edit the next open task.</p><label class="field">Notes<textarea name="description" maxlength="2000">${e(t.description)}</textarea></label>${id?`<button type="button" class="text-button" data-action="delete-task" data-id="${e(id)}">Delete this task</button>`:''}`:kind==='habit'?`<label class="field">What would you like to make a habit?<input name="title" maxlength="100" value="${e(h.title)}" placeholder="e.g. Read for 15 minutes" required autofocus></label><label class="field">Weekly target<select name="weeklyTarget">${Array.from({length:7},(_,i)=>i+1).map(n=>`<option value="${n}" ${C.habitTarget(h)===n?'selected':''}>${n} day${n===1?'':'s'} per week</option>`).join('')}</select></label><p class="settings-description">Weeks run Monday–Sunday. Each day counts once. Daily streaks and past check-ins stay with your habit when you edit it.</p>`:`<label class="field" for="theme-setting">Appearance<select id="theme-setting" aria-describedby="theme-help">${[["system","System (device setting)"],["light","Light"],["dark","Dark"]].map(([value,label])=>`<option value="${value}" ${(window.DaylightTheme?.get()||"system")===value?"selected":""}>${label}</option>`).join('')}</select></label><p id="theme-help" class="settings-description">System follows your device’s appearance automatically. This preference is saved only on this device, separately from workspace backups.</p><p class="settings-description">Your workspace is stored only in this browser on this device. It is not synced between devices. Export backups to keep a copy. Private browsing or clearing browser data can remove your workspace.</p><div class="settings-actions"><button type="button" class="button secondary" data-action="tour">Take the workspace tour</button><button type="button" class="button secondary" data-action="export">↗ Export workspace backup</button><button type="button" class="button secondary" data-action="import">↙ Import a backup</button><p id="csv-help" class="settings-description">CSV downloads include all tasks or all completed focus sessions, regardless of view filters or selected week. Dates use YYYY-MM-DD; focus minutes retain decimals. Breaks and the active timer are excluded. Spreadsheet formula-like text receives a protective apostrophe. CSV is for spreadsheets; use a JSON workspace backup to restore Daylight.</p><button type="button" class="button secondary" data-action="export-tasks-csv" aria-describedby="csv-help">Export all tasks (CSV)</button><button type="button" class="button secondary" data-action="export-focus-csv" aria-describedby="csv-help">Export all focus history (CSV)</button><button type="button" class="button secondary" data-action="demo">✧ Load sample workspace</button><button type="button" class="button danger" data-action="fresh">Start a fresh workspace</button><input class="file-input" id="backup-file" type="file" accept="application/json,.json"></div>`;$('#editor').showModal();}
  // Read a draft without committing it, so recovery backups work when storage fails.
  function noteSnapshot(){
    if(!$('#note-body'))return state;
    const title=$('#note-title').value.trim()||'Untitled note',body=$('#note-body').value,folder=($('#note-folder')?.value||'').trim().slice(0,60);
    const n=state.notes.find(n=>n.id===selectedNote);
    if(!n||n.title===title&&n.body===body&&(n.folder||'')===folder)return state;
    return {...state,notes:state.notes.map(n=>{if(n.id!==selectedNote)return n;const updated={...n,title,body,updatedAt:now().toISOString()};if(folder)updated.folder=folder;else delete updated.folder;return updated;})};
  }
  function flushNote(){
    clearTimeout(noteTimeout);if(crossTabBlocked){if($('#note-save'))$('#note-save').textContent='Another tab changed this workspace. Export a backup of this draft before reloading.';return false;}const next=noteSnapshot();if(next===state)return true;
    const saved=save(next);if(saved){const folders=[...new Set(state.notes.map(n=>n.folder).filter(Boolean))].sort();if($('#note-folder-filter'))$('#note-folder-filter').innerHTML=noteFolderOptions(folders);if($('#note-folders'))$('#note-folders').innerHTML=folders.map(f=>`<option value="${e(f)}"></option>`).join('');}if($('#note-save'))$('#note-save').textContent=saved?'Saved on this device':'Could not save. Keep this note open and try again.';return saved;
  }
  function download(){
    const saved=flushNote();let contents;
    // Unreadable storage must remain available verbatim for recovery.
    try{contents=corrupt?localStorage.getItem(KEY):JSON.stringify(noteSnapshot(),null,2);}
    catch{toast('Could not read the original workspace. Keep this page open and try exporting again.');return;}
    const blob=new Blob([contents||''],{type:'application/json'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    try{a.href=url;a.download=`daylight-backup-${C.dayKey()}.json`;a.click();toast(saved?'Backup downloaded.':'Backup downloaded with your unsaved note. Browser storage still needs attention.');}
    finally{setTimeout(()=>URL.revokeObjectURL(url),1000);}
  }
  function downloadCSV(kind){
    if(corrupt){toast('Import a valid backup or reset storage before exporting CSV. Your original data is available through Export workspace backup.');return;}
    const contents=kind==='tasks'?C.tasksCSV(state):C.focusCSV(state);
    const blob=new Blob(['\uFEFF',contents],{type:'text/csv;charset=utf-8'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    try{a.href=url;a.download=`daylight-${kind}-${C.dayKey()}.csv`;a.click();toast(kind==='tasks'?'All tasks CSV downloaded.':'All focus history CSV downloaded.');}
    finally{setTimeout(()=>URL.revokeObjectURL(url),1000);}
  }
  function createNote(){if(!flushNote())return;if(state.notes.length>=1000){toast('Note limit reached.');return;}const note={id:C.uid(),title:'Untitled note',body:'',pinned:false,updatedAt:now().toISOString()};if(save({...state,notes:[note,...state.notes]})){selectedNote=note.id;noteFilters={query:'',folder:''};location.hash='notes';render();$('#note-title')?.focus();}}
  const tourSteps=[
    ['A little room for your day','Daylight brings tasks, habits, notes, and focused time into one quiet space. New workspaces start empty. Nothing is sent to a server; your workspace stays in this browser on this device.'],
    ['Turn intentions into steps','In Tasks, add a title, project, priority, or due date. Switch between Board and List, filter for today or overdue work, and set repeating schedules for routines.'],
    ['Build a rhythm, catch a thought','Habits track daily check-ins and weekly targets. Notes autosave as you type; use folders, search, and pins to keep ideas close.'],
    ['Give one thing your attention','The Focus timer supports pauses and breaks. Weekly history shows completed focus minutes. The keyboard shortcut guide beside search lists ways to move around quickly.'],
    ['Make this space yours','Keep your current workspace, start empty, or explore a sample. Loading samples and starting fresh replace the whole workspace, including history and the timer, after confirmation. Export a backup first. Backups restore through Workspace & backups; clearing browser data can erase local work.']
  ];
  function renderTour(){
    const step=tourSteps[tourStep];
    $('#tour-content').innerHTML=`<p class="settings-description">Step ${tourStep+1} of ${tourSteps.length}</p><h3 id="tour-step-title" tabindex="-1">${e(step[0])}</h3><p class="settings-description">${e(step[1])}</p>${tourStep===4?'<div class="settings-actions"><button type="button" class="button secondary" data-action="export">Export workspace backup</button><button type="button" class="button secondary" data-action="demo">Load sample workspace…</button><button type="button" class="button danger" data-action="fresh">Start a fresh workspace…</button></div>':''}<div class="tour-navigation"><button type="button" class="button secondary" data-action="tour-back" ${tourStep===0?'disabled':''}>Back</button><button type="button" class="button primary" data-action="${tourStep===4?'close-tour':'tour-next'}">${tourStep===4?'Keep workspace & finish':'Next'}</button></div>`;
  }
  function openTour(){
    if(!flushNote())return;
    tourOpener={opener:$('#editor').open?document.querySelector('[data-action="settings"]'):document.activeElement,workspace:rememberFocus()};
    $('#editor').close();tourStep=0;renderTour();$('#tour').showModal();$('#tour-step-title').focus();
  }
  $('#tour').addEventListener?.('close',()=>{
    if(tourOpener?.opener?.isConnected!==false&&tourOpener?.opener)tourOpener.opener.focus();
    else if(tourOpener?.workspace)returnFocus(tourOpener.workspace);
    else $('#main').focus();
    tourOpener=null;
  });
  function replaceWorkspace(sample){
    if(!flushNote()){toast('Save your note or export a backup before replacing the workspace.');return;}
    if(!confirm(sample?'Replace this workspace with sample data? Export a backup first if you want to keep it.':'Clear this workspace and start fresh? Export a backup first if you want to keep it.'))return;
    const wasCorrupt=corrupt;corrupt=false;
    if(commit(sample?C.demo():C.empty(),sample?'Sample workspace loaded.':'Your fresh start is ready.',{clearQuickTask:true})){
      selectedNote='';noteFilters={query:'',folder:''};taskFilters={query:'',priority:'',project:'',due:''};focusWeekOffset=0;
      $('#editor').close();$('#tour').close();render();$('#main').focus();
    }else corrupt=wasCorrupt;
  }
  let shortcutOpener;
  function openShortcuts(){shortcutOpener={opener:document.activeElement,workspace:rememberFocus()};$('#shortcuts').showModal();}
  $('#shortcuts').addEventListener?.('close',()=>{
    if(shortcutOpener?.opener?.isConnected!==false&&shortcutOpener?.opener)shortcutOpener.opener.focus();
    else if(shortcutOpener?.workspace)returnFocus(shortcutOpener.workspace);
    else $('#main').focus();
    shortcutOpener=null;
  });
  document.addEventListener('keydown',event=>{
    if(event.defaultPrevented||event.repeat||event.isComposing||event.ctrlKey||event.metaKey)return;
    const field=event.target;
    if(event.key==='Escape'){
      if(event.altKey||event.shiftKey||event.keyCode===229||document.querySelector('dialog[open]'))return;
      const action=field?.dataset?.action;
      let searchField;
      if(renderedView==='search'&&(action==='edit-task'||action==='open-note'))searchField=$('#global-search');
      if(renderedView==='tasks'&&action==='edit-task')searchField=$('#task-search');
      if(renderedView==='notes'&&action==='select-note')searchField=$('#note-search');
      if(searchField){
        event.preventDefault();
        searchField.focus();
      }
      return;
    }
    if((field?.id==='task-search'||field?.id==='note-search')&&event.key==='Enter'){
      if(event.altKey||event.shiftKey||event.keyCode===229||document.querySelector('dialog[open]'))return;
      const tasks=field.id==='task-search';
      // Only move to results for the applied query, never an unfinished edit.
      if(field.value!==(tasks?taskFilters:noteFilters).query)return;
      event.preventDefault();
      const action=tasks?'edit-task':'select-note';
      document.querySelector('#main button[data-action="'+action+'"]')?.focus();
      return;
    }
    if(event.target?.id==='global-search'&&event.key==='Enter'&&!event.altKey&&!event.shiftKey){
      const input=event.target;
      if(event.keyCode===229||document.querySelector('dialog[open]')||!input.value.trim()&&route()!=='search')return;
      event.preventDefault();
      if(input.value!==globalSearchQuery||route()!=='search'){
        if(!flushNote()){input.value=globalSearchQuery;return;}
        globalSearchQuery=input.value;
        if(route()!=='search')location.hash='search';
        render();
      }else if(renderedView!=='search')render();
      // Focus the title, leaving completion and opening to a separate action.
      document.querySelector('.search-results button')?.focus();
      return;
    }
    if(!event.altKey||!event.shiftKey)return;
    const target=event.target;
    if(target?.isContentEditable||target?.closest?.('input, textarea, select, [contenteditable], [role="textbox"]')||document.querySelector('dialog[open]'))return;
    // Physical key codes keep Option-modified characters usable on Mac keyboards.
    const key=event.code||('Key'+String(event.key||'').toUpperCase());
    const views={Digit1:'overview',Digit2:'tasks',Digit3:'habits',Digit4:'notes',Digit5:'focus'};
    if(!views[key]&&!['KeyS','KeyT','KeyH','KeyN','KeyK'].includes(key))return;
    event.preventDefault();
    if(key==='KeyK'){openShortcuts();return;}
    if(!flushNote())return;
    if(views[key]){location.hash=views[key];render();$('#main').focus();}
    else if(key==='KeyS'){$('#global-search').focus();$('#global-search').select();}
    else if(key==='KeyT')openEditor('task');
    else if(key==='KeyH')openEditor('habit');
    else createNote();
  });
  document.addEventListener('click',event=>{const link=event.target.closest('[data-view]');if(link){if(!flushNote()){event.preventDefault();return;}$('#global-search').value='';globalSearchQuery='';}const button=event.target.closest('[data-action]');if(!button)return;const {action,id}=button.dataset;try{switch(action){case 'skip-workspace':event.preventDefault();$('#main').focus();break;case 'tour':openTour();break;case 'close-tour':$('#tour').close();break;case 'tour-next':case 'tour-back':tourStep=Math.max(0,Math.min(tourSteps.length-1,tourStep+(action==='tour-next'?1:-1)));renderTour();$('#tour-step-title').focus();break;case 'focus-week':{const direction=button.dataset.direction;const w=C.focusWeek(state,now(),focusWeekOffset);if(direction==='previous'&&state.sessions.some(s=>s.day<w.start))focusWeekOffset--;else if(direction==='next')focusWeekOffset=Math.min(0,focusWeekOffset+1);else if(direction==='current')focusWeekOffset=0;render();const control=document.querySelector('[data-direction="'+direction+'"]');(control&&!control.disabled?control:$('#focus-week-range')).focus();break;}case 'shortcuts':openShortcuts();break;case 'close-shortcuts':$('#shortcuts').close();break;case 'clear-task-filters':
      taskFilters={query:'',priority:'',project:'',due:''};
      render('#task-search');
      break;
    case 'task-view':taskView=button.dataset.taskView;render();document.querySelector('[data-task-view="'+taskView+'"]')?.focus();break;case 'task':openEditor('task');break;case 'edit-task':openEditor('task',id);break;case 'habit':openEditor('habit');break;case 'edit-habit':openEditor('habit',id);break;case 'settings':flushNote();openEditor('settings');break;case 'close-dialog':$('#editor').close();break;case 'delete-task':if(confirm('Delete this task?')){if(commit({...state,tasks:state.tasks.filter(t=>t.id!==id)},'Task deleted.'))$('#editor').close();}break;case 'habit-toggle':if(commit(C.toggleHabit(state,id,button.dataset.day||C.dayKey()))) {const control=[...document.querySelectorAll('[data-action="habit-toggle"]')].find(el=>el.dataset.id===id&&(el.dataset.day||'')===(button.dataset.day||''));control?.focus();}break;case 'delete-habit':if(confirm('Delete this habit and its check-ins?'))commit({...state,habits:state.habits.filter(h=>h.id!==id)},'Habit deleted.');break;case 'note':createNote();break;case 'open-note':if(!flushNote())break;noteFilters={query:'',folder:''};selectedNote=id;location.hash='#notes';render('#note-title');break;case 'select-note':if(!flushNote())break;selectedNote=id;render();$('#note-title')?.focus();break;case 'clear-note-filters':if(!flushNote())break;noteFilters={query:'',folder:''};render();$('#note-search').focus();break;case 'save-note':if(flushNote())toast('Note saved on this device.');break;case 'pin-note':if(!flushNote())break;commit({...state,notes:state.notes.map(n=>n.id===id?{...n,pinned:!n.pinned}:n)});break;case 'delete-note':if(!flushNote())break;if(confirm('Delete this note?'))commit({...state,notes:state.notes.filter(n=>n.id!==id)},'Note deleted.');break;case 'timer-mode':if(state.timer&&!confirm('End the current session and choose another?'))break;if(save({...state,timer:null})){focusMinutes=Number(button.dataset.minutes);focusLabel=button.dataset.label;render();}break;case 'timer-start':if(state.timer?.endAt)commit(C.pauseTimer(state));else if(state.timer)commit(C.resumeTimer(state));else commit(C.startTimer(state,focusMinutes,Date.now(),focusLabel));break;case 'timer-reset':if(!state.timer||confirm('Reset the current session?'))commit({...state,timer:null});break;case 'export':download();break;case 'export-tasks-csv':downloadCSV('tasks');break;case 'export-focus-csv':downloadCSV('focus');break;case 'import':$('#backup-file').click();break;case 'demo':replaceWorkspace(true);break;case 'fresh':replaceWorkspace(false);break;}}catch(err){toast(err.message||'Something went wrong.');}});
  document.addEventListener('submit',event=>{if(event.target.id==='quick-task'){event.preventDefault();try{commit(C.addTask(state,{title:new FormData(event.target).get('title')}),'Task added.',{clearQuickTask:true});}catch(err){toast(err.message);}}if(event.target.id==='editor-form'){event.preventDefault();try{const data=Object.fromEntries(new FormData(event.target));let next;if(formKind==='task'){if(data.repeat==='custom')data.repeatEvery=Number(data.repeatEvery);next=editId?C.updateTask(state,editId,data):C.addTask(state,data);}else if(formKind==='habit')next=C.saveHabit(state,editId,data);else return;if(commit(next,'Saved.'))$('#editor').close();}catch(err){toast(err.message);}}});
  function restoreTaskFocus(attribute,id){const control=[...document.querySelectorAll('['+attribute+']')].find(el=>el.getAttribute(attribute)===id);(control||$('#due-filter')||$('#main')).focus();}
function changeTask(id,patch,attribute='data-task-status'){
    try {if(!commit(C.updateTask(state,id,patch)))render();}
    catch(err){toast(err.message||'Could not update this task.');render();}
    restoreTaskFocus(attribute,id);
  }
  document.addEventListener('change',event=>{const target=event.target;if(target.id==='theme-setting'){if(!window.DaylightTheme?.set(target.value)){target.value=window.DaylightTheme?.get()||'system';toast('Could not save appearance. Check browser storage and try again.');}else toast('Appearance saved.');}if(target.id==='note-folder-filter'){
      // Saving a pending edit rebuilds the picker and resets its value.
      const requestedFolder=target.value;
      if(!flushNote()){target.value=noteFilters.folder;return;}
      noteFilters.folder=requestedFolder;
      render();
      $('#note-folder-filter').focus();
    }
    if(target.dataset.taskCheck)changeTask(target.dataset.taskCheck,{status:target.checked?'done':'todo'},'data-task-check');if(target.dataset.taskStatus)changeTask(target.dataset.taskStatus,{status:target.value});if(['priority-filter','project-filter','due-filter'].includes(target.id)){taskFilters[({'priority-filter':'priority','project-filter':'project','due-filter':'due'})[target.id]]=target.value;render();$('#'+target.id).focus();}if(target.id==='backup-file'&&target.files[0]){const file=target.files[0];target.value='';if(file.size>2*1024*1024){toast('Choose a backup under 2 MB.');return;}const reader=new FileReader();reader.onload=()=>{try{const imported=C.normalize(JSON.parse(reader.result));if(!flushNote()){toast('Save your note or export a backup before replacing the workspace.');return;}if(confirm('Replace your workspace with this backup?')){const wasCorrupt=corrupt;corrupt=false;if(commit(imported,'Backup restored.',{clearQuickTask:true}))$('#editor').close();else corrupt=wasCorrupt;}}catch(err){toast(err.message||'This backup could not be read.');}};reader.onerror=()=>toast('Could not read the backup file.');reader.readAsText(file);}});
  // Rendering replaces the filter input and would interrupt an active IME.
  function applySearchFilter(input){
    if(input.id==="global-search"){
      if(input.value===globalSearchQuery)return;
      if(!flushNote()){input.value=globalSearchQuery;return;}
      globalSearchQuery=input.value;
      if(route()!=="search")location.hash="search";
      else render();
      return;
    }
    const notes=input.id==="note-search";
    if(!notes&&input.id!=="task-search")return;
    const filters=notes?noteFilters:taskFilters;
    if(input.value===filters.query)return;
    if(notes&&!flushNote()){input.value=filters.query;return;}
    filters.query=input.value;
    const pos=input.selectionStart;
    render();
    const field=$("#"+input.id);
    field.focus();
    field.setSelectionRange?.(pos,pos);
  }
  document.addEventListener("compositionend",event=>applySearchFilter(event.target));
  document.addEventListener('input',event=>{const t=event.target;if(!event.isComposing)applySearchFilter(t);if(t.id==='note-title'||t.id==='note-body'||t.id==='note-folder'){if($('#note-save'))$('#note-save').textContent='Saving…';clearTimeout(noteTimeout);noteTimeout=setTimeout(flushNote,300);}});
  function clearDragHighlights(){document.querySelectorAll('[data-drop]').forEach(col=>col.classList.remove('drag-over'));}
  document.addEventListener('dragstart',event=>{const card=event.target.closest('[data-drag]');if(card)event.dataTransfer.setData('text/plain',card.dataset.drag);});
  document.addEventListener('dragover',event=>{const col=event.target.closest('[data-drop]');if(col){event.preventDefault();col.classList.add('drag-over');}});
  document.addEventListener('dragleave',event=>{const col=event.target.closest('[data-drop]');if(col&&!col.contains(event.relatedTarget))col.classList.remove('drag-over');});
  document.addEventListener('dragend',clearDragHighlights);
  document.addEventListener('drop',event=>{const col=event.target.closest('[data-drop]');clearDragHighlights();if(col){event.preventDefault();changeTask(event.dataTransfer.getData('text/plain'),{status:col.dataset.drop});}});
  window.addEventListener('hashchange',()=>{
    // A failed save must leave the current editor intact, including on Back/Forward.
    // The compensating hash event needs no render: it would replace the draft.
    if(route()===renderedView)return;
    if(!flushNote()){location.hash=renderedView;return;}
    const typingSearch=route()==='search'&&document.activeElement===$('#global-search');
    const dialogOpen=$('#editor').open||$('#tour').open||$('#shortcuts').open;
    render(typingSearch||dialogOpen?undefined:'#main');
  });
  window.addEventListener('beforeunload',event=>{
    if(!flushNote()){event.preventDefault();event.returnValue='';}
  });
  window.addEventListener('storage',event=>{if(event.key===KEY){try{
    const incoming=event.newValue?C.normalize(JSON.parse(event.newValue)):C.empty();
    const draft=noteSnapshot(), pending=draft!==state, original=state.notes.find(n=>n.id===selectedNote);
    if(pending&&original){
      const remote=incoming.notes.find(n=>n.id===selectedNote);
      // Keep both versions when the same note was edited or removed elsewhere.
      if(!remote||JSON.stringify(remote)!==JSON.stringify(original)){
        if(incoming.notes.length>=1000){crossTabBlocked=true;clearTimeout(noteTimeout);if($('#note-save'))$('#note-save').textContent='Another tab changed this workspace. Export a backup of this draft before reloading.';toast('Workspace is full. Export your draft backup before reloading.');return;}
        const copy={...original,id:C.uid()};incoming.notes=[copy,...incoming.notes];selectedNote=copy.id;
      }
      state=incoming;corrupt=false;crossTabBlocked=false;
      if(!flushNote()){toast('Another tab updated the workspace. Your draft is still open; retry saving or export a backup.');return;}
      render();toast(remote&&JSON.stringify(remote)===JSON.stringify(original)?'Workspace updated from another tab; your draft was saved.':'Workspace updated from another tab; your draft was saved as a separate note.');return;
    }
    state=incoming;corrupt=false;crossTabBlocked=false;render();toast('Workspace updated from another tab.');
  }catch{toast('Another tab saved an unreadable workspace. Export a backup.');}}});
  setInterval(()=>{if(state.timer){const next=C.finishTimer(state);if(next!==state){if(flushNote()&&commit(C.finishTimer(state)))toast('Session complete. Take a breath — you earned it.');}else document.querySelectorAll('[data-timer]').forEach(el=>el.textContent=timerText());}},1000);
  render();
})();
