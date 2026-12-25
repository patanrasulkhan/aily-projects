/* Runs unchanged in Node (CI) and JavaScriptCore (macOS). */
var C = typeof require==='function' ? require('../web/core.js') : (load('web/core.js'), Daylight);
var log = typeof print==='function'?print:console.log;
var passed=0;
function assert(value,message){if(!value)throw new Error(message||'Assertion failed');}
function eq(a,b){assert(JSON.stringify(a)===JSON.stringify(b),JSON.stringify(a)+' != '+JSON.stringify(b));}
function test(name,fn){fn();passed++;log('PASS '+name);}
function throws(fn){var caught=false;try{fn();}catch{caught=true;}assert(caught,'Expected error');}
const fixed=new Date('2026-10-26T12:00:00');
test('empty state has stable schema',()=>{eq(C.empty().version,1);eq(C.normalize(C.empty()),C.empty());});
test('unknown schemas are rejected',()=>{throws(()=>C.normalize({version:2}));throws(()=>C.normalize(null));});
test('task creation does not mutate input',()=>{const s=C.empty(),n=C.addTask(s,{title:'  Ship the app  '},fixed);eq(s.tasks.length,0);eq(n.tasks[0].title,'Ship the app');eq(n.tasks[0].project,'Personal');});
test('empty task is rejected',()=>{throws(()=>C.addTask(C.empty(),{title:'   '}));});
test('task titles are bounded',()=>{eq(C.addTask(C.empty(),{title:'x'.repeat(500)}).tasks[0].title.length,200);});
test('completion stamps time, reopening clears it',()=>{let s=C.addTask(C.empty(),{title:'Write tests'},fixed);const id=s.tasks[0].id;s=C.updateTask(s,id,{status:'done'},fixed);eq(s.tasks[0].completedAt,fixed.toISOString());s=C.updateTask(s,id,{status:'todo'},fixed);eq(s.tasks[0].completedAt,'');});
test('editing cannot replace a task identity',()=>{let s=C.addTask(C.empty(),{title:'Task'},fixed),id=s.tasks[0].id;s=C.updateTask(s,id,{id:'hijacked',createdAt:'changed',title:'Better'});eq(s.tasks[0].id,id);eq(s.tasks[0].createdAt,fixed.toISOString());});
test('priority and status are normalized',()=>{const t=C.addTask(C.empty(),{title:'Task',status:'invalid',priority:'bad'}).tasks[0];eq(t.status,'todo');eq(t.priority,'medium');});
test('dates reject impossible calendar dates',()=>{assert(C.validDay('2028-02-29'));assert(!C.validDay('2026-02-29'));assert(!C.validDay('2026-13-01'));assert(!C.validDay('today'));});
test('search includes project and description',()=>{let s=C.addTask(C.empty(),{title:'Read',project:'Learning',description:'Chapter four'});eq(C.filterTasks(s,{query:'LEARNING'}).length,1);eq(C.filterTasks(s,{query:'chapter'}).length,1);eq(C.filterTasks(s,{query:'missing'}).length,0);});
test('task filters combine and prioritize',()=>{let s=C.addTask(C.empty(),{title:'Low',priority:'low',project:'A'});s=C.addTask(s,{title:'High',priority:'high',project:'B'});eq(C.filterTasks(s)[0].title,'High');eq(C.filterTasks(s,{project:'A',priority:'high'}).length,0);});
test('today includes overdue and excludes done',()=>{let s=C.addTask(C.empty(),{title:'Overdue',due:'2026-10-25'},fixed);s=C.addTask(s,{title:'Later',due:'2026-10-27'},fixed);s=C.addTask(s,{title:'Done',due:'2026-10-26',status:'done'},fixed);eq(C.filterTasks(s,{today:true},fixed).map(t=>t.title),['Overdue']);});
test('habit toggle is reversible and immutable',()=>{const s={...C.empty(),habits:[{id:'h',title:'Read',days:[]}]};const n=C.toggleHabit(s,'h','2026-10-26');eq(s.habits[0].days,[]);eq(n.habits[0].days,['2026-10-26']);eq(C.toggleHabit(n,'h','2026-10-26').habits[0].days,[]);throws(()=>C.toggleHabit(s,'h','bad'));});
test('streak accepts today or yesterday as latest',()=>{eq(C.streak({days:['2026-10-25','2026-10-26']},fixed),2);eq(C.streak({days:['2026-10-24','2026-10-25']},fixed),2);eq(C.streak({days:['2026-10-24']},fixed),0);});
test('streak crosses month boundary',()=>{eq(C.streak({days:['2026-09-30','2026-10-01']},new Date('2026-10-01T12:00:00')),2);});
test('timer uses a wall clock deadline',()=>{const s=C.startTimer(C.empty(),25,1000);eq(C.remaining(s.timer,61000),1440);eq(C.remaining(s.timer,999999999),0);});
test('timer pause and resume preserve remaining time',()=>{let s=C.startTimer(C.empty(),25,1000);s=C.pauseTimer(s,61000);eq(s.timer.remaining,1440);eq(C.remaining(s.timer,999999),1440);s=C.resumeTimer(s,100000);eq(s.timer.endAt,1540000);});
test('finishing records focus exactly once',()=>{let s=C.startTimer(C.empty(),1,fixed.getTime());const end=new Date(fixed.getTime()+60000);s=C.finishTimer(s,end);eq(s.sessions.length,1);eq(s.sessions[0].minutes,1);eq(C.finishTimer(s,end).sessions.length,1);});
test('breaks are not counted as focused minutes',()=>{const s=C.startTimer(C.empty(),5,fixed.getTime(),'Break');eq(C.finishTimer(s,new Date(fixed.getTime()+300000)).sessions.length,0);});
test('premature completion does not change state',()=>{const s=C.startTimer(C.empty(),25,fixed.getTime());assert(C.finishTimer(s,fixed)===s);});
test('invalid timer lengths are rejected',()=>{for(const m of [0,-5,181,NaN,Infinity])throws(()=>C.startTimer(C.empty(),m));});
test('backup round trip preserves text',()=>{let s=C.demo(fixed);s.notes[0].body='<script>alert("x")</script>\nUnicode: café ✦';eq(C.normalize(JSON.parse(JSON.stringify(s))),s);});
test('malformed records and duplicate IDs are dropped',()=>{const s={...C.empty(),tasks:[null,{id:'one',title:'First'},{id:'one',title:'Duplicate'},{id:'',title:'No identity'}]};eq(C.normalize(s).tasks.length,1);});
test('backup rejects excessive record counts',()=>{const s=C.empty();s.habits=Array(101).fill({id:'x',title:'Read',days:[]});throws(()=>C.normalize(s));});
test('invalid timer from backup is discarded',()=>{const s=C.empty();s.timer={id:'bad',duration:1,remaining:-1,endAt:null};eq(C.normalize(s).timer,null);});
log('DAYLIGHT_TESTS_PASSED='+passed);

// Task views use the same calendar-aware selection without changing stored data.
function dueFixture(){
  let s=C.empty();
  for(const t of [
    {title:'Earlier',due:'2026-10-26',priority:'high',project:'Work',status:'doing'},
    {title:'Today',due:'2026-10-27',priority:'medium',project:'Work'},
    {title:'Tomorrow',due:'2026-10-28'},
    {title:'Unscheduled'},
    {title:'Finished earlier',due:'2026-10-26',status:'done'},
    {title:'Finished today',due:'2026-10-27',status:'done'}
  ])s=C.addTask(s,t,fixed);
  return s;
}
const taskDay=new Date(2026,9,27,0,5);
test('overdue and today are distinct and exclude completed and undated tasks',()=>{
  const s=dueFixture();
  eq(C.filterTasks(s,{due:'overdue'},taskDay).map(t=>t.title),['Earlier']);
  eq(C.filterTasks(s,{due:'today'},taskDay).map(t=>t.title),['Today']);
  eq(C.filterTasks(s,{due:'attention'},taskDay).map(t=>t.title),['Earlier','Today']);
  eq(C.filterTasks(s,{due:''},taskDay).length,6);
});
test('due filters intersect search, priority, project and status',()=>{
  const s=dueFixture();
  eq(C.filterTasks(s,{due:'attention',query:'EAR',priority:'high',project:'Work',status:'doing'},taskDay).map(t=>t.title),['Earlier']);
  eq(C.filterTasks(s,{due:'today',priority:'high'},taskDay),[]);
  eq(C.filterTasks(s,{due:'overdue',project:'Personal'},taskDay),[]);
  eq(C.filterTasks(s,{due:'attention',status:'done'},taskDay),[]);
});
test('due filtering respects local calendar boundaries including leap days',()=>{
  let s=C.addTask(C.empty(),{title:'Leap day',due:'2028-02-29'},fixed);
  eq(C.filterTasks(s,{due:'today'},new Date(2028,1,29,23,59)).length,1);
  eq(C.filterTasks(s,{due:'overdue'},new Date(2028,2,1,0,0)).length,1);
  eq(C.filterTasks(s,{due:'today'},new Date(2028,2,1,0,0)).length,0);
  s=C.addTask(s,{title:'Year end',due:'2027-12-31'},fixed);
  eq(C.filterTasks(s,{due:'overdue'},new Date(2028,0,1)).map(t=>t.title),['Year end']);
});
test('completing and reopening a filtered task updates membership',()=>{
  let s=dueFixture(),id=s.tasks[0].id;
  s=C.updateTask(s,id,{status:'done'},taskDay);
  eq(C.filterTasks(s,{due:'overdue'},taskDay).length,0);
  s=C.updateTask(s,id,{status:'todo'},taskDay);
  eq(C.filterTasks(s,{due:'overdue'},taskDay)[0].id,id);
});
test('filtering is immutable and version one backups retain all tasks',()=>{
  const s=dueFixture(),before=JSON.stringify(s);
  C.filterTasks(s,{due:'attention'},taskDay).reverse();
  eq(JSON.stringify(s),before);
  eq(C.normalize(JSON.parse(before)),s);
  eq(C.filterTasks(s,{today:true},taskDay),C.filterTasks(s,{due:'attention'},taskDay));
});

// Minimal browser boundary: exercise actual UI events without a DOM dependency.
function taskBrowser(){
  const source=typeof require==='function'?require('fs').readFileSync('web/app.js','utf8'):readFile('web/app.js');
  const handlers={},nodes={};let saved=0;
  const node=selector=>nodes[selector]||(nodes[selector]={value:'',textContent:'',innerHTML:'',focus(){},classList:{add(){},remove(){},toggle(){}}});
  const doc={querySelector:node,querySelectorAll(){return [];},addEventListener(name,fn){handlers[name]=fn;}};
  const loc={hash:'#tasks'},workspace=dueFixture();
  workspace.tasks[0].title='<img src=x onerror=bad>';
  workspace.tasks[0].description='<script>bad</script>';
  new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout',source)(
    {Daylight:C,addEventListener(){}},doc,{getItem(){return JSON.stringify(workspace);},setItem(){saved++;}},loc,()=>{},()=>{},()=>{});
  return {html:()=>node('#main').innerHTML,saves:()=>saved,
    click(dataset){handlers.click({target:{closest(selector){return selector==='[data-action]'?{dataset}:null;}}});},
    change(target){handlers.change({target});}};
}
test('task view switching retains filters, escapes content, and never saves workspace',()=>{
  const b=taskBrowser();assert(b.html().includes('class="board"'));
  b.change({id:'priority-filter',value:'high',dataset:{}});
  b.click({action:'task-view',taskView:'list'});
  assert(b.html().includes('aria-label="Task list"'));
  assert(b.html().includes('1 of 6 tasks'));
  assert(b.html().includes('&lt;img src=x onerror=bad&gt;'));
  assert(b.html().includes('&lt;script&gt;bad&lt;/script&gt;'));
  assert(!b.html().includes('<img'));
  assert(b.html().includes('data-task-check='));assert(b.html().includes('data-task-status='));
  b.click({action:'task-view',taskView:'board'});
  assert(b.html().includes('draggable="true"'));assert(b.html().includes('data-drop="doing"'));
  assert(b.html().includes('1 of 6 tasks'));eq(b.saves(),0);
});
test('due filter persists across board and list including empty results',()=>{
  const b=taskBrowser();
  b.change({id:'due-filter',value:'today',dataset:{}});
  b.change({id:'project-filter',value:'Missing project',dataset:{}});
  b.click({action:'task-view',taskView:'list'});
  assert(b.html().includes('No tasks match'));assert(b.html().includes('0 of 6 tasks'));
  assert(b.html().includes('value="today" selected'));
  b.click({action:'task-view',taskView:'board'});
  assert(b.html().includes('value="today" selected'));eq(b.saves(),0);
});
log('DAYLIGHT_EXTENDED_TESTS_PASSED='+passed);

// Habit goals extend version 1 without rewriting legacy check-in history.
test('legacy habits keep their backup shape and default to seven days',()=>{
  const s={...C.empty(),habits:[{id:'h',title:'Read',days:['2026-10-26']}]};
  eq(C.normalize(s),s);eq(C.habitTarget(s.habits[0]),7);
});
test('habit editing preserves identity and every check-in without mutating input',()=>{
  const s={...C.empty(),habits:[{id:'h',title:'Read',days:['2025-01-01','2026-10-26']}]},before=JSON.stringify(s);
  const n=C.saveHabit(s,'h',{title:'  Read a chapter  ',weeklyTarget:'3',id:'other',days:[]});
  eq(n.habits[0],{id:'h',title:'Read a chapter',days:s.habits[0].days,weeklyTarget:3});
  eq(JSON.stringify(s),before);const restored=C.normalize(JSON.parse(JSON.stringify(n)));eq(restored.habits[0].weeklyTarget,3);eq(restored.habits[0].days,n.habits[0].days);
});
test('habit creation validates names, targets and limits',()=>{
  for(const weeklyTarget of [0,8,1.5,'no',null,Infinity])throws(()=>C.saveHabit(C.empty(),'',{title:'Read',weeklyTarget}));
  throws(()=>C.saveHabit(C.empty(),'',{title:' ',weeklyTarget:3}));
  throws(()=>C.saveHabit(C.empty(),'missing',{title:'Read',weeklyTarget:3}));
  throws(()=>C.saveHabit({...C.empty(),habits:Array(100).fill({id:'h'})},'',{title:'Read',weeklyTarget:3}));
  const h=C.saveHabit(C.empty(),'',{title:'x'.repeat(110),weeklyTarget:1}).habits[0];eq(h.title.length,100);eq(h.days,[]);eq(h.weeklyTarget,1);
});
test('backup targets are bounded and malformed targets fall back safely',()=>{
  for(const target of [1,7,0,8,2.5,'3',null]){
    const s=C.normalize({...C.empty(),habits:[{id:'h',title:'Read',days:['2026-10-26'],weeklyTarget:target}]});
    eq(C.habitTarget(s.habits[0]),target===1?1:7);eq(s.habits[0].days,['2026-10-26']);
  }
});
test('weekly goals use Monday through Sunday and exclude future check-ins',()=>{
  const h={weeklyTarget:2,days:['2026-10-25','2026-10-26','2026-10-28','2026-10-28','2026-10-29','2026-11-01','bad']};
  eq(C.habitWeek(h,new Date(2026,9,28,0,1)),{start:'2026-10-26',end:'2026-11-01',count:2,target:2,met:true});
  eq(C.habitWeek(h,new Date(2026,10,1,23,59)).count,4);
  eq(C.habitWeek(h,new Date(2026,10,2)).count,0);
});
test('weekly boundaries cross years and leap days using local dates',()=>{
  eq(C.habitWeek({days:['2027-12-31','2028-01-01']},new Date(2028,0,2)).start,'2027-12-27');
  eq(C.habitWeek({days:['2028-02-29'],weeklyTarget:1},new Date(2028,2,1)).count,1);
  eq(C.habitWeek({days:['2028-02-29']},new Date(2028,2,6)).count,0);
});
test('check-in toggles change weekly progress and retain daily streak semantics',()=>{
  let s=C.saveHabit(C.empty(),'',{title:'Read',weeklyTarget:1}),id=s.habits[0].id;
  s=C.toggleHabit(s,id,'2026-10-28');assert(C.habitWeek(s.habits[0],new Date(2026,9,28)).met);
  eq(C.streak(s.habits[0],new Date(2026,9,28)),1);
  s=C.toggleHabit(s,id,'2026-10-28');eq(C.habitWeek(s.habits[0],new Date(2026,9,28)).count,0);
});
function habitBrowser(){
  const source=typeof require==='function'?require('fs').readFileSync('web/app.js','utf8'):readFile('web/app.js');
  const handlers={},nodes={};let stored={...C.empty(),habits:[{id:'h',title:'<Read & reflect>',days:['2026-10-26'],weeklyTarget:3}]},saves=0,fail=false;
  const node=s=>nodes[s]||(nodes[s]={value:'',textContent:'',innerHTML:'',focus(){},showModal(){this.open=true;},close(){this.open=false;},classList:{add(){},remove(){},toggle(){}}});
  new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout','FormData',source)(
    {Daylight:C,addEventListener(){}},{querySelector:node,querySelectorAll(){return [];},addEventListener(k,fn){handlers[k]=fn;}},
    {getItem(){return JSON.stringify(stored);},setItem(k,v){if(fail)throw new Error('Full');stored=JSON.parse(v);saves++;}},
    {hash:'#habits'},()=>{},()=>{},()=>{},function(form){return Object.entries(form.values);});
  return {node,state:()=>stored,saves:()=>saves,fail(){fail=true;},click(dataset){handlers.click({target:{closest(s){return s==='[data-action]'?{dataset}:null;}}});},submit(values){handlers.submit({preventDefault(){},target:{id:'editor-form',values}});}};
}
test('habit editor prefills escaped names and saves goals without losing history',()=>{
  const b=habitBrowser();assert(b.node('#main').innerHTML.includes('<progress'));assert(b.node('#main').innerHTML.includes('Monday–Sunday'));
  b.click({action:'edit-habit',id:'h'});assert(b.node('#editor-fields').innerHTML.includes('&lt;Read &amp; reflect&gt;'));
  assert(b.node('#editor-fields').innerHTML.includes('value="3" selected'));eq(b.saves(),0);
  b.submit({title:'Reflect',weeklyTarget:'2'});eq(b.state().habits[0].title,'Reflect');eq(b.state().habits[0].weeklyTarget,2);
  eq(b.state().habits[0].days,['2026-10-26']);eq(b.node('#editor').open,false);
  b.click({action:'habit'});b.submit({title:'Walk',weeklyTarget:'4'});eq(b.state().habits.length,2);
});
test('cancelled, invalid and failed habit edits preserve stored data',()=>{
  const b=habitBrowser(),before=JSON.stringify(b.state());b.click({action:'edit-habit',id:'h'});b.click({action:'close-dialog'});eq(b.saves(),0);
  b.click({action:'edit-habit',id:'h'});b.submit({title:' ',weeklyTarget:'3'});eq(b.saves(),0);eq(b.node('#editor').open,true);
  b.fail();b.submit({title:'Changed',weeklyTarget:'2'});eq(JSON.stringify(b.state()),before);eq(b.node('#editor').open,true);
});
log('DAYLIGHT_HABIT_TESTS_PASSED='+passed);

// Keyboard shortcuts exercise the shipped event handler and modal boundaries.
function shortcutBrowser(initial){
  const source=typeof require==='function'?require('fs').readFileSync('web/app.js','utf8'):readFile('web/app.js');
  const handlers={},nodes={},loc={hash:'#overview'};let stored=initial||C.empty(),saves=0,focused='',prevented=0,fail=false;
  const node=s=>nodes[s]||(nodes[s]={value:'',innerHTML:'',textContent:'',open:false,
    focus(){focused=s;doc.activeElement=this;},select(){this.selected=true;},
    showModal(){this.open=true;},close(){this.open=false;if(this.onclose)this.onclose();},
    addEventListener(k,fn){this['on'+k]=fn;},classList:{add(){},remove(){},toggle(){}}});
  const doc={activeElement:null,querySelector(s){if(s==='dialog[open]')return node('#editor').open||node('#shortcuts').open?{}:null;if(s==='#note-body')return null;return node(s);},querySelectorAll(){return [];},addEventListener(k,fn){handlers[k]=fn;}};
  new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout','FormData',source)(
    {Daylight:C,addEventListener(){}},doc,{getItem(){return JSON.stringify(stored);},setItem(k,v){if(fail)throw new Error('Full');stored=JSON.parse(v);saves++;}},loc,()=>{},()=>{},()=>{},function(form){return Object.entries(form.values);});
  return {node,loc,fail(){fail=true;},focus:()=>focused,saves:()=>saves,state:()=>stored,prevented:()=>prevented,
    key(code,extra){handlers.keydown(Object.assign({code,altKey:true,shiftKey:true,target:{closest(){return null;}},preventDefault(){prevented++;}},extra||{}));},
    click(action){handlers.click({target:{closest(s){return s==='[data-action]'?{dataset:{action}}:null;}}});},
    submit(values){handlers.submit({preventDefault(){},target:{id:'editor-form',values}});}};
}
test('shortcuts navigate every view, focus main, and leave persistence untouched',()=>{
  const b=shortcutBrowser();['overview','tasks','habits','notes','focus'].forEach((view,i)=>{b.key('Digit'+(i+1));eq(b.loc.hash,view);eq(b.focus(),'#main');});
  eq(b.saves(),0);eq(b.prevented(),5);
});
test('search shortcut focuses and selects the existing search without saving',()=>{
  const b=shortcutBrowser();b.node('#global-search').value='Previous query';b.key('KeyS');eq(b.focus(),'#global-search');assert(b.node('#global-search').selected);eq(b.node('#global-search').value,'Previous query');eq(b.saves(),0);
});
test('creation shortcuts use existing editors and normal version one saves',()=>{
  const b=shortcutBrowser();b.key('KeyT');assert(b.node('#editor').open);b.submit({title:'Keyboard task'});eq(b.state().tasks[0].title,'Keyboard task');
  b.key('KeyH');assert(b.node('#editor-fields').innerHTML.includes('weeklyTarget'));b.submit({title:'Keyboard habit',weeklyTarget:'2'});eq(b.state().habits[0].weeklyTarget,2);
  b.key('KeyN');eq(b.loc.hash,'notes');eq(b.state().notes.length,1);eq(b.focus(),'#note-title');eq(C.normalize(b.state()),b.state());eq(b.saves(),3);
});
test('typing, composition, repeats, reserved modifiers and open dialogs suppress shortcuts',()=>{
  const b=shortcutBrowser();
  for(const extra of [{altKey:false},{shiftKey:false},{ctrlKey:true},{metaKey:true},{repeat:true},{isComposing:true},{defaultPrevented:true},{target:{isContentEditable:true}},{target:{closest(){return {};}}}])b.key('KeyN',extra);
  b.key('KeyX');eq(b.prevented(),0);eq(b.saves(),0);
  b.click('task');b.key('KeyN');b.key('Digit2');eq(b.loc.hash,'#overview');eq(b.saves(),0);assert(b.node('#editor').open);
  b.click('close-dialog');b.key('KeyN');eq(b.state().notes.length,1);
});
test('guide opens from help or shortcut, blocks actions, and restores opener focus',()=>{
  const b=shortcutBrowser();b.node('help-button').focus();b.click('shortcuts');assert(b.node('#shortcuts').open);b.key('KeyN');eq(b.saves(),0);
  b.click('close-shortcuts');eq(b.focus(),'help-button');b.key('KeyK');assert(b.node('#shortcuts').open);
  // Native Escape emits close, using the same focus-restoration path.
  b.node('#shortcuts').close();eq(b.focus(),'help-button');eq(b.saves(),0);
});
test('guide markup exposes its name, description, key reference and visible entry point',()=>{
  const html=typeof require==='function'?require('fs').readFileSync('web/index.html','utf8'):readFile('web/index.html');
  assert(html.includes('data-action="shortcuts"'));assert(html.includes('aria-keyshortcuts="Alt+Shift+K"'));
  assert(html.includes('aria-labelledby="shortcuts-title" aria-describedby="shortcuts-description"'));
  for(const key of ['S','T','H','N','K'])assert(html.includes('<kbd>'+key+'</kbd>'));
  assert(html.includes('Escape to close'));assert(html.includes('Option + Shift on Mac'));
});
log('DAYLIGHT_SHORTCUT_TESTS_PASSED='+passed);
test('shortcut creation failures preserve workspace and keep editors available',()=>{
  const b=shortcutBrowser(),before=JSON.stringify(b.state());b.fail();b.key('KeyN');eq(JSON.stringify(b.state()),before);eq(b.loc.hash,'#overview');
  b.key('KeyT');b.submit({title:'Unsaved task'});assert(b.node('#editor').open);eq(JSON.stringify(b.state()),before);eq(b.saves(),0);
});
log('DAYLIGHT_SHORTCUT_FAILURE_TESTS_PASSED='+passed);

// Optional note folders preserve legacy version 1 backups.
function noteFixture(){return {...C.empty(),notes:[
  {id:'a',title:'Garden plan',body:'Plant café herbs',pinned:false,updatedAt:'2026-10-30T12:00:00Z',folder:'Home'},
  {id:'b',title:'Reading',body:'Garden essays',pinned:true,updatedAt:'2026-10-29T12:00:00Z',folder:'Ideas'},
  {id:'c',title:'Loose thought',body:'A quiet walk',pinned:false,updatedAt:'2026-10-28T12:00:00Z'}]};}
test('note folders round trip while old backups retain their shape',()=>{
  const legacy={...C.empty(),notes:[noteFixture().notes[2]]};eq(C.normalize(legacy),legacy);
  const s=noteFixture();eq(C.normalize(JSON.parse(JSON.stringify(s))),s);eq(s.version,1);
});
test('note folder normalization trims bounds and discards malformed values',()=>{
  for(const value of [null,[],{},42,'   ']){const s=noteFixture();s.notes[0].folder=value;assert(!('folder' in C.normalize(s).notes[0]));}
  const s=noteFixture();s.notes[0].folder='  '+'x'.repeat(90)+'  ';eq(C.normalize(s).notes[0].folder,'x'.repeat(60));
});
test('note search combines title and body with exact folders and Unfiled',()=>{
  const s=noteFixture(),before=JSON.stringify(s);
  eq(C.filterNotes(s,{query:' GARDEN '}).map(n=>n.id),['b','a']);
  eq(C.filterNotes(s,{query:'CAFÉ',folder:'folder:Home'}).map(n=>n.id),['a']);
  eq(C.filterNotes(s,{query:'garden',folder:'folder:Ideas'}).map(n=>n.id),['b']);
  eq(C.filterNotes(s,{folder:'unfiled'}).map(n=>n.id),['c']);
  eq(C.filterNotes(s,{query:'garden',folder:'unfiled'}),[]);
  s.notes[0].folder='unfiled';eq(C.filterNotes(s,{folder:'folder:unfiled'}).map(n=>n.id),['a']);
  s.notes[0].folder='Home';C.filterNotes(s).reverse();eq(JSON.stringify(s),before);
});
function noteBrowser(initial){
  const source=typeof require==='function'?require('fs').readFileSync('web/app.js','utf8'):readFile('web/app.js');
  let stored=initial||noteFixture(),saves=0,fail=false,focused='',html='',pending;
  const handlers={},nodes={};let hash='#notes';const loc={get hash(){return hash;},set hash(value){hash=value.startsWith('#')?value:'#'+value;}};
  const decode=s=>s.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
  const node=s=>nodes[s]||(nodes[s]={value:'',textContent:'',innerHTML:'',selectionStart:0,focus(){focused=s;},setSelectionRange(a){this.selectionStart=a;},classList:{add(){},remove(){},toggle(){}}});
  Object.defineProperty(node('#main'),'innerHTML',{get(){return html;},set(value){html=value;for(const id of ['note-title','note-body','note-folder','note-search']){const input=new RegExp('<input[^>]*id="'+id+'"[^>]*value="([^"]*)"').exec(html);const area=new RegExp('<textarea[^>]*id="'+id+'"[^>]*>([\\s\\S]*?)</textarea>').exec(html);node('#'+id).value=decode(input?input[1]:area?area[1]:'');}}});
  const doc={querySelector(s){if(['#note-title','#note-body','#note-folder'].includes(s)&&!html.includes('id="'+s.slice(1)+'"'))return null;return node(s);},querySelectorAll(){return [];},addEventListener(k,fn){handlers[k]=fn;}};
  new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout',source)(
    {Daylight:C,addEventListener(){}},doc,{getItem(){return JSON.stringify(stored);},setItem(k,v){if(fail)throw new Error('Full');stored=JSON.parse(v);saves++;}},loc,()=>{},fn=>{pending=fn;},()=>{pending=null;});
  return {node,loc,html:()=>html,state:()=>stored,saves:()=>saves,focus:()=>focused,fail(value){fail=value;},tick(){if(pending)pending();},
    input(id,value){node('#'+id).value=value;handlers.input({target:Object.assign(node('#'+id),{id})});},
    folder(value){const t={id:'note-folder-filter',value,dataset:{}};handlers.change({target:t});return t.value;},
    click(action,id){handlers.click({target:{closest(s){return s==='[data-action]'?{dataset:{action,id}}:null;}}});}};
}
test('notes expose labeled filters, escaped folders and selected states without writes',()=>{
  const s=noteFixture();s.notes[1].folder='<Ideas & "plans">';const b=noteBrowser(s);
  assert(b.html().includes('for="note-search"'));assert(b.html().includes('for="note-folder-filter"'));
  assert(b.html().includes('&lt;Ideas &amp; &quot;plans&quot;&gt;'));assert(!b.html().includes('<Ideas'));
  assert(b.html().includes('aria-pressed="true"'));assert(b.html().includes('3 of 3 notes'));eq(b.saves(),0);
  b.input('note-search','garden');assert(b.html().includes('2 of 3 notes'));eq(b.focus(),'#note-search');
  b.folder('folder:Home');assert(b.html().includes('1 of 3 notes'));eq(b.focus(),'#note-folder-filter');eq(b.saves(),0);
  b.folder('unfiled');assert(b.html().includes('No notes match'));assert(!b.html().includes('id="note-body"'));
  b.click('clear-note-filters');assert(b.html().includes('3 of 3 notes'));eq(b.focus(),'#note-search');eq(b.saves(),0);
});
test('note autosave retains folder text body identity and pinning through backup',()=>{
  const b=noteBrowser();b.input('note-folder','  Work & ideas  ');b.input('note-body','Changed text');b.tick();
  const n=b.state().notes.find(n=>n.id==='b');eq(n.folder,'Work & ideas');eq(n.body,'Changed text');assert(n.pinned);eq(n.title,'Reading');eq(C.normalize(b.state()),b.state());
  b.input('note-folder','');b.tick();assert(!('folder' in b.state().notes.find(n=>n.id==='b')));
});
test('filtering flushes pending edits before switching the selected note',()=>{
  const b=noteBrowser();b.input('note-body','Pending words');b.folder('folder:Home');
  eq(b.state().notes.find(n=>n.id==='b').body,'Pending words');eq(b.node('#note-title').value,'Garden plan');
  b.input('note-body','Herbs and flowers');b.input('note-search','no matches');
  eq(b.state().notes.find(n=>n.id==='a').body,'Herbs and flowers');assert(b.html().includes('No notes match'));
});
test('failed note saves retain the editor and block folder changes selection and creation',()=>{
  const b=noteBrowser(),before=JSON.stringify(b.state());b.fail(true);b.input('note-body','Keep this draft');b.tick();
  assert(b.node('#note-save').textContent.includes('Could not save'));eq(b.folder('folder:Home'),'');
  b.click('select-note','a');eq(b.node('#note-body').value,'Keep this draft');b.click('note');eq(JSON.stringify(b.state()),before);eq(b.saves(),0);
  b.fail(false);b.folder('folder:Home');eq(b.state().notes.find(n=>n.id==='b').body,'Keep this draft');
});
test('new notes and global note links reveal their note despite active filters',()=>{
  const b=noteBrowser();b.folder('unfiled');b.input('note-search','missing');b.click('note');
  assert(b.html().includes('4 of 4 notes'));eq(b.node('#note-title').value,'Untitled note');eq(b.focus(),'#note-title');
  b.folder('unfiled');b.click('open-note','a');eq(b.node('#note-title').value,'Garden plan');assert(b.html().includes('4 of 4 notes'));
});
log('DAYLIGHT_NOTE_TESTS_PASSED='+passed);
test('saved folders become available immediately in the filter and suggestions',()=>{
  const b=noteBrowser();b.input('note-folder','New folder');b.tick();
  assert(b.node('#note-folder-filter').innerHTML.includes('value="folder:New folder"'));
  assert(b.node('#note-folders').innerHTML.includes('value="New folder"'));
  b.folder('folder:New folder');assert(b.html().includes('1 of 3 notes'));
});
log('DAYLIGHT_NOTE_FOLDER_TESTS_PASSED='+passed);

// Weekly focus history is derived without changing version 1 session records.
test('focus weeks aggregate every session and include seven zero-filled local days',()=>{
  const s={...C.empty(),sessions:[{id:'a',day:'2026-10-26',minutes:25},{id:'b',day:'2026-10-26',minutes:12.5},{id:'c',day:'2026-10-31',minutes:50},{id:'d',day:'2026-10-25',minutes:10},{id:'future',day:'2026-11-01',minutes:25}]};
  const before=JSON.stringify(s),w=C.focusWeek(s,new Date(2026,9,31,23,59));
  eq(w.start,'2026-10-26');eq(w.end,'2026-11-01');eq(w.days.length,7);eq(w.minutes,87.5);eq(w.count,3);
  eq(w.days[0],{day:'2026-10-26',minutes:37.5,count:2});eq(w.days[1].minutes,0);eq(w.days[6].count,0);
  w.days[0].minutes=0;eq(JSON.stringify(s),before);eq(C.normalize(JSON.parse(before)),s);
});
test('focus week navigation crosses years leap days and daylight saving boundaries',()=>{
  eq(C.focusWeek(C.empty(),new Date(2028,0,2)).start,'2027-12-27');
  eq(C.focusWeek(C.empty(),new Date(2028,2,5)).days.map(d=>d.day),['2028-02-28','2028-02-29','2028-03-01','2028-03-02','2028-03-03','2028-03-04','2028-03-05']);
  const w=C.focusWeek(C.empty(),new Date(2026,10,2),-1);eq(w.start,'2026-10-26');eq(w.end,'2026-11-01');
  eq(C.focusWeek(C.empty(),new Date(2026,10,2),1).start,'2026-11-02');
});
test('completed focus contributes once and breaks contribute nothing to weekly history',()=>{
  let s=C.startTimer(C.empty(),25,fixed.getTime());const end=new Date(fixed.getTime()+25*60000);
  s=C.finishTimer(s,end);s=C.finishTimer(s,end);eq(C.focusWeek(s,end).count,1);eq(C.focusWeek(s,end).minutes,25);
  s=C.startTimer(s,5,end.getTime(),'Break');s=C.finishTimer(s,new Date(end.getTime()+5*60000));eq(C.focusWeek(s,end).count,1);
});
function focusBrowser(initial){
  const source=typeof require==='function'?require('fs').readFileSync('web/app.js','utf8'):readFile('web/app.js');
  const nodes={},handlers={};let saves=0,focused='';
  const node=s=>nodes[s]||(nodes[s]={value:'',textContent:'',innerHTML:'',focus(){focused=s;},classList:{add(){},remove(){},toggle(){}}});
  new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout',source)(
    {Daylight:C,addEventListener(){}},{querySelector:node,querySelectorAll(){return [];},addEventListener(k,fn){handlers[k]=fn;}},
    {getItem(){return JSON.stringify(initial);},setItem(){saves++;}},{hash:'#focus'},()=>{},()=>{},()=>{});
  return {html:()=>node('#main').innerHTML,saves:()=>saves,focus:()=>focused,click(direction){handlers.click({target:{closest(s){return s==='[data-action]'?{dataset:{action:'focus-week',direction}}:null;}}});}};
}
test('weekly history exposes named controls table headers totals and an empty state',()=>{
  const b=focusBrowser(C.empty()),html=b.html();assert(html.includes('aria-labelledby="focus-history-title"'));
  assert(html.includes('aria-label="Previous week" disabled'));assert(html.includes('aria-label="Next week" disabled'));
  assert(html.includes('Daily focus totals for'));assert(html.includes('scope="col">Minutes'));assert(html.includes('scope="row"'));
  assert(html.includes('0 minutes · 0 sessions'));assert(html.includes('No completed focus sessions this week'));
  assert(html.includes('aria-hidden="true"'));eq(b.saves(),0);
});
test('weekly browsing retains timer recent sessions and avoids persistence writes',()=>{
  const today=new Date(),thisWeek=C.focusWeek(C.empty(),today),older=new Date(thisWeek.start+'T12:00:00');older.setDate(older.getDate()-14);
  const s={...C.empty(),sessions:[{id:'old',day:C.dayKey(older),minutes:45},{id:'today',day:C.dayKey(today),minutes:25}]};
  const b=focusBrowser(s);assert(b.html().includes('25 minutes · 1 session'));assert(b.html().includes('Begin session'));assert(b.html().includes('Your time, well spent'));
  b.click('previous');assert(b.html().includes('0 minutes · 0 sessions'));eq(b.focus(),'[data-direction="previous"]');
  b.click('previous');assert(b.html().includes('45 minutes · 1 session'));assert(b.html().includes('aria-label="Previous week" disabled'));
  b.click('previous');assert(b.html().includes('45 minutes · 1 session'));
  b.click('next');assert(b.html().includes('0 minutes · 0 sessions'));b.click('current');assert(b.html().includes('25 minutes · 1 session'));
  b.click('next');assert(b.html().includes('25 minutes · 1 session'));eq(b.saves(),0);
});
log('DAYLIGHT_FOCUS_WEEK_TESTS_PASSED='+passed);

// Repeating tasks retain completed occurrences and generate just one successor.
test('daily and weekly next dates cross calendar and daylight saving boundaries',()=>{
  for(const [day,repeat,want] of [
    ['2027-12-31','daily','2028-01-01'],['2028-02-28','daily','2028-02-29'],
    ['2028-02-29','daily','2028-03-01'],['2026-02-28','daily','2026-03-01'],
    ['2026-10-31','daily','2026-11-01'],['2026-11-01','daily','2026-11-02'],
    ['2026-03-07','weekly','2026-03-14'],['2026-10-28','weekly','2026-11-04'],
    ['2028-02-25','weekly','2028-03-03'],['2027-12-28','weekly','2028-01-04']
  ])eq(C.nextTaskDay(day,repeat,fixed),want);
  eq(C.nextTaskDay('','daily',new Date(2026,10,1,0,5)),'2026-11-02');
  throws(()=>C.nextTaskDay('9999-12-31','daily',fixed));
});
test('completion retains history and copies task details into one next open occurrence',()=>{
  const s=C.addTask(C.empty(),{title:'Water plants',description:'Small pot',project:'Home',priority:'high',due:'2026-10-20',repeat:'weekly'},fixed),before=JSON.stringify(s),id=s.tasks[0].id;
  let n=C.updateTask(s,id,{status:'done'},fixed);
  eq(JSON.stringify(s),before);eq(n.tasks.length,2);eq(n.tasks[0].status,'done');eq(n.tasks[0].completedAt,fixed.toISOString());assert(n.tasks[0].repeatGenerated);
  const next=n.tasks[1];assert(next.id!==id);eq(next.title,'Water plants');eq(next.description,'Small pot');eq(next.project,'Home');eq(next.priority,'high');eq(next.repeat,'weekly');eq(next.due,'2026-10-27');eq(next.status,'todo');eq(next.completedAt,'');assert(!next.repeatGenerated);
  n=C.updateTask(n,id,{status:'done'},fixed);n=C.updateTask(n,id,{status:'todo'},fixed);n=C.updateTask(n,id,{status:'done',repeatGenerated:false},fixed);eq(n.tasks.length,2);
  n=C.updateTask(n,next.id,{status:'done'},fixed);eq(n.tasks.length,3);eq(n.tasks[2].due,'2026-11-03');
});
test('repeat backups retain optional metadata without rewriting legacy tasks',()=>{
  const legacy=C.addTask(C.empty(),{title:'Legacy'},fixed);eq(C.normalize(legacy),legacy);assert(!('repeat' in legacy.tasks[0]));
  let s=C.addTask(legacy,{title:'Repeat',repeat:'daily'},fixed),id=s.tasks[1].id;
  s=C.updateTask(s,id,{status:'done'},fixed);s=C.normalize(JSON.parse(JSON.stringify(s)));eq(s.tasks[2].due,'2026-10-27');
  s=C.updateTask(s,id,{status:'todo'},fixed);s=C.updateTask(s,id,{status:'done'},fixed);eq(s.tasks.length,3);eq(C.normalize(s),s);
  for(const repeat of [null,{},'monthly','<script>']){const n=C.normalize({...legacy,tasks:[{...legacy.tasks[0],repeat,repeatGenerated:'yes'}]});assert(!('repeat' in n.tasks[0]));assert(!('repeatGenerated' in n.tasks[0]));}
});
test('repeat edits cancellation and existing completed tasks avoid unexpected copies',()=>{
  let s=C.addTask(C.empty(),{title:'Task',repeat:'daily',due:'2026-11-01'},fixed),id=s.tasks[0].id;
  s=C.updateTask(s,id,{repeat:'weekly',due:'2026-12-30',status:'doing'},fixed);eq(s.tasks.length,1);
  s=C.updateTask(s,id,{repeat:'',status:'done'},fixed);eq(s.tasks.length,1);assert(!s.tasks[0].repeat);
  s=C.updateTask(s,id,{repeat:'daily'},fixed);eq(s.tasks.length,1);
  const done=C.addTask(C.empty(),{title:'Already done',repeat:'daily',status:'done'},fixed);eq(done.tasks.length,1);
});
test('repeat completion at storage limits or calendar overflow fails atomically',()=>{
  let s=C.addTask(C.empty(),{title:'Repeat',repeat:'daily',due:'9999-12-31'},fixed),before=JSON.stringify(s);
  throws(()=>C.updateTask(s,s.tasks[0].id,{status:'done'},fixed));eq(JSON.stringify(s),before);
  s={...s,tasks:Array.from({length:3000},(_,i)=>({...s.tasks[0],id:'task-'+i,due:'2026-11-01'}))};before=JSON.stringify(s);
  throws(()=>C.updateTask(s,'task-0',{status:'done'},fixed));eq(JSON.stringify(s),before);
  s=C.updateTask(s,'task-0',{repeat:'',status:'done'},fixed);eq(s.tasks.length,3000);eq(s.tasks[0].status,'done');
});
function repeatBrowser(initial){
  const source=typeof require==='function'?require('fs').readFileSync('web/app.js','utf8'):readFile('web/app.js');
  const handlers={},nodes={};let stored=initial,saves=0,fail=false;
  const node=s=>nodes[s]||(nodes[s]={value:'',textContent:'',innerHTML:'',focus(){},showModal(){this.open=true;},close(){this.open=false;},classList:{add(){},remove(){},toggle(){}}});
  new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout','FormData',source)(
    {Daylight:C,addEventListener(){}},{querySelector:node,querySelectorAll(){return [];},addEventListener(k,fn){handlers[k]=fn;}},
    {getItem(){return JSON.stringify(stored);},setItem(k,v){if(fail)throw new Error('Full');stored=JSON.parse(v);saves++;}},
    {hash:'#tasks'},()=>{},()=>{},()=>{},function(form){return Object.entries(form.values);});
  return {node,state:()=>stored,saves:()=>saves,fail(v){fail=v;},
    click(action,id,taskView){handlers.click({target:{closest(s){return s==='[data-action]'?{dataset:{action,id,taskView}}:null;}}});},
    submit(values){handlers.submit({preventDefault(){},target:{id:'editor-form',values}});},
    change(id,status,check){handlers.change({target:{dataset:check?{taskCheck:id}:{taskStatus:id},value:status,checked:status==='done'}});},
    drop(id){handlers.drop({preventDefault(){},dataTransfer:{getData(){return id;}},target:{closest(){return {dataset:{drop:'done'}};}}});}};
}
test('repeat editor exposes selection help and board and list labels',()=>{
  const s=C.addTask(C.empty(),{title:'<Repeat>',repeat:'weekly',due:'2026-11-01'},fixed),b=repeatBrowser(s);
  assert(b.node('#main').innerHTML.includes('Repeats weekly'));assert(!b.node('#main').innerHTML.includes('<Repeat>'));
  b.click('edit-task',s.tasks[0].id);const html=b.node('#editor-fields').innerHTML;
  assert(html.includes('Repeat<select name="repeat" aria-describedby="repeat-help"'));assert(html.includes('value="weekly" selected'));assert(html.includes('Reopening does not create another copy'));
  b.submit({title:'Edited',repeat:'daily',due:'2026-11-02',status:'todo'});eq(b.state().tasks[0].repeat,'daily');eq(b.state().tasks.length,1);
  b.click('task-view',null,'list');assert(b.node('#main').innerHTML.includes('Repeats daily'));assert(b.node('#main').innerHTML.includes('aria-label="Task list"'));
  b.click('task');b.submit({title:'New weekly',repeat:'weekly'});eq(b.state().tasks[1].repeat,'weekly');eq(C.normalize(b.state()),b.state());
});
test('checkbox status drag and editor completion all generate exactly one successor',()=>{
  for(const path of ['checkbox','status','drop','editor']){
    const b=repeatBrowser(C.addTask(C.empty(),{title:'Repeat',repeat:'daily',due:'2026-11-01'},fixed)),id=b.state().tasks[0].id;
    if(path==='drop')b.drop(id);else if(path==='editor'){b.click('edit-task',id);b.submit({title:'Repeat',repeat:'daily',due:'2026-11-01',status:'done'});}else b.change(id,'done',path==='checkbox');
    eq(b.state().tasks.length,2);eq(b.state().tasks[1].due,'2026-11-02');eq(b.saves(),1);
    b.change(id,'todo',true);b.change(id,'done',true);eq(b.state().tasks.length,2);
  }
});
test('failed recurrence writes and calendar errors preserve stored tasks and allow retry',()=>{
  const b=repeatBrowser(C.addTask(C.empty(),{title:'Repeat',repeat:'daily',due:'2026-11-01'},fixed)),id=b.state().tasks[0].id,before=JSON.stringify(b.state());
  b.fail(true);b.change(id,'done',true);eq(JSON.stringify(b.state()),before);eq(b.saves(),0);
  b.click('edit-task',id);b.submit({title:'Repeat',repeat:'daily',status:'done'});assert(b.node('#editor').open);eq(JSON.stringify(b.state()),before);
  b.fail(false);b.change(id,'done',false);eq(b.state().tasks.length,2);eq(b.saves(),1);
  const edge=repeatBrowser(C.addTask(C.empty(),{title:'Edge',repeat:'daily',due:'9999-12-31'},fixed));edge.drop(edge.state().tasks[0].id);eq(edge.saves(),0);assert(edge.node('#toast').textContent.includes('supported calendar'));
});
log('DAYLIGHT_REPEAT_TESTS_PASSED='+passed);

// Custom day intervals extend recurrence without changing legacy backup records.
test('custom intervals cross leap years month ends years and daylight saving dates',()=>{
  for(const [day,days,want] of [
    ['2028-02-28',2,'2028-03-01'],['2026-01-31',30,'2026-03-02'],
    ['2027-12-31',14,'2028-01-14'],['2026-03-07',2,'2026-03-09'],
    ['2026-10-31',2,'2026-11-02'],['2027-03-01',365,'2028-02-29'],
    ['2026-11-05',1,'2026-11-06']
  ])eq(C.nextTaskDay(day,'custom',fixed,days),want);
  eq(C.nextTaskDay('','custom',new Date(2026,10,5,0,5),10),'2026-11-15');
  throws(()=>C.nextTaskDay('9999-12-31','custom',fixed,365));
});
test('custom intervals validate writes and discard malformed backup schedules',()=>{
  const s=C.addTask(C.empty(),{title:'Valid',repeat:'custom',repeatEvery:14},fixed),before=JSON.stringify(s);
  for(const value of [undefined,null,'14',0,-1,1.5,366,Infinity,NaN,{}]){
    throws(()=>C.addTask(C.empty(),{title:'Invalid',repeat:'custom',repeatEvery:value},fixed));
    throws(()=>C.updateTask(s,s.tasks[0].id,{repeatEvery:value},fixed));
    const t=C.normalize({...s,tasks:[{...s.tasks[0],repeatEvery:value}]}).tasks[0];
    assert(!('repeat' in t));assert(!('repeatEvery' in t));
  }
  eq(JSON.stringify(s),before);eq(C.normalize(JSON.parse(before)),s);
  const daily=C.updateTask(s,s.tasks[0].id,{repeat:'daily'},fixed);assert(!('repeatEvery' in daily.tasks[0]));
});
test('custom completion copies interval preserves history and advances late tasks once',()=>{
  const s=C.addTask(C.empty(),{title:'Change filter',description:'Keep receipt',project:'Home',priority:'high',repeat:'custom',repeatEvery:30,due:'2026-01-31'},fixed),before=JSON.stringify(s),id=s.tasks[0].id;
  let n=C.updateTask(s,id,{status:'done'},fixed);eq(JSON.stringify(s),before);eq(n.tasks.length,2);
  const next=n.tasks[1];eq(next.due,'2026-03-02');eq(next.repeatEvery,30);eq(next.repeat,'custom');eq(next.description,'Keep receipt');eq(next.project,'Home');eq(next.priority,'high');
  n=C.normalize(JSON.parse(JSON.stringify(n)));n=C.updateTask(n,id,{status:'todo'},fixed);n=C.updateTask(n,id,{status:'done'},fixed);eq(n.tasks.length,2);
  n=C.updateTask(n,next.id,{repeatEvery:14,status:'done'},fixed);eq(n.tasks[2].due,'2026-03-16');eq(n.tasks[2].repeatEvery,14);
  n=C.updateTask(n,n.tasks[2].id,{repeat:'',status:'done'},fixed);eq(n.tasks.length,3);assert(!n.tasks[2].repeatEvery);
});
test('custom editor exposes interval labels guidance and validates before saving',()=>{
  const b=repeatBrowser(C.addTask(C.empty(),{title:'<Custom>',repeat:'custom',repeatEvery:14,due:'2026-11-05'},fixed)),id=b.state().tasks[0].id;
  assert(b.node('#main').innerHTML.includes('Repeats every 14 days'));
  b.click('edit-task',id);const html=b.node('#editor-fields').innerHTML;
  assert(html.includes('value="custom" selected'));assert(html.includes('Custom interval (days)<input'));
  assert(html.includes('name="repeatEvery" min="1" max="365" step="1" value="14"'));assert(html.includes('id="repeat-interval-help"'));
  const before=JSON.stringify(b.state());b.submit({title:'Invalid',repeat:'custom',repeatEvery:'2.5'});eq(JSON.stringify(b.state()),before);eq(b.saves(),0);assert(b.node('#editor').open);
  b.submit({title:'Edited',repeat:'custom',repeatEvery:'10',due:'2026-11-05'});eq(b.state().tasks[0].repeatEvery,10);eq(C.normalize(b.state()),b.state());
  b.click('task-view',null,'list');assert(b.node('#main').innerHTML.includes('Repeats every 10 days'));
  b.click('task');b.submit({title:'Daily custom',repeat:'custom',repeatEvery:'1'});assert(b.node('#main').innerHTML.includes('Repeats every 1 day</span>'));
});
test('all completion paths retain custom intervals with atomic save and retry',()=>{
  for(const path of ['checkbox','status','drop','editor']){
    const b=repeatBrowser(C.addTask(C.empty(),{title:'Repeat',repeat:'custom',repeatEvery:14,due:'2026-11-05'},fixed)),id=b.state().tasks[0].id,before=JSON.stringify(b.state());
    const complete=()=>{if(path==='drop')b.drop(id);else if(path==='editor'){b.click('edit-task',id);b.submit({title:'Repeat',repeat:'custom',repeatEvery:'14',due:'2026-11-05',status:'done'});}else b.change(id,'done',path==='checkbox');};
    b.fail(true);complete();eq(JSON.stringify(b.state()),before);eq(b.saves(),0);
    b.fail(false);complete();eq(b.saves(),1);eq(b.state().tasks.length,2);eq(b.state().tasks[1].due,'2026-11-19');eq(b.state().tasks[1].repeatEvery,14);
  }
});
test('custom calendar overflow and task limits preserve completion atomically',()=>{
  let s=C.addTask(C.empty(),{title:'Edge',repeat:'custom',repeatEvery:2,due:'9999-12-30'},fixed),before=JSON.stringify(s);
  throws(()=>C.updateTask(s,s.tasks[0].id,{status:'done'},fixed));eq(JSON.stringify(s),before);
  s={...s,tasks:Array.from({length:3000},(_,i)=>({...s.tasks[0],id:'custom-'+i,due:'2026-11-05'}))};before=JSON.stringify(s);
  throws(()=>C.updateTask(s,'custom-0',{status:'done'},fixed));eq(JSON.stringify(s),before);
});
log('DAYLIGHT_CUSTOM_REPEAT_TESTS_PASSED='+passed);

// Monthly schedules clamp shorter months while retaining their original day.
test('monthly dates clamp month ends and cross leap year year and DST boundaries',()=>{
  for(const [day,want] of [['2026-01-31','2026-02-28'],['2028-01-31','2028-02-29'],['2028-02-29','2028-03-29'],['2026-03-31','2026-04-30'],['2026-10-31','2026-11-30'],['2026-12-31','2027-01-31'],['2026-01-15','2026-02-15']])eq(C.nextTaskDay(day,'monthly',fixed),want);
  eq(C.nextTaskDay('2026-02-28','monthly',fixed,undefined,31),'2026-03-31');
  eq(C.nextTaskDay('','monthly',new Date(2028,0,31,0,5)),'2028-02-29');
  throws(()=>C.nextTaskDay('9999-12-01','monthly',fixed));
});
test('monthly completion and backup keep the original day after a shorter month',()=>{
  let s=C.addTask(C.empty(),{title:'<Monthly>',description:'Receipt',project:'Home',priority:'high',repeat:'monthly',due:'2026-01-31'},fixed);
  const before=JSON.stringify(s),id=s.tasks[0].id;
  s=C.updateTask(s,id,{status:'done'},fixed);eq(JSON.parse(before).tasks[0].status,'todo');eq(s.tasks[1].due,'2026-02-28');eq(s.tasks[1].repeatMonthDay,31);
  eq(s.tasks[1].description,'Receipt');eq(s.tasks[1].priority,'high');eq(s.tasks[1].project,'Home');
  s=C.normalize(JSON.parse(JSON.stringify(s)));s=C.updateTask(s,id,{status:'todo'},fixed);s=C.updateTask(s,id,{status:'done'},fixed);eq(s.tasks.length,2);
  s=C.updateTask(s,s.tasks[1].id,{title:'Edited',status:'done',due:'2026-02-28'},fixed);eq(s.tasks[2].due,'2026-03-31');eq(s.tasks[2].repeatMonthDay,31);eq(C.normalize(JSON.parse(JSON.stringify(s))),C.normalize(s));
});
test('monthly editing resets the day only when changing due date or switching schedule',()=>{
  let s=C.addTask(C.empty(),{title:'Monthly',repeat:'monthly',due:'2026-02-28',repeatMonthDay:31},fixed),id=s.tasks[0].id;
  s=C.updateTask(s,id,{title:'Renamed'},fixed);eq(s.tasks[0].repeatMonthDay,31);
  s=C.updateTask(s,id,{due:'2026-02-20',status:'done'},fixed);eq(s.tasks[1].due,'2026-03-20');eq(s.tasks[1].repeatMonthDay,20);
  s=C.updateTask(s,s.tasks[1].id,{repeat:'weekly'},fixed);assert(!('repeatMonthDay' in s.tasks[1]));
  s=C.updateTask(s,s.tasks[1].id,{repeat:'monthly',due:'2026-03-15'},fixed);eq(s.tasks[1].repeatMonthDay,15);
  s=C.updateTask(s,s.tasks[1].id,{repeat:'',status:'done'},fixed);eq(s.tasks.length,2);
  const u=C.addTask(C.empty(),{title:'Undated',repeat:'monthly'},new Date(2026,0,31));eq(u.tasks[0].repeatMonthDay,31);
  eq(C.updateTask(u,u.tasks[0].id,{status:'done'},new Date(2026,3,4)).tasks[1].due,'2026-05-31');
});
test('malformed monthly backup metadata is discarded and invalid writes are rejected',()=>{
  const s=C.addTask(C.empty(),{title:'Monthly',repeat:'monthly',due:'2026-01-31'},fixed),before=JSON.stringify(s);
  for(const value of [undefined,null,'31',0,32,1.5,{},Infinity]){
    const clean=C.normalize({...s,tasks:[{...s.tasks[0],repeatMonthDay:value}]}).tasks[0];assert(!clean.repeat);assert(!('repeatMonthDay' in clean));eq(clean.title,'Monthly');
    if(value!==undefined)throws(()=>C.addTask(C.empty(),{title:'Invalid',repeat:'monthly',repeatMonthDay:value},fixed));
    throws(()=>C.updateTask(s,s.tasks[0].id,{repeatMonthDay:value},fixed));
  }
  eq(JSON.stringify(s),before);
});
test('monthly editor labels and every completion path preserve the schedule with failed save retry',()=>{
  for(const path of ['checkbox','status','drop','editor']){
    const b=repeatBrowser(C.addTask(C.empty(),{title:'<Monthly>',repeat:'monthly',due:'2026-01-31'},fixed)),id=b.state().tasks[0].id,before=JSON.stringify(b.state());
    assert(b.node('#main').innerHTML.includes('Repeats monthly · day 31 (last day if shorter)'));assert(!b.node('#main').innerHTML.includes('<Monthly>'));
    b.click('edit-task',id);const html=b.node('#editor-fields').innerHTML;assert(html.includes('value="monthly" selected'));assert(html.includes('January 31 → February 28 → March 31'));
    const complete=()=>{if(path==='drop')b.drop(id);else if(path==='editor')b.submit({title:'Monthly',repeat:'monthly',due:'2026-01-31',status:'done'});else b.change(id,'done',path==='checkbox');};
    b.fail(true);complete();eq(JSON.stringify(b.state()),before);eq(b.saves(),0);
    b.fail(false);complete();eq(b.saves(),1);eq(b.state().tasks.length,2);eq(b.state().tasks[1].due,'2026-02-28');eq(b.state().tasks[1].repeatMonthDay,31);
    b.click('task-view',null,'list');assert(b.node('#main').innerHTML.includes('Repeats monthly · day 31'));
  }
});
test('monthly task limits and calendar overflow leave completion unchanged',()=>{
  let s=C.addTask(C.empty(),{title:'Edge',repeat:'monthly',due:'9999-12-01'},fixed),before=JSON.stringify(s);
  throws(()=>C.updateTask(s,s.tasks[0].id,{status:'done'},fixed));eq(JSON.stringify(s),before);
  s={...s,tasks:Array.from({length:3000},(_,i)=>({...s.tasks[0],id:'monthly-'+i,due:'2026-01-31'}))};before=JSON.stringify(s);
  throws(()=>C.updateTask(s,'monthly-0',{status:'done'},fixed));eq(JSON.stringify(s),before);
});
log('DAYLIGHT_MONTHLY_REPEAT_TESTS_PASSED='+passed);

// Appearance has its own device-local key; workspace version 1 remains untouched.
function themeFile(path){return typeof require==='function'?require('fs').readFileSync(path,'utf8'):readFile(path);}
function themeBrowser(saved,blocked){
  const handlers={},attrs={},writes=[],nodes={},events={};let fail=!!blocked;
  const node=s=>nodes[s]||(nodes[s]={value:'',innerHTML:'',textContent:'',showModal(){},close(){},classList:{add(){},remove(){},toggle(){}}});
  const doc={documentElement:{setAttribute(k,v){attrs[k]=v;}},querySelector:node,querySelectorAll(){return [];},addEventListener(k,fn){events[k]=fn;}};
  const workspace=JSON.stringify(C.demo(fixed));
  const storage={getItem(k){if(fail)throw Error('Unavailable');return k==='daylight.theme.v1'?saved:workspace;},setItem(k,v){if(fail)throw Error('Full');writes.push([k,v]);saved=v;}};
  const win={Daylight:C,addEventListener(k,fn){handlers[k]=fn;}};
  new Function('window','document','localStorage',themeFile('web/theme.js'))(win,doc,storage);
  return {win,attrs,writes,node,fail(v){fail=v;},storage(event){handlers.storage(event);},
    app(){new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout',themeFile('web/app.js'))(win,doc,storage,{hash:'#tasks'},()=>{},()=>{},()=>{});},
    settings(){events.click({target:{closest(s){return s==='[data-action]'?{dataset:{action:'settings'}}:null;}}});},
    change(value){const target=node('#theme-setting');target.id='theme-setting';target.dataset={};target.value=value;events.change({target});}};
}
test('appearance defaults safely and loads only valid saved preferences without writes',()=>{
  for(const [saved,want] of [[null,'system'],['bad','system'],['"dark"','system'],['light','light'],['dark','dark'],['system','system']]){
    const b=themeBrowser(saved);eq(b.win.DaylightTheme.get(),want);eq(b.attrs['data-theme'],want);eq(b.writes,[]);
  }
  const b=themeBrowser('dark',true);eq(b.attrs['data-theme'],'system');eq(b.writes,[]);
});
test('appearance persists separately and failed or invalid saves retain the previous choice',()=>{
  const b=themeBrowser('light');assert(b.win.DaylightTheme.set('dark'));eq(b.attrs['data-theme'],'dark');eq(b.writes,[['daylight.theme.v1','dark']]);
  b.fail(true);assert(!b.win.DaylightTheme.set('light'));eq(b.win.DaylightTheme.get(),'dark');eq(b.attrs['data-theme'],'dark');
  b.fail(false);assert(!b.win.DaylightTheme.set('<script>'));eq(b.writes.length,1);
  assert(b.win.DaylightTheme.set('system'));eq(b.attrs['data-theme'],'system');eq(themeBrowser(b.writes[1][1]).win.DaylightTheme.get(),'system');
});
test('appearance synchronizes tabs and resets to system when the preference is cleared',()=>{
  const b=themeBrowser('dark');b.storage({key:'daylight.workspace.v1',newValue:'light'});eq(b.attrs['data-theme'],'dark');
  for(const value of ['light','dark','system',null,'invalid']){b.storage({key:'daylight.theme.v1',newValue:value});eq(b.attrs['data-theme'],value==='light'||value==='dark'?value:'system');}
  b.storage({key:null,newValue:null});eq(b.attrs['data-theme'],'system');eq(b.writes,[]);
});
test('settings expose a labeled theme selector and apply changes without saving workspace data',()=>{
  const b=themeBrowser('dark');b.app();const before=b.node('#main').innerHTML;b.settings();
  const html=b.node('#editor-fields').innerHTML;assert(html.includes('for="theme-setting"'));assert(html.includes('aria-describedby="theme-help"'));assert(html.includes('value="dark" selected'));assert(html.includes('System (device setting)'));assert(html.includes('separately from workspace backups'));
  b.change('light');eq(b.attrs['data-theme'],'light');eq(b.node('#main').innerHTML,before);eq(b.writes,[['daylight.theme.v1','light']]);
  b.fail(true);b.change('dark');eq(b.node('#theme-setting').value,'light');eq(b.attrs['data-theme'],'light');assert(b.node('#toast').textContent.includes('Could not save appearance'));
  b.fail(false);b.change('system');b.settings();assert(b.node('#editor-fields').innerHTML.includes('value="system" selected'));eq(b.writes.length,2);
});
test('theme loads before styles and supports system changes native controls and keyboard focus',()=>{
  const html=themeFile('web/index.html'),css=themeFile('web/styles.css');
  assert(html.indexOf('src="theme.js"')<html.indexOf('href="styles.css"'));assert(!html.includes('src="/'));
  assert(css.includes('@media(prefers-color-scheme:dark)'));assert(css.includes(':root[data-theme="dark"]{color-scheme:dark'));
  assert(css.includes(':root:not([data-theme="light"]):not([data-theme="dark"])'));assert(css.includes(':root{color-scheme:light}'));
  for(const selector of ['.field input','.note-editor textarea','.focus-week-table','.task-check:checked','.habit-day button.checked','button:focus-visible'])assert(css.includes(':root[data-theme="dark"] '+selector));
});
log('DAYLIGHT_THEME_TESTS_PASSED='+passed);

// Onboarding is read-only until an explicit confirmed workspace replacement.
function tourBrowser(raw){
  const nodes={},events={},windowEvents={},writes=[],questions=[],opener={focus(){opener.focused=true;}};
  let fail=false,answer=false,saved=raw;
  const node=s=>nodes[s]||(nodes[s]={value:'',innerHTML:'',textContent:'',open:false,dataset:{},
    focus(){this.focused=true;},showModal(){this.open=true;},close(){const open=this.open;this.open=false;if(open&&this.onclose)this.onclose();},
    addEventListener(k,fn){if(k==='close')this.onclose=fn;},classList:{add(){},remove(){},toggle(){}}});
  const doc={activeElement:opener,querySelector(s){if(['#note-body','#note-title','#note-folder','#note-save','#note-folder-filter','#note-folders'].includes(s))return null;return node(s);},querySelectorAll(){return [];},addEventListener(k,fn){events[k]=fn;}};
  const storage={getItem(){return saved;},setItem(k,v){if(fail)throw Error('Full');writes.push([k,v]);saved=v;}};
  new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout','confirm',themeFile('web/app.js'))(
    {Daylight:C,addEventListener(k,fn){windowEvents[k]=fn;}},doc,storage,{hash:'#overview'},()=>{},()=>{},()=>{},q=>{questions.push(q);return answer;});
  return {node,writes,questions,opener,raw:()=>saved,answer(v){answer=v;},fail(v){fail=v;},
    click(action){events.click({target:{closest(s){return s==='[data-action]'?{dataset:{action}}:null;}}});},
    external(value){saved=value;windowEvents.storage({key:'daylight.workspace.v1',newValue:value});}};
}
test('first visit starts empty and offers tour without automatic writes or sample data',()=>{
  const b=tourBrowser(null);eq(b.writes,[]);assert(b.node('#main').innerHTML.includes('Take a quick tour'));
  assert(b.node('#main').innerHTML.includes('A fresh start'));assert(!b.node('#main').innerHTML.includes('Outline the next big idea'));
  b.click('tour');assert(b.node('#tour').open);assert(b.node('#tour-content').innerHTML.includes('New workspaces start empty'));
  eq(b.writes,[]);eq(b.raw(),null);
});
test('tour steps are bounded replayable and preserve all workspace records and timer',()=>{
  const s=C.startTimer(C.demo(fixed),25,fixed.getTime()),raw=JSON.stringify(s),b=tourBrowser(raw);
  b.click('tour');b.click('tour-back');assert(b.node('#tour-content').innerHTML.includes('Step 1 of 5'));
  const titles=['Turn intentions into steps','Build a rhythm, catch a thought','Give one thing your attention','Make this space yours'];
  titles.forEach(title=>{b.click('tour-next');assert(b.node('#tour-content').innerHTML.includes(title));assert(b.node('#tour-step-title').focused);});
  b.click('tour-next');assert(b.node('#tour-content').innerHTML.includes('Step 5 of 5'));assert(b.node('#tour-content').innerHTML.includes('Export workspace backup'));
  b.click('close-tour');assert(!b.node('#tour').open);assert(b.opener.focused);eq(b.raw(),raw);eq(b.writes,[]);
  b.click('settings');assert(b.node('#editor-fields').innerHTML.includes('Take the workspace tour'));
  b.click('tour');assert(!b.node('#editor').open);assert(b.node('#tour-content').innerHTML.includes('Step 1 of 5'));
  b.click('close-tour');assert(b.node('[data-action="settings"]').focused);eq(b.writes,[]);
});
test('sample and fresh controls require confirmation and preserve data on failed saves',()=>{
  for(const action of ['demo','fresh']){
    const raw=JSON.stringify(C.startTimer(C.demo(fixed),25,fixed.getTime())),b=tourBrowser(raw);
    b.click('tour');for(let i=0;i<4;i++)b.click('tour-next');
    b.click(action);eq(b.raw(),raw);eq(b.writes,[]);assert(b.node('#tour').open);assert(b.questions[0].includes('Export a backup first'));
    b.answer(true);b.fail(true);b.click(action);eq(b.raw(),raw);eq(b.writes,[]);assert(b.node('#tour').open);assert(b.node('#toast').textContent.includes('Could not save'));
    b.fail(false);b.click(action);eq(b.writes.length,1);eq(b.writes[0][0],'daylight.workspace.v1');assert(!b.node('#tour').open);
    const s=JSON.parse(b.raw());eq(C.normalize(s),s);eq(s.timer,null);eq(s.sample,action==='demo');eq(s.tasks.length,action==='demo'?4:0);
  }
});
test('failed recovery replacement retains corruption protection and raw saved data',()=>{
  const b=tourBrowser('{unreadable');assert(b.node('#main').innerHTML.includes('has not been overwritten'));
  b.answer(true);b.fail(true);b.click('demo');eq(b.raw(),'{unreadable');eq(b.writes,[]);
  b.click('tour');b.click('close-tour');eq(b.raw(),'{unreadable');
  b.fail(false);b.click('fresh');eq(JSON.parse(b.raw()),C.empty());eq(b.writes.length,1);
});
test('tour survives cross-tab updates without restoring stale workspace contents',()=>{
  const b=tourBrowser(JSON.stringify(C.demo(fixed)));b.click('tour');
  const next=C.addTask(C.empty(),{title:'Other tab task'},fixed),raw=JSON.stringify(next);b.external(raw);
  b.click('tour-next');b.click('close-tour');eq(b.raw(),raw);eq(b.writes,[]);assert(b.node('#main').innerHTML.includes('Other tab task'));
});
test('tour uses named native modal explicit replacement controls and responsive theme colors',()=>{
  const html=themeFile('web/index.html'),css=themeFile('web/styles.css');
  assert(html.includes('<dialog id="tour" aria-labelledby="tour-title">'));assert(html.includes('aria-label="Close workspace tour"'));
  assert(html.includes('Escape closes the tour'));assert(html.includes('Replay it anytime'));
  assert(css.includes('#tour{max-height:calc(100dvh - 32px);overflow-y:auto}'));assert(css.includes('#tour-step-title:focus{outline:2px solid var(--purple)'));
});
log('DAYLIGHT_TOUR_TESTS_PASSED='+passed);

// CSV exports are read-only spreadsheet reports; JSON remains the restore format.
function parseReportCSV(source){
  const rows=[];let row=[],cell='',quoted=false;
  for(let i=0;i<source.length;i++){
    const ch=source[i];
    if(ch==='"'){if(quoted&&source[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}
    else if(!quoted&&ch===','){row.push(cell);cell='';}
    else if(!quoted&&ch==='\r'&&source[i+1]==='\n'){row.push(cell);rows.push(row);row=[];cell='';i++;}
    else cell+=ch;
  }
  assert(!quoted);return rows;
}
test('task CSV preserves complete records multiline text unicode and recurrence without mutation',()=>{
  let s=C.addTask(C.empty(),{title:'Plan, "café" ✦',description:'First line\r\nSecond, "line"\n第三',project:'Work',due:'2026-11-11',repeat:'monthly'},fixed);
  s=C.updateTask(s,s.tasks[0].id,{status:'done'},fixed);
  s=C.addTask(s,{title:'Interval',repeat:'custom',repeatEvery:365},fixed);
  const before=JSON.stringify(s),rows=parseReportCSV(C.tasksCSV(s));
  eq(rows.length,4);eq(rows[0].length,13);rows.forEach(r=>eq(r.length,13));
  eq(rows[1],[s.tasks[0].id,'Plan, "café" ✦','First line\r\nSecond, "line"\n第三','Work','medium','done','2026-11-11','monthly','','11','yes',fixed.toISOString(),fixed.toISOString()]);
  eq(rows[2][5],'todo');eq(rows[2][6],'2026-12-11');eq(rows[3][8],'365');eq(rows[3][9],'');
  eq(JSON.stringify(s),before);eq(C.tasksCSV(C.normalize(JSON.parse(before))),C.tasksCSV(s));
});
test('CSV protects formula-like user text including whitespace prefixes and quotes',()=>{
  for(const value of ['=1+1','+SUM(A1:A2)','-2+3','@SUM(1)','  =1','\t=1','\r=1','\n=1','\uFEFF=1','="quoted",value']){
    const s=C.addTask(C.empty(),{title:'Safe'},fixed);s.tasks[0].title=value;s.tasks[0].description=value;s.tasks[0].project=value;s.tasks[0].id=value;
    const row=parseReportCSV(C.tasksCSV(s))[1];for(const i of [0,1,2,3])eq(row[i],"'"+value);
  }
  const s=C.addTask(C.empty(),{title:'Ordinary - text',description:"O'Brien"},fixed);
  eq(parseReportCSV(C.tasksCSV(s))[1][1],'Ordinary - text');eq(parseReportCSV(C.tasksCSV(s))[1][2],"O'Brien");
});
test('focus CSV exports every recorded session with exact dates and decimal minutes excluding active timer',()=>{
  const s=C.startTimer({...C.empty(),sessions:[{id:'one',day:'2024-02-29',minutes:0.25},{id:'two',day:'2026-11-11',minutes:180},{id:'three',day:'2026-11-11',minutes:1.125}]},5,fixed.getTime(),'Break'),before=JSON.stringify(s);
  eq(parseReportCSV(C.focusCSV(s)),[['Session ID','Date','Minutes'],['one','2024-02-29','0.25'],['two','2026-11-11','180'],['three','2026-11-11','1.125']]);
  eq(JSON.stringify(s),before);eq(parseReportCSV(C.tasksCSV(C.empty())).length,1);eq(parseReportCSV(C.focusCSV(C.empty())),[['Session ID','Date','Minutes']]);
});
function csvBrowser(raw){
  const nodes={},events={},blobs=[],downloads=[],revoked=[],pending=[],writes=[];
  const node=s=>nodes[s]||(nodes[s]={innerHTML:'',value:'',dataset:{},textContent:'',focus(){},showModal(){},close(){},classList:{add(){},remove(){},toggle(){}}});
  const doc={querySelector(s){if(s==='#note-body')return null;return node(s);},querySelectorAll(){return [];},addEventListener(k,fn){events[k]=fn;},createElement(tag){eq(tag,'a');return {click(){downloads.push({href:this.href,name:this.download});}};}};
  new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout','Blob','URL',themeFile('web/app.js'))(
    {Daylight:C,addEventListener(){}},doc,{getItem(){return raw;},setItem(k,v){writes.push([k,v]);}}, {hash:'#tasks'},()=>{},fn=>{pending.push(fn);},()=>{},
    function(parts,options){blobs.push({parts,options});},{createObjectURL(){return 'blob:local-report';},revokeObjectURL(url){revoked.push(url);}});
  return {node,blobs,downloads,revoked,writes,finish(){pending.forEach(fn=>fn());},click(action){events.click({target:{closest(s){return s==='[data-action]'?{dataset:{action}}:null;}}});},filter(){events.change({target:{id:'project-filter',value:'Missing',dataset:{}}});}};
}
test('CSV download controls explain scope use local blobs and preserve workspace despite filters',()=>{
  const s=C.demo(fixed);s.sessions=[{id:'old',day:'2020-01-01',minutes:1.5}];const raw=JSON.stringify(s),b=csvBrowser(raw);
  b.filter();assert(b.node('#main').innerHTML.includes('0 of 4 tasks'));b.click('settings');
  const html=b.node('#editor-fields').innerHTML;assert(html.includes('Export all tasks (CSV)'));assert(html.includes('Export all focus history (CSV)'));assert(html.includes('aria-describedby="csv-help"'));assert(html.includes('use a JSON workspace backup'));
  b.click('export-tasks-csv');b.click('export-focus-csv');eq(b.blobs.length,2);
  eq(b.blobs[0].parts,['\uFEFF',C.tasksCSV(s)]);eq(b.blobs[1].parts,['\uFEFF',C.focusCSV(s)]);eq(b.blobs[0].options.type,'text/csv;charset=utf-8');
  eq(b.downloads.map(d=>d.name),['daylight-tasks-'+C.dayKey()+'.csv','daylight-focus-'+C.dayKey()+'.csv']);eq(b.downloads[0].href,'blob:local-report');
  b.finish();eq(b.revoked,['blob:local-report','blob:local-report']);eq(b.writes,[]);
});
test('corrupt storage blocks misleading empty CSV and keeps raw recovery backup available',()=>{
  const b=csvBrowser('{broken');b.click('export-tasks-csv');b.click('export-focus-csv');eq(b.blobs,[]);eq(b.writes,[]);assert(b.node('#toast').textContent.includes('Export workspace backup'));
});
log('DAYLIGHT_CSV_TESTS_PASSED='+passed);

// Model detached controls and native dialog return focus at the browser boundary.
function focusContinuityBrowser(initial,view){
  const events={},windowEvents={},nodes={};let controls=[],stored=JSON.stringify(initial),fail=false,tick;
  const doc={activeElement:null,querySelector(s){if(s==='#note-body')return null;return nodes[s]||(nodes[s]=make({id:s.slice(1)}));},
    querySelectorAll(s){return s.startsWith('#main button')?controls:[];},addEventListener(k,fn){events[k]=fn;}};
  function make(attrs){return {attrs,dataset:Object.fromEntries(Object.keys(attrs).filter(k=>k.startsWith('data-')).map(k=>[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase()),attrs[k]])),isConnected:true,open:false,value:'',textContent:'',innerHTML:'',
    classList:{add(){},remove(){},toggle(){}},hasAttribute(k){return k in attrs;},getAttribute(k){return k in attrs?attrs[k]:null;},focus(){doc.activeElement=this;},
    setSelectionRange(a,b){this.selectionStart=a;this.selectionEnd=b;},addEventListener(k,fn){this['on'+k]=fn;},
    showModal(){this.open=true;doc.querySelector('#editor-fields').focus();},close(){if(!this.open)return;this.open=false;if(this.onclose)this.onclose();}};}
  const main=doc.querySelector('#main');main.contains=el=>controls.includes(el);
  Object.defineProperty(main,'innerHTML',{get(){return this.html||'';},set(html){this.html=html;controls.forEach(el=>{el.isConnected=false;});controls=[];
    const tags=html.match(/<(?:button|a|input|select|textarea)\b[^>]*>/g)||[];
    tags.forEach(tag=>{const attrs={};tag.replace(/([\w-]+)="([^"]*)"/g,(_,k,v)=>{attrs[k]=v.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&');return '';});const el=make(attrs);el.disabled=/\sdisabled(?:\s|>)/.test(tag);controls.push(el);});
    if(doc.activeElement&&!doc.activeElement.isConnected)doc.activeElement=null;
  }});
  const loc={hash:'#'+(view||'tasks')};
  new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout','FormData','confirm',themeFile('web/app.js'))(
    {Daylight:C,addEventListener(k,fn){windowEvents[k]=fn;}},doc,{getItem(){return stored;},setItem(k,v){if(fail)throw Error('Full');stored=v;}},loc,fn=>{tick=fn;},()=>{},()=>{},function(form){this[Symbol.iterator]=()=>Object.entries(form.data||{})[Symbol.iterator]();this.get=k=>(form.data||{})[k];},()=>true);
  return {doc,main,controls:()=>controls,raw:()=>stored,fail(v){fail=v;},tick(){tick();},
    find(action,id){return controls.find(el=>el.dataset.action===action&&(id===undefined||el.dataset.id===id));},
    click(el){el.focus();events.click({target:{closest(s){return s==='[data-action]'?el:null;}}});},
    submit(data){events.submit({target:{id:'editor-form',data},preventDefault(){}});},
    close(){doc.querySelector('#editor').close();},external(s){stored=JSON.stringify(s);windowEvents.storage({key:'daylight.workspace.v1',newValue:stored});}};
}
test('timer start pause resume reset and duration changes retain the replacement control',()=>{
  const b=focusContinuityBrowser(C.empty(),'focus');
  for(const action of ['timer-start','timer-start','timer-start','timer-reset','timer-mode']){
    const old=b.find(action);b.click(old);assert(b.doc.activeElement!==old);eq(b.doc.activeElement.dataset.action,action);assert(b.doc.activeElement.isConnected);
    if(action==='timer-mode')eq(b.doc.activeElement.dataset.minutes,old.dataset.minutes);
  }
  b.fail(true);const old=b.find('timer-start'),raw=b.raw();b.click(old);eq(b.doc.activeElement,old);eq(b.raw(),raw);
});
test('editor save restores task opener by identity and deletion falls back to workspace',()=>{
  const s=C.addTask(C.empty(),{title:'Keyboard task'},fixed),id=s.tasks[0].id,b=focusContinuityBrowser(s);
  const opener=b.find('edit-task',id);b.click(opener);b.submit({title:'Renamed',status:'todo'});
  assert(!b.doc.querySelector('#editor').open);assert(b.doc.activeElement!==opener);eq(b.doc.activeElement.dataset.id,id);eq(b.doc.activeElement.dataset.action,'edit-task');
  b.click(b.find('edit-task',id));
  // The delete button is inside the modal, outside the replaced workspace.
  const remove={dataset:{action:'delete-task',id},focus(){b.doc.activeElement=this;}};b.click(remove);eq(b.doc.activeElement,b.main);eq(JSON.parse(b.raw()).tasks.length,0);
});
test('editor cancellation preserves opener and failed saves keep modal focus and stored data',()=>{
  const s=C.addTask(C.empty(),{title:'Keep'},fixed),b=focusContinuityBrowser(s),opener=b.find('edit-task');
  b.click(opener);b.close();eq(b.doc.activeElement,opener);
  b.click(opener);const modalFocus=b.doc.activeElement,raw=b.raw();b.fail(true);b.submit({title:'Changed'});
  assert(b.doc.querySelector('#editor').open);eq(b.doc.activeElement,modalFocus);eq(b.raw(),raw);b.close();eq(b.doc.activeElement,opener);
});
test('background updates preserve selection without stealing focus outside the workspace or modal',()=>{
  const b=focusContinuityBrowser(C.empty()),input=b.controls().find(el=>el.attrs.id==='task-search');input.focus();input.setSelectionRange(2,4);
  b.external(C.empty());eq(b.doc.activeElement.attrs.id,'task-search');eq(b.doc.activeElement.selectionStart,2);eq(b.doc.activeElement.selectionEnd,4);
  const outside=b.doc.querySelector('#global-search');outside.focus();b.external(C.empty());eq(b.doc.activeElement,outside);
  b.click(b.find('task'));const modal=b.doc.activeElement;b.external(C.empty());eq(b.doc.activeElement,modal);b.close();eq(b.doc.activeElement.dataset.action,'task');
});
test('imported punctuation in record IDs restores focus through literal attribute matching',()=>{
  const s=C.addTask(C.empty(),{title:'Literal ID'},fixed);s.tasks[0].id='quote" bracket] # \' id';
  const b=focusContinuityBrowser(s);b.click(b.find('edit-task',s.tasks[0].id));b.submit({title:'Still here'});eq(b.doc.activeElement.dataset.id,s.tasks[0].id);
});
log('DAYLIGHT_FOCUS_CONTINUITY_TESTS_PASSED='+passed);
test('habit editor and new task saves return to their matching workspace buttons',()=>{
  for(const kind of ['task','habit']){
    const b=focusContinuityBrowser(C.empty(),kind==='habit'?'habits':'tasks');b.click(b.find(kind));b.submit({title:'A small step',weeklyTarget:'3'});
    eq(b.doc.activeElement.dataset.action,kind);assert(b.doc.activeElement.isConnected);eq(JSON.parse(b.raw())[kind==='habit'?'habits':'tasks'].length,1);
  }
  assert(themeFile('web/styles.css').includes('#main:focus-visible{outline:2px solid var(--purple)'));
});
test('automatic timer completion keeps current timer focus and leaves header focus alone',()=>{
  for(const outside of [false,true]){
    const s=C.startTimer(C.empty(),1,Date.now()-120000),b=focusContinuityBrowser(s,'focus');
    const target=outside?b.doc.querySelector('#global-search'):b.find('timer-start');target.focus();b.tick();
    eq(JSON.parse(b.raw()).sessions.length,1);
    if(outside)eq(b.doc.activeElement,target);else {eq(b.doc.activeElement.dataset.action,'timer-start');assert(b.doc.activeElement!==target);}
  }
});
log('DAYLIGHT_ACCESSIBILITY_TESTS_PASSED='+passed);

// Timer semantics expose duration and state without announcing every second.
test('timer duration choices have explicit names and mutually exclusive pressed states',()=>{
  const b=focusContinuityBrowser(C.empty(),'focus');
  const modes=()=>b.controls().filter(el=>el.dataset.action==='timer-mode');
  eq(modes().map(el=>el.attrs['aria-label']),['Focus, 25 minutes','Deep work, 50 minutes','Break, 5 minutes']);
  eq(modes().map(el=>el.attrs['aria-pressed']),['true','false','false']);
  b.click(modes()[1]);
  eq(modes().map(el=>el.attrs['aria-pressed']),['false','true','false']);
  assert(b.main.innerHTML.includes('role="group" aria-label="Session duration"'));
  assert(b.main.innerHTML.includes('role="timer" aria-live="off" aria-label="Time remaining"'));
  eq(b.doc.querySelector('#timer-status').textContent,'Deep work · 50 minutes · Ready');
});
test('timer announces start pause resume and reset without storage or per-tick announcements',()=>{
  const b=focusContinuityBrowser(C.empty(),'focus'),status=b.doc.querySelector('#timer-status');
  let message=status.textContent,announcements=[];
  Object.defineProperty(status,'textContent',{get(){return message;},set(value){message=value;announcements.push(value);}});
  const before=b.raw();b.tick();eq(b.raw(),before);eq(announcements,[]);
  b.click(b.find('timer-start'));eq(message,'Focus · 25 minutes · Running');
  b.tick();eq(announcements.length,1);
  b.click(b.find('timer-start'));eq(message,'Focus · 25 minutes · Paused');
  b.click(b.find('timer-start'));eq(message,'Focus · 25 minutes · Running');
  b.click(b.find('timer-reset'));eq(message,'Focus · 25 minutes · Ready');
  eq(announcements.length,4);
});
test('restored timers expose saved duration mode and paused state and failed actions stay truthful',()=>{
  let s=C.startTimer(C.empty(),5,Date.now(),'Break');s=C.pauseTimer(s);
  const b=focusContinuityBrowser(s,'focus');
  eq(b.doc.querySelector('#timer-status').textContent,'Break · 5 minutes · Paused');
  assert(b.main.innerHTML.includes('Break · 5 minutes · Paused'));
  eq(b.controls().filter(el=>el.attrs['aria-pressed']==='true').map(el=>el.dataset.label),['Break']);
  b.fail(true);const before=b.raw();b.click(b.find('timer-start'));
  eq(b.raw(),before);eq(b.doc.querySelector('#timer-status').textContent,'Break · 5 minutes · Paused');
});
test('timer status is a persistent atomic polite region and completion returns it to ready',()=>{
  const html=themeFile('web/index.html');
  assert(html.includes('id="timer-status" class="visually-hidden" role="status" aria-live="polite" aria-atomic="true"'));
  assert(html.indexOf('id="timer-status"')>html.indexOf('</main>'));
  const b=focusContinuityBrowser(C.startTimer(C.empty(),1,Date.now()-120000),'focus');
  b.tick();eq(JSON.parse(b.raw()).sessions.length,1);
  eq(b.doc.querySelector('#timer-status').textContent,'Focus · 25 minutes · Ready');
  assert(b.doc.querySelector('#toast').textContent.includes('Session complete'));
});
log('DAYLIGHT_TIMER_ACCESSIBILITY_TESTS_PASSED='+passed);
test('failed duration changes preserve the selected mode after later renders and cross-tab updates announce state',()=>{
  const b=focusContinuityBrowser(C.empty(),'focus');b.fail(true);
  const deep=b.controls().find(el=>el.dataset.label==='Deep work');b.click(deep);
  eq(b.doc.querySelector('#timer-status').textContent,'Focus · 25 minutes · Ready');
  b.external(C.empty());eq(b.doc.querySelector('#timer-status').textContent,'Focus · 25 minutes · Ready');
  eq(b.controls().filter(el=>el.attrs['aria-pressed']==='true').map(el=>el.dataset.label),['Focus']);
  b.external(C.startTimer(C.empty(),50,Date.now(),'Deep work'));
  eq(b.doc.querySelector('#timer-status').textContent,'Deep work · 50 minutes · Running');
});
log('DAYLIGHT_TIMER_STATUS_TESTS_PASSED='+passed);

// Failed note autosaves must not let navigation replace the only copy of a draft.
function draftNavigationBrowser(){
  const events={},windowEvents={},nodes={};let hash='#notes';
  const loc={get hash(){return hash;},set hash(value){hash=value.startsWith('#')?value:'#'+value;}};
  let stored=noteFixture(),html='',fail=false,writes=0,confirmations=0;
  const decode=s=>s.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
  const node=s=>nodes[s]||(nodes[s]={value:'',textContent:'',innerHTML:'',open:false,classList:{add(){},remove(){},toggle(){}},focus(){},showModal(){this.open=true;},close(){this.open=false;}});
  Object.defineProperty(node('#main'),'innerHTML',{get(){return html;},set(value){html=value;for(const id of ['note-title','note-body','note-folder']){
    const input=new RegExp('<input[^>]*id="'+id+'"[^>]*value="([^"]*)"').exec(html),area=new RegExp('<textarea[^>]*id="'+id+'"[^>]*>([\\s\\S]*?)</textarea>').exec(html);
    node('#'+id).value=decode(input?input[1]:area?area[1]:'');
  }}});
  const doc={querySelector(s){if(s==='dialog[open]')return null;if(['#note-title','#note-body','#note-folder'].includes(s)&&!html.includes('id="'+s.slice(1)+'"'))return null;return node(s);},querySelectorAll(){return [];},addEventListener(k,fn){events[k]=fn;}};
  new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout','confirm',themeFile('web/app.js'))(
    {Daylight:C,addEventListener(k,fn){windowEvents[k]=fn;}},doc,{getItem(){return JSON.stringify(stored);},setItem(k,v){writes++;if(fail)throw Error('Full');stored=JSON.parse(v);}},loc,()=>{},()=>{},()=>{},()=>{confirmations++;return true;});
  return {node,loc,state:()=>stored,writes:()=>writes,confirmations:()=>confirmations,fail(v){fail=v;},
    draft(){node('#note-title').value='Unsaved title';node('#note-body').value='Unsaved text ✦';node('#note-folder').value='Draft folder';},
    key(code){events.keydown({code,altKey:true,shiftKey:true,target:{closest(){return null;}},preventDefault(){}});},
    inputSearch(){events.input({target:{id:'global-search',value:'garden'}});},
    click(action){events.click({target:{closest(s){return s==='[data-action]'?{dataset:{action,id:'b'}}:null;}}});},
    link(){let prevented=false;events.click({target:{closest(s){return s==='[data-view]'?{}:null;}},preventDefault(){prevented=true;}});return prevented;},
    hash(view){loc.hash='#'+view;windowEvents.hashchange();},hashEvent(){windowEvents.hashchange();}};
}
test('failed note saves block navigation shortcuts search and sidebar links without replacing drafts',()=>{
  for(const action of ['Digit2','KeyT','KeyH','KeyN','search','link']){
    const b=draftNavigationBrowser(),before=JSON.stringify(b.state());b.draft();b.fail(true);
    if(action==='search')b.inputSearch();else if(action==='link')assert(b.link());else b.key(action);
    eq(b.loc.hash,'#notes');eq(b.node('#note-title').value,'Unsaved title');eq(b.node('#note-body').value,'Unsaved text ✦');eq(b.node('#note-folder').value,'Draft folder');
    eq(JSON.stringify(b.state()),before);assert(!b.node('#editor').open);assert(b.node('#note-save').textContent.includes('Could not save'));
  }
});
test('failed saves restore hash navigation and its follow-up event leaves the draft available for retry',()=>{
  const b=draftNavigationBrowser();b.draft();b.fail(true);b.hash('tasks');eq(b.loc.hash,'#notes');
  b.hashEvent();eq(b.node('#note-body').value,'Unsaved text ✦');eq(b.writes(),1);
  b.fail(false);b.hash('tasks');eq(b.state().notes.find(n=>n.id==='b').body,'Unsaved text ✦');
  eq(b.state().notes.find(n=>n.id==='b').title,'Unsaved title');eq(b.state().notes.find(n=>n.id==='b').folder,'Draft folder');
  assert(b.node('#main').innerHTML.includes('Room for what matters.'));eq(C.normalize(b.state()),b.state());
});
test('failed autosaves block note pin and delete before a second write or confirmation',()=>{
  for(const action of ['pin-note','delete-note']){
    const b=draftNavigationBrowser(),before=JSON.stringify(b.state());b.draft();b.fail(true);b.click(action);
    eq(b.writes(),1);eq(b.confirmations(),0);eq(JSON.stringify(b.state()),before);eq(b.node('#note-body').value,'Unsaved text ✦');
  }
});
test('successful note navigation and pinning persist pending edits before replacing controls',()=>{
  for(const action of ['Digit2','search','pin-note']){
    const b=draftNavigationBrowser();b.draft();
    if(action==='search')b.inputSearch();else if(action==='pin-note')b.click(action);else b.key(action);
    const n=b.state().notes.find(n=>n.id==='b');eq(n.title,'Unsaved title');eq(n.body,'Unsaved text ✦');eq(n.folder,'Draft folder');
    if(action==='pin-note')assert(!n.pinned);else eq(b.loc.hash,action==='search'?'#search':'#tasks');
  }
});
log('DAYLIGHT_DRAFT_NAVIGATION_TESTS_PASSED='+passed);
test('visible Save now retries a failed note draft without replacing the editor or losing fields',()=>{
  const b=noteBrowser();assert(b.html().includes('data-action="save-note">Save now</button>'));
  b.fail(true);b.input('note-title','Retry title');b.input('note-body','Keep every word');b.input('note-folder','Retry folder');b.tick();
  const before=JSON.stringify(b.state());b.click('save-note');eq(JSON.stringify(b.state()),before);eq(b.node('#note-body').value,'Keep every word');
  b.fail(false);b.click('save-note');const n=b.state().notes.find(n=>n.id==='b');eq(n.title,'Retry title');eq(n.body,'Keep every word');eq(n.folder,'Retry folder');
  eq(b.node('#note-save').textContent,'Saved on this device');eq(b.node('#note-body').value,'Keep every word');eq(C.normalize(b.state()),b.state());
  const writes=b.saves();b.click('save-note');eq(b.saves(),writes);
});
log('DAYLIGHT_NOTE_RETRY_TESTS_PASSED='+passed);

// A skip link is an in-page focus action, not a workspace route.
function skipWorkspaceBrowser(view){
  const events={},nodes={},loc={hash:'#'+view};let writes=0,renders=0;
  const node=s=>nodes[s]||(nodes[s]={value:'',textContent:'',innerHTML:'',open:false,
    focus(){doc.activeElement=this;},classList:{add(){},remove(){},toggle(){}}});
  let html='';Object.defineProperty(node('#main'),'innerHTML',{get(){return html;},set(value){html=value;renders++;}});
  const doc={activeElement:null,querySelector(s){if(s==='dialog[open]')return null;if(s==='#note-body'&&!html.includes('id="note-body"'))return null;return node(s);},querySelectorAll(){return [];},addEventListener(k,fn){events[k]=fn;}};
  new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout',themeFile('web/app.js'))(
    {Daylight:C,addEventListener(){}},doc,{getItem(){return JSON.stringify(noteFixture());},setItem(){writes++;}},loc,()=>{},()=>{},()=>{});
  return {doc,node,loc,writes:()=>writes,renders:()=>renders,activate(){let prevented=false;
    const link={dataset:{action:'skip-workspace'}};
    events.click({target:{closest(s){return s==='[data-action]'?link:null;}},preventDefault(){prevented=true;}});
    // Model the anchor's default navigation when the click is not canceled.
    if(!prevented)loc.hash='#main';return prevented;
  }};
}
test('skip link keeps every current workspace route and moves focus without rendering or saving',()=>{
  for(const view of ['overview','tasks','habits','notes','focus','search']){
    const b=skipWorkspaceBrowser(view),html=b.node('#main').innerHTML,renders=b.renders();
    b.node('#global-search').value='Keep this query';b.node('skip-link').focus();
    assert(b.activate());eq(b.doc.activeElement,b.node('#main'));eq(b.loc.hash,'#'+view);
    eq(b.renders(),renders);eq(b.node('#main').innerHTML,html);eq(b.writes(),0);eq(b.node('#global-search').value,'Keep this query');
  }
});
test('skipping navigation preserves unsaved note fields without attempting an autosave',()=>{
  const b=skipWorkspaceBrowser('notes');
  b.node('#note-title').value='A draft title';b.node('#note-body').value='Every unsaved word ✦';b.node('#note-folder').value='Drafts';
  b.activate();eq(b.doc.activeElement,b.node('#main'));eq(b.writes(),0);eq(b.loc.hash,'#notes');
  eq(b.node('#note-title').value,'A draft title');eq(b.node('#note-body').value,'Every unsaved word ✦');eq(b.node('#note-folder').value,'Drafts');
});
test('skip link retains its native landmark target and visible keyboard styles',()=>{
  const html=themeFile('web/index.html'),css=themeFile('web/styles.css');
  assert(html.includes('<a class="skip" href="#main" data-action="skip-workspace">Skip to workspace</a>'));
  assert(html.includes('<main id="main" tabindex="-1">'));
  assert(html.indexOf('class="skip"')<html.indexOf('<aside'));
  assert(css.includes('.skip:focus'));assert(css.includes('#main:focus-visible'));
});
log('DAYLIGHT_SKIP_WORKSPACE_TESTS_PASSED='+passed);

// Recovery must include the note still on screen when browser storage is full.
function noteRecoveryBrowser(raw){
  const nodes={},events={},windowEvents={},blobs=[],downloads=[],revoked=[],pending=[];
  let stored=raw===undefined?JSON.stringify(noteFixture()):raw,fail=false,readFail=false,writes=0,html='';
  const decode=s=>s.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
  const node=s=>nodes[s]||(nodes[s]={value:'',innerHTML:'',textContent:'',open:false,focus(){},showModal(){this.open=true;},close(){this.open=false;},classList:{add(){},remove(){},toggle(){}}});
  Object.defineProperty(node('#main'),'innerHTML',{get(){return html;},set(value){html=value;for(const id of ['note-title','note-body','note-folder']){
    const input=new RegExp('<input[^>]*id="'+id+'"[^>]*value="([^"]*)"').exec(html),area=new RegExp('<textarea[^>]*id="'+id+'"[^>]*>([\\s\\S]*?)</textarea>').exec(html);
    node('#'+id).value=decode(input?input[1]:area?area[1]:'');
  }}});
  const doc={querySelector(s){if(s==='#note-body'&&!html.includes('id="note-body"'))return null;return node(s);},querySelectorAll(){return [];},addEventListener(k,fn){events[k]=fn;},createElement(){return {click(){downloads.push({href:this.href,name:this.download});}};}};
  new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout','Blob','URL',themeFile('web/app.js'))(
    {Daylight:C,addEventListener(k,fn){windowEvents[k]=fn;}},doc,{getItem(){if(readFail)throw Error('Blocked');return stored;},setItem(k,v){writes++;if(fail)throw Error('Full');stored=v;}},{hash:'#notes'},()=>{},fn=>{pending.push(fn);},()=>{},
    function(parts,options){blobs.push({parts,options});},{createObjectURL(){return 'blob:local-backup';},revokeObjectURL(url){revoked.push(url);}});
  return {node,blobs,downloads,revoked,raw:()=>stored,writes:()=>writes,fail(v){fail=v;},readFail(v){readFail=v;},finish(){pending.forEach(fn=>fn());},
    draft(title,body,folder){node('#note-title').value=title;node('#note-body').value=body;node('#note-folder').value=folder;},
    click(action){events.click({target:{closest(s){return s==='[data-action]'?{dataset:{action}}:null;}}});},
    leave(){const event={prevented:false,preventDefault(){this.prevented=true;}};windowEvents.beforeunload(event);return event;}};
}
test('failed note save exports a restorable complete draft without changing stored workspace or editor',()=>{
  const b=noteRecoveryBrowser(),before=b.raw(),original=JSON.parse(before);b.draft('  Recovery ✦  ','First line\n<Keep every word> & "quotes"','  Recovery folder  ');b.fail(true);
  b.click('settings');b.click('export');eq(b.raw(),before);assert(b.node('#editor').open);
  eq(b.blobs.length,1);eq(b.blobs[0].options.type,'application/json');
  const backup=JSON.parse(b.blobs[0].parts.join('')),note=backup.notes.find(n=>n.id==='b');
  eq(note.title,'Recovery ✦');eq(note.body,'First line\n<Keep every word> & "quotes"');eq(note.folder,'Recovery folder');assert(note.pinned);assert(!isNaN(Date.parse(note.updatedAt)));
  eq(backup.notes.filter(n=>n.id!=='b'),original.notes.filter(n=>n.id!=='b'));
  for(const key of ['version','sample','tasks','habits','sessions','timer'])eq(backup[key],original[key]);
  eq(C.normalize(backup),backup);eq(b.node('#note-title').value,'  Recovery ✦  ');assert(b.node('#note-save').textContent.includes('Could not save'));
  assert(b.node('#toast').textContent.includes('unsaved note'));eq(b.downloads,[{href:'blob:local-backup',name:'daylight-backup-'+C.dayKey()+'.json'}]);
  b.finish();eq(b.revoked,['blob:local-backup']);
});
test('backup retry saves draft and subsequent exports avoid redundant writes and clear empty folders',()=>{
  const b=noteRecoveryBrowser();b.draft('   ','Draft after retry','');b.fail(true);b.click('export');
  const first=JSON.parse(b.blobs[0].parts[0]).notes.find(n=>n.id==='b');eq(first.title,'Untitled note');assert(!('folder' in first));
  b.fail(false);b.click('export');const saved=JSON.parse(b.raw());eq(saved.notes.find(n=>n.id==='b').body,'Draft after retry');
  eq(JSON.parse(b.blobs[1].parts[0]),saved);eq(b.node('#note-save').textContent,'Saved on this device');eq(b.node('#toast').textContent,'Backup downloaded.');
  const writes=b.writes();b.click('export');eq(b.writes(),writes);eq(C.normalize(saved),saved);
});
test('leaving warns only when the final note save fails and retry permits leaving',()=>{
  const b=noteRecoveryBrowser();eq(b.leave().prevented,false);eq(b.writes(),0);
  b.draft('Still here','Unsaved body','Home');b.fail(true);const before=b.raw(),event=b.leave();assert(event.prevented);eq(event.returnValue,'');eq(b.raw(),before);eq(b.node('#note-body').value,'Unsaved body');
  b.fail(false);const retry=b.leave();assert(!retry.prevented);assert(!('returnValue' in retry));eq(JSON.parse(b.raw()).notes.find(n=>n.id==='b').body,'Unsaved body');
  const writes=b.writes();assert(!b.leave().prevented);eq(b.writes(),writes);
});
test('recovery exports unreadable storage verbatim and refuses a misleading backup when reading fails',()=>{
  const b=noteRecoveryBrowser('{broken original');b.click('export');eq(b.blobs[0].parts,['{broken original']);eq(b.writes(),0);assert(!b.leave().prevented);
  b.readFail(true);b.click('export');eq(b.blobs.length,1);eq(b.downloads.length,1);assert(b.node('#toast').textContent.includes('Could not read the original workspace'));eq(b.writes(),0);
});
log('DAYLIGHT_NOTE_RECOVERY_TESTS_PASSED='+passed);

// A rejected search must continue to show the filter actually applied.
test('failed note save restores the applied search and allows a later retry',()=>{
  const b=noteBrowser();b.input('note-search','garden');assert(b.html().includes('2 of 3 notes'));
  b.input('note-body','Unsaved garden draft');const before=JSON.stringify(b.state()),html=b.html();b.fail(true);
  b.input('note-search','missing');eq(b.node('#note-search').value,'garden');eq(b.html(),html);
  eq(b.node('#note-body').value,'Unsaved garden draft');eq(JSON.stringify(b.state()),before);
  assert(b.node('#note-save').textContent.includes('Could not save'));
  b.fail(false);b.input('note-search','missing');eq(b.node('#note-search').value,'missing');
  assert(b.html().includes('No notes match'));eq(b.state().notes.find(n=>n.id==='b').body,'Unsaved garden draft');
});
log('DAYLIGHT_NOTE_SEARCH_RECOVERY_TESTS_PASSED='+passed);

// A background timer completion must not replace a pending note draft.
function timerDraftBrowser(){
  const initial=noteFixture();initial.timer=C.startTimer(C.empty(),1,Date.now()-120000).timer;
  let stored=initial,fail=false,interval,html='';const nodes={},handlers={};
  const node=s=>nodes[s]||(nodes[s]={value:'',textContent:'',innerHTML:'',focus(){},classList:{add(){},remove(){},toggle(){}}});
  Object.defineProperty(node('#main'),'innerHTML',{get(){return html;},set(value){html=value;for(const id of ['note-title','note-body','note-folder']){const input=new RegExp('<input[^>]*id="'+id+'"[^>]*value="([^"]*)"').exec(html),area=new RegExp('<textarea[^>]*id="'+id+'"[^>]*>([\\s\\S]*?)</textarea>').exec(html);node('#'+id).value=input?input[1]:area?area[1]:'';}}});
  const doc={querySelector(s){if(s==='#note-body'&&!html.includes('id="note-body"'))return null;return node(s);},querySelectorAll(){return [];},addEventListener(k,fn){handlers[k]=fn;}};
  new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout',themeFile('web/app.js'))(
    {Daylight:C,addEventListener(){}},doc,{getItem(){return JSON.stringify(stored);},setItem(k,v){if(fail)throw Error('Full');stored=JSON.parse(v);}},{hash:'#notes'},fn=>{interval=fn;},()=>{},()=>{});
  return {node,state:()=>stored,fail(v){fail=v;},tick(){interval();},draft(){node('#note-title').value='Pending title';node('#note-body').value='Pending words';node('#note-folder').value='Work';handlers.input({target:{id:'note-body'}});}};
}
test('timer completion saves a pending note before rendering and records the session once',()=>{
  const b=timerDraftBrowser();b.draft();b.tick();const n=b.state().notes.find(n=>n.id==='b');
  eq([n.title,n.body,n.folder],['Pending title','Pending words','Work']);eq(b.node('#note-body').value,'Pending words');eq(b.state().sessions.length,1);eq(b.state().timer,null);b.tick();eq(b.state().sessions.length,1);eq(C.normalize(b.state()),b.state());
});
test('timer completion waits when the note cannot save and succeeds on retry',()=>{
  const b=timerDraftBrowser();b.draft();b.fail(true);const before=JSON.stringify(b.state());b.tick();eq(JSON.stringify(b.state()),before);eq(b.node('#note-body').value,'Pending words');assert(b.node('#note-save').textContent.includes('Could not save'));
  b.fail(false);b.tick();eq(b.state().notes.find(n=>n.id==='b').body,'Pending words');eq(b.state().sessions.length,1);eq(b.state().timer,null);
});
log('DAYLIGHT_TIMER_DRAFT_TESTS_PASSED='+passed);

// A failed draft save must not leave an unapplied global search in the header.
test('global search restores its last accepted query when a note save fails',()=>{
  const b=noteBrowser();b.input('global-search','garden');eq(b.loc.hash,'#search');
  b.loc.hash='#notes';b.input('note-body','Unsaved words');const before=JSON.stringify(b.state()),html=b.html();b.fail(true);
  b.input('global-search','missing');eq(b.node('#global-search').value,'garden');eq(b.loc.hash,'#notes');eq(b.html(),html);
  eq(b.node('#note-body').value,'Unsaved words');eq(JSON.stringify(b.state()),before);assert(b.node('#note-save').textContent.includes('Could not save'));
  b.fail(false);b.input('global-search','missing');eq(b.node('#global-search').value,'missing');eq(b.loc.hash,'#search');eq(b.state().notes.find(n=>n.id==='b').body,'Unsaved words');
});
log('DAYLIGHT_GLOBAL_SEARCH_RECOVERY_TESTS_PASSED='+passed);

// Cross-tab updates must not replace an open, unsaved note.
function crossTabDraftBrowser(){
  let stored=noteFixture(), fail=false, html='';const nodes={},events={};
  const node=s=>nodes[s]||(nodes[s]={value:'',textContent:'',innerHTML:'',focus(){},classList:{add(){},remove(){},toggle(){}}});
  Object.defineProperty(node('#main'),'innerHTML',{get(){return html;},set(value){html=value;for(const id of ['note-title','note-body','note-folder']){const input=new RegExp('<input[^>]*id="'+id+'"[^>]*value="([^"]*)"').exec(html),area=new RegExp('<textarea[^>]*id="'+id+'"[^>]*>([\\s\\S]*?)</textarea>').exec(html);node('#'+id).value=input?input[1]:area?area[1]:'';}}});
  const doc={querySelector(s){if(s==='#note-body'&&!html.includes('id="note-body"'))return null;return node(s);},querySelectorAll(){return [];},addEventListener(k,fn){events[k]=fn;}};
  new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout',themeFile('web/app.js'))(
    {Daylight:C,addEventListener(k,fn){events['window-'+k]=fn;}},doc,{getItem(){return JSON.stringify(stored);},setItem(k,v){if(fail)throw Error('Full');stored=JSON.parse(v);}},{hash:'#notes'},()=>{},()=>{},()=>{});
  return {node,state:()=>stored,fail(v){fail=v;},draft(){node('#note-body').value='Local draft';},external(s){stored=s;events['window-storage']({key:'daylight.workspace.v1',newValue:JSON.stringify(s)});},save(){events.click({target:{closest(s){return s==='[data-action]'?{dataset:{action:'save-note'}}:null;}}});}};
}
test('cross-tab updates preserve a pending draft and unrelated incoming changes',()=>{
  const b=crossTabDraftBrowser(),remote=noteFixture();b.draft();remote.tasks=C.addTask(C.empty(),{title:'From another tab'}).tasks;b.external(remote);
  eq(b.state().tasks[0].title,'From another tab');eq(b.state().notes.find(n=>n.id==='b').body,'Local draft');eq(b.node('#note-body').value,'Local draft');eq(C.normalize(b.state()),b.state());
});
test('cross-tab edits or deletion keep the incoming version and save the draft separately',()=>{
  for(const deleted of [false,true]){const b=crossTabDraftBrowser(),remote=noteFixture();b.draft();if(deleted)remote.notes=remote.notes.filter(n=>n.id!=='b');else remote.notes.find(n=>n.id==='b').body='Remote edit';b.external(remote);
    const original=b.state().notes.find(n=>n.id==='b');if(deleted)assert(!original);else eq(original.body,'Remote edit');
    assert(b.state().notes.some(n=>n.id!=='b'&&n.body==='Local draft'));eq(C.normalize(b.state()),b.state());}
});
test('cross-tab draft remains open after a failed write and can be retried',()=>{
  const b=crossTabDraftBrowser(),remote=noteFixture();remote.notes.find(n=>n.id==='b').body='Remote edit';b.draft();b.fail(true);b.external(remote);
  eq(b.node('#note-body').value,'Local draft');eq(b.state().notes.find(n=>n.id==='b').body,'Remote edit');
  b.fail(false);b.save();assert(b.state().notes.some(n=>n.id!=='b'&&n.body==='Local draft'));eq(b.state().notes.find(n=>n.id==='b').body,'Remote edit');
});
log('DAYLIGHT_CROSS_TAB_DRAFT_TESTS_PASSED='+passed);
test('a full incoming workspace keeps the draft open and blocks overwriting it',()=>{
  const b=crossTabDraftBrowser(),remote=noteFixture();remote.notes=Array.from({length:1000},(_,i)=>({id:'remote-'+i,title:'Remote '+i,body:'',pinned:false,updatedAt:fixed.toISOString()}));
  b.draft();b.external(remote);eq(b.node('#note-body').value,'Local draft');assert(b.node('#note-save').textContent.includes('Export a backup'));
  b.save();eq(b.state().notes.length,1000);assert(!b.state().notes.some(n=>n.body==='Local draft'));
});
log('DAYLIGHT_CROSS_TAB_CAPACITY_TESTS_PASSED='+passed);

// Overview links remain understandable when read outside their card context.
test('overview task and habit links identify their destinations in visible text',()=>{
  const b=shortcutBrowser(),html=b.node('#main').innerHTML;
  assert(html.includes('<a href="#tasks" class="small-link">View all tasks <span aria-hidden="true">↗</span></a>'));
  assert(html.includes('<a href="#habits" class="small-link">View all habits <span aria-hidden="true">↗</span></a>'));
  eq(b.saves(),0);
});
log('DAYLIGHT_OVERVIEW_LINK_TESTS_PASSED='+passed);

// Note list controls should not announce the entire potentially long preview.
test('note list names identify title folder and pin without including the body',()=>{
  const s=noteFixture();s.notes[0].title='Ideas & "plans"';s.notes[0].folder='<Work>';s.notes[0].body='A very long private preview';s.notes[0].pinned=true;
  s.notes[1].folder='';s.notes[1].pinned=false;
  const b=noteBrowser(s),html=b.html();
  assert(html.includes('aria-label="Ideas &amp; &quot;plans&quot; · &lt;Work&gt; · Pinned"'));
  assert(html.includes('A very long private preview'));
  assert(!html.includes('aria-label="A very long private preview'));
  assert(html.includes(' · Unfiled" aria-pressed='));
  assert(html.includes('aria-pressed="true"'));eq(b.saves(),0);
});
log('DAYLIGHT_NOTE_ACCESSIBLE_NAMES_TESTS_PASSED='+passed);

// Global search note results use the same concise names as the note list.
test('global search note names identify title folder and pin without announcing the preview',()=>{
  const s=noteFixture();s.notes[0].title='Ideas & "plans"';s.notes[0].folder='<Work>';s.notes[0].body='Find this private preview';s.notes[0].pinned=true;
  s.notes[1].title='Second';s.notes[1].folder='';s.notes[1].body='Find this too';s.notes[1].pinned=false;
  const b=noteBrowser(s);b.loc.hash='#search';b.input('global-search','Find this');const html=b.html();
  assert(html.includes('aria-label="Ideas &amp; &quot;plans&quot; · &lt;Work&gt; · Pinned" data-action="open-note"'));
  assert(html.includes('aria-label="Second · Unfiled" data-action="open-note"'));
  assert(html.includes('Find this private preview'));assert(!html.includes('aria-label="Find this private preview'));
  eq(b.saves(),0);
});
log('DAYLIGHT_SEARCH_NOTE_ACCESSIBLE_NAMES_TESTS_PASSED='+passed);

// Task title controls should identify the editor action in every text-based view.
test('overview, task list and search identify task title buttons as edit actions',()=>{
  const s=C.addTask(C.empty(),{title:'Plan <tea> & "cake"'},fixed);
  const label='aria-label="Edit task: Plan &lt;tea&gt; &amp; &quot;cake&quot;"';
  const overview=shortcutBrowser(s);assert(overview.node('#main').innerHTML.includes(label));eq(overview.saves(),0);
  const list=repeatBrowser(s);list.click('task-view',null,'list');assert(list.node('#main').innerHTML.includes(label));eq(list.saves(),0);
  const search=noteBrowser(s);search.loc.hash='#search';search.input('global-search','Plan');assert(search.html().includes(label));eq(search.saves(),0);
  search.click('edit-task',s.tasks[0].id);assert(search.node('#editor-fields').innerHTML.includes('Plan &lt;tea&gt; &amp; &quot;cake&quot;'));eq(search.saves(),0);
});
log('DAYLIGHT_TASK_EDIT_NAMES_TESTS_PASSED='+passed);

// Workspace replacement must not discard a draft when its save fails.
function replacementDraftBrowser(){
  let stored=noteFixture(),fail=false,html='',confirmations=0,accept=true,writes=0;const nodes={},handlers={};
  const node=s=>nodes[s]||(nodes[s]={value:'',textContent:'',innerHTML:'',focus(){},showModal(){this.open=true;},close(){this.open=false;},classList:{add(){},remove(){},toggle(){}}});
  Object.defineProperty(node('#main'),'innerHTML',{get(){return html;},set(value){html=value;for(const id of ['note-title','note-body','note-folder']){const input=new RegExp('<input[^>]*id="'+id+'"[^>]*value="([^"]*)"').exec(html),area=new RegExp('<textarea[^>]*id="'+id+'"[^>]*>([\\s\\S]*?)</textarea>').exec(html);node('#'+id).value=input?input[1]:area?area[1]:'';}}});
  const doc={querySelector(s){if(s==='#note-body'&&!html.includes('id="note-body"'))return null;return node(s);},querySelectorAll(){return [];},addEventListener(k,fn){handlers[k]=fn;}};
  function Reader(){this.readAsText=()=>{this.result=JSON.stringify(C.empty());this.onload();};}
  new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout','confirm','FileReader',themeFile('web/app.js'))(
    {Daylight:C,addEventListener(){}},doc,{getItem(){return JSON.stringify(stored);},setItem(k,v){if(fail)throw Error('Full');stored=JSON.parse(v);writes++;}},{hash:'#notes'},()=>{},()=>{},()=>{},()=>{confirmations++;return accept;},Reader);
  return {node,state:()=>stored,writes:()=>writes,confirmations:()=>confirmations,fail(v){fail=v;},accept(v){accept=v;},draft(){node('#note-body').value='Unsaved draft';},click(action){handlers.click({target:{closest(s){return s==='[data-action]'?{dataset:{action}}:null;}}});},importBackup(){const target={id:'backup-file',value:'chosen.json',files:[{size:10}],dataset:{}};handlers.change({target});return target.value;}};
}
test('sample and fresh replacement preserve failed drafts and retry before confirmation',()=>{
  for(const action of ['demo','fresh']){const b=replacementDraftBrowser(),before=JSON.stringify(b.state());b.draft();b.fail(true);b.click(action);
    eq(b.confirmations(),0);eq(b.writes(),0);eq(JSON.stringify(b.state()),before);eq(b.node('#note-body').value,'Unsaved draft');assert(b.node('#toast').textContent.includes('export a backup'));
    b.fail(false);b.accept(false);b.click(action);eq(b.confirmations(),1);eq(b.state().notes.find(n=>n.id==='b').body,'Unsaved draft');eq(b.writes(),1);
  }
});
test('backup import retains a failed draft and can be retried after saving',()=>{
  const b=replacementDraftBrowser(),before=JSON.stringify(b.state());b.draft();b.fail(true);eq(b.importBackup(),'');eq(b.confirmations(),0);eq(b.writes(),0);eq(JSON.stringify(b.state()),before);eq(b.node('#note-body').value,'Unsaved draft');
  b.fail(false);b.accept(false);b.importBackup();eq(b.confirmations(),1);eq(b.state().notes.find(n=>n.id==='b').body,'Unsaved draft');
  b.accept(true);b.importBackup();eq(b.confirmations(),2);eq(b.state(),C.empty());
});
log('DAYLIGHT_REPLACEMENT_DRAFT_TESTS_PASSED='+passed);

// A toggle keeps the same accessible name while its pressed state changes.
test('today habit toggle has a stable name and exposes its completion state',()=>{
  const s=C.empty();s.habits=[{id:'habit-a',title:'Read & reflect',days:[]}];
  const before=shortcutBrowser(s).node('#main').innerHTML;
  assert(before.includes('aria-pressed="false" aria-label="Read &amp; reflect today"'));
  s.habits[0].days=[C.dayKey()];
  const after=shortcutBrowser(s).node('#main').innerHTML;
  assert(after.includes('aria-pressed="true" aria-label="Read &amp; reflect today"'));
});
log('DAYLIGHT_HABIT_TOGGLE_NAME_TESTS_PASSED='+passed);

// Board drag feedback must survive movement within a column and clear on cancellation.
test('board drag highlighting follows column boundaries and clears on drag end',()=>{
  const handlers={},nodes={},classes=new Set(),child={};let prevented=0;
  const col={dataset:{drop:'doing'},classList:{add(x){classes.add(x);},remove(x){classes.delete(x);}},contains(target){return target===child;}};
  const node=s=>nodes[s]||(nodes[s]={value:'',textContent:'',innerHTML:'',focus(){},classList:{add(){},remove(){},toggle(){}}});
  const doc={querySelector:node,querySelectorAll(s){return s==='[data-drop]'?[col]:[];},addEventListener(k,fn){handlers[k]=fn;}};
  new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout',themeFile('web/app.js'))(
    {Daylight:C,addEventListener(){}},doc,{getItem(){return null;},setItem(){}},{hash:'#tasks'},()=>{},()=>{},()=>{});
  const target={closest(){return col;}};
  handlers.dragover({target,preventDefault(){prevented++;}});assert(classes.has('drag-over'));eq(prevented,1);
  handlers.dragleave({target,relatedTarget:child});assert(classes.has('drag-over'));
  handlers.dragleave({target,relatedTarget:null});assert(!classes.has('drag-over'));
  handlers.dragover({target,preventDefault(){}});handlers.dragend();assert(!classes.has('drag-over'));
});
test('board edit buttons identify their task action with escaped titles',()=>{
  const s=C.addTask(C.empty(),{title:'Plan <tea> & "cake"'},fixed),b=repeatBrowser(s);
  assert(b.node('#main').innerHTML.includes('aria-label="Edit task: Plan &lt;tea&gt; &amp; &quot;cake&quot;">⋯'));
  eq(b.saves(),0);
});
log('DAYLIGHT_BOARD_DRAG_FEEDBACK_TESTS_PASSED='+passed);

// Background renders must return focus to the same habit history day.
test('habit history focus retains its date across external workspace updates',()=>{
  const s=C.empty();s.habits=[{id:'habit-a',title:'Read',days:[]}];
  const b=focusContinuityBrowser(s,'habits');
  const history=b.controls().filter(el=>el.dataset.action==='habit-toggle'&&el.dataset.day);
  assert(history.length===7);const original=history[2];original.focus();
  const incoming=C.addTask(s,{title:'From another tab'},fixed);b.external(incoming);
  assert(b.doc.activeElement!==original);eq(b.doc.activeElement.dataset.day,original.dataset.day);
  eq(b.doc.activeElement.dataset.id,'habit-a');eq(JSON.parse(b.raw()),incoming);
  const removed={...incoming,habits:[]};b.external(removed);eq(b.doc.activeElement,b.main);
});
log('DAYLIGHT_HABIT_HISTORY_FOCUS_TESTS_PASSED='+passed);

// Quick-add submission from its button keeps keyboard focus after rendering.
test('overview quick-add button retains focus after a successful submit',()=>{
  const events={},nodes={};let controls=[],stored=JSON.stringify(C.empty());
  const doc={activeElement:null,querySelector(s){return nodes[s]||(nodes[s]=make({id:s.slice(1)}));},querySelectorAll(s){return s.startsWith('#main button')?controls:[];},addEventListener(k,fn){events[k]=fn;}};
  function make(attrs){return {attrs,dataset:{},value:'',textContent:'',classList:{add(){},remove(){},toggle(){}},hasAttribute(k){return k in attrs;},getAttribute(k){return attrs[k]||null;},focus(){doc.activeElement=this;}};}
  const main=doc.querySelector('#main');main.contains=el=>controls.includes(el);
  Object.defineProperty(main,'innerHTML',{set(html){controls=(html.match(/<(?:button|a|input|select|textarea)\b[^>]*>/g)||[]).map(tag=>{const attrs={};tag.replace(/([\w-]+)="([^"]*)"/g,(_,k,v)=>{attrs[k]=v;return '';});return make(attrs);});}});
  new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout','FormData',themeFile('web/app.js'))(
    {Daylight:C,addEventListener(){}},doc,{getItem(){return stored;},setItem(k,v){stored=v;}},{hash:'#overview'},()=>{},()=>{},()=>{},function(form){this.get=k=>form.data[k];});
  const old=controls.find(el=>el.attrs.id==='quick-task-submit');assert(old);old.focus();
  events.submit({target:{id:'quick-task',data:{title:'A keyboard task'}},preventDefault(){}});
  assert(doc.activeElement!==old);eq(doc.activeElement.attrs.id,'quick-task-submit');eq(JSON.parse(stored).tasks[0].title,'A keyboard task');
});
log('DAYLIGHT_QUICK_ADD_FOCUS_TESTS_PASSED='+passed);

// A workspace update can replace the tour opener while the modal is open.
test('tour restores focus to its replacement after a workspace update',()=>{
  const b=focusContinuityBrowser(C.empty(),'overview'),opener=b.find('tour');
  b.click(opener);assert(b.doc.querySelector('#tour').open);
  const modalFocus=b.doc.activeElement;b.external(C.addTask(C.empty(),{title:'Other tab'},fixed));
  eq(b.doc.activeElement,modalFocus);assert(!opener.isConnected);
  b.doc.querySelector('#tour').close();
  assert(b.doc.activeElement!==opener);eq(b.doc.activeElement.dataset.action,'tour');assert(b.doc.activeElement.isConnected);
});
test('tour returns to its connected opener when no workspace update occurs',()=>{
  const b=focusContinuityBrowser(C.empty(),'overview'),opener=b.find('tour');
  b.click(opener);b.doc.querySelector('#tour').close();eq(b.doc.activeElement,opener);
});
log('DAYLIGHT_TOUR_FOCUS_CONTINUITY_TESTS_PASSED='+passed);
test('tour falls back to the workspace if its replaced opener is absent',()=>{
  const b=focusContinuityBrowser(C.empty(),'overview'),opener=b.find('tour');
  b.click(opener);b.external(C.empty());
  const controls=b.controls(),replacement=b.find('tour');controls.splice(controls.indexOf(replacement),1);
  b.doc.querySelector('#tour').close();eq(b.doc.activeElement,b.main);
});
log('DAYLIGHT_TOUR_MISSING_OPENER_TESTS_PASSED='+passed);

// Shortcut help can be opened while a workspace control has keyboard focus.
test('shortcut guide restores a replaced workspace opener after a background update',()=>{
  const b=focusContinuityBrowser(C.empty(),'tasks'),opener=b.find('task');
  opener.dataset.action='shortcuts';b.click(opener);opener.dataset.action='task';
  const modalFocus=b.doc.activeElement;b.external(C.addTask(C.empty(),{title:'Other tab'},fixed));
  eq(b.doc.activeElement,modalFocus);assert(!opener.isConnected);
  b.doc.querySelector('#shortcuts').close();eq(b.doc.activeElement.dataset.action,'task');assert(b.doc.activeElement.isConnected);
});
test('shortcut guide restores its connected opener or falls back when it disappears',()=>{
  const b=focusContinuityBrowser(C.empty(),'tasks'),opener=b.find('task');
  opener.dataset.action='shortcuts';b.click(opener);opener.dataset.action='task';b.doc.querySelector('#shortcuts').close();eq(b.doc.activeElement,opener);
  opener.dataset.action='shortcuts';b.click(opener);opener.dataset.action='task';b.external(C.empty());
  const controls=b.controls(),replacement=b.find('task');controls.splice(controls.indexOf(replacement),1);
  b.doc.querySelector('#shortcuts').close();eq(b.doc.activeElement,b.main);
});
log('DAYLIGHT_SHORTCUT_FOCUS_CONTINUITY_TESTS_PASSED='+passed);

// Search results are announced from a persistent region while focus stays in the header.
test('global search announces current counts and clears its status on navigation',()=>{
  let s=C.addTask(C.empty(),{title:'Tea time'});s.notes=[{id:'n',title:'Tea notes',body:'',pinned:false,updatedAt:fixed.toISOString()}];
  const events={},windowEvents={},nodes={},location={hash:'#search'};let writes=0;
  const node=key=>nodes[key]||(nodes[key]={value:'',textContent:'',innerHTML:'',classList:{toggle(){}},focus(){},addEventListener(){}});
  const document={querySelector:node,querySelectorAll(){return [];},addEventListener(k,fn){events[k]=fn;}};
  node('#global-search').value='Tea';
  new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout',themeFile('web/app.js'))(
    {Daylight:C,addEventListener(k,fn){windowEvents[k]=fn;}},document,{getItem(){return JSON.stringify(s);},setItem(){writes++;}},location,()=>{},()=>{},()=>{});
  eq(node('#search-status').textContent,'1 task and 1 note found for Tea.');
  node('#global-search').value='missing';events.input({target:Object.assign(node('#global-search'),{id:'global-search'})});
  eq(node('#search-status').textContent,'0 tasks and 0 notes found for missing.');
  node('#global-search').value='';events.input({target:node('#global-search')});
  eq(node('#search-status').textContent,'1 task and 1 note found for all items.');
  location.hash='#overview';windowEvents.hashchange();eq(node('#search-status').textContent,'');eq(writes,0);
  const html=themeFile('web/index.html');assert(html.includes('id="search-status" class="visually-hidden" role="status" aria-live="polite" aria-atomic="true"'));
});
log('DAYLIGHT_SEARCH_STATUS_TESTS_PASSED='+passed);

// Opening a global search result hands keyboard focus to the selected note.
test('opening a global note result focuses its title and reveals it without saving',()=>{
  const b=noteBrowser();
  b.folder('unfiled');
  b.input('note-search','missing');
  b.input('global-search','Garden');
  eq(b.loc.hash,'#search');
  b.click('open-note','a');
  eq(b.loc.hash,'#notes');
  eq(b.node('#note-title').value,'Garden plan');
  eq(b.focus(),'#note-title');
  assert(b.html().includes('3 of 3 notes'));
  eq(b.saves(),0);
});
test('opening a note leaves the active draft and focus in place when saving fails',()=>{
  const b=noteBrowser();
  b.click('select-note','b');
  b.node('#note-body').focus();
  b.input('note-body','Keep this draft');
  b.fail(true);
  b.click('open-note','a');
  eq(b.loc.hash,'#notes');
  eq(b.node('#note-title').value,'Reading');
  eq(b.node('#note-body').value,'Keep this draft');
  eq(b.focus(),'#note-body');
  eq(b.saves(),0);
  b.fail(false);
  b.click('open-note','a');
  eq(b.state().notes.find(n=>n.id==='b').body,'Keep this draft');
  eq(b.node('#note-title').value,'Garden plan');
  eq(b.focus(),'#note-title');
  eq(b.saves(),1);
});
test('a replaced search result hands focus straight to the connected note title',()=>{
  const b=focusContinuityBrowser(noteFixture(),'search');
  const query=b.doc.querySelector.bind(b.doc);
  b.doc.querySelector=selector=>selector==='#note-title'
    ? b.controls().find(el=>el.attrs.id==='note-title')
    : query(selector);
  let landmarkFocuses=0;
  b.main.focus=()=>{landmarkFocuses++;};
  const result=b.find('open-note','a'),before=b.raw();
  b.click(result);
  assert(!result.isConnected);
  const title=b.doc.querySelector('#note-title');
  assert(title?.isConnected);
  assert(b.doc.activeElement===title);
  eq(title.attrs.value,'Garden plan');
  eq(landmarkFocuses,0);
  eq(b.raw(),before);
});
log('DAYLIGHT_SEARCH_NOTE_FOCUS_TESTS_PASSED='+passed);

// Route changes should put the next Tab inside the destination workspace.
function routeFocusBrowser(){
  const events={},windowEvents={},nodes={};
  let hash='#overview',writes=0;
  const loc={get hash(){return hash;},set hash(value){hash=value.startsWith('#')?value:'#'+value;}};
  const node=selector=>nodes[selector]||(nodes[selector]={value:'',textContent:'',innerHTML:'',open:false,
    focus(){doc.activeElement=this;},classList:{add(){},remove(){},toggle(){}}});
  const doc={activeElement:null,querySelector(selector){
    if(selector==='#note-body'&&!node('#main').innerHTML.includes('id="note-body"'))return null;
    return node(selector);
  },querySelectorAll(){return [];},addEventListener(k,fn){events[k]=fn;}};
  new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout',themeFile('web/app.js'))(
    {Daylight:C,addEventListener(k,fn){windowEvents[k]=fn;}},doc,{getItem(){return JSON.stringify(noteFixture());},setItem(){writes++;}},loc,()=>{},()=>{},()=>{});
  return {doc,node,writes:()=>writes,navigate(view){loc.hash=view;windowEvents.hashchange();},
    search(query){const field=node('#global-search');field.id='global-search';field.value=query;field.focus();events.input({target:field});windowEvents.hashchange();}};
}
test('hash navigation moves focus into the new workspace while same-view events preserve it',()=>{
  const b=routeFocusBrowser();
  for(const [view,label] of [['tasks','Tasks'],['habits','Habits'],['focus','Focus timer'],['overview','Overview']]){
    b.node('route-link').focus();
    b.navigate(view);
    eq(b.node('#breadcrumb').textContent,label);
    eq(b.doc.activeElement,b.node('#main'));
    b.node('workspace-control').focus();
    b.navigate(view);
    eq(b.doc.activeElement,b.node('workspace-control'));
  }
  eq(b.writes(),0);
});
test('routing to search keeps focus in the active search field and Back focuses the workspace',()=>{
  const b=routeFocusBrowser();
  b.search('Garden');
  eq(b.node('#breadcrumb').textContent,'Search');
  eq(b.doc.activeElement,b.node('#global-search'));
  b.navigate('overview');
  eq(b.doc.activeElement,b.node('#main'));
  b.navigate('search');
  eq(b.doc.activeElement,b.node('#main'));
  eq(b.writes(),0);
});
test('route changes behind a modal preserve its focused control',()=>{
  for(const id of ['#editor','#tour','#shortcuts']){
    const b=routeFocusBrowser();
    b.node(id).open=true;
    b.node('modal-control').focus();
    b.navigate('tasks');
    eq(b.node('#breadcrumb').textContent,'Tasks');
    eq(b.doc.activeElement,b.node('modal-control'));
    eq(b.writes(),0);
  }
});
log('DAYLIGHT_ROUTE_FOCUS_TESTS_PASSED='+passed);

// Filter announcements must survive replacement of the visible workspace.
test('note counts follow accepted filters and stay unchanged on failed draft saves',()=>{
  const b=noteBrowser(),region=b.node('#filter-status');
  eq(region.textContent,'3 of 3 notes');
  b.input('note-search','garden');eq(region.textContent,'2 of 3 notes');
  b.folder('folder:Home');eq(region.textContent,'1 of 3 notes');
  b.folder('unfiled');eq(region.textContent,'0 of 3 notes');
  b.click('clear-note-filters');eq(region.textContent,'3 of 3 notes');
  b.input('note-body','Pending');b.fail(true);b.input('note-search','missing');
  eq(region.textContent,'3 of 3 notes');eq(b.node('#note-body').value,'Pending');eq(b.saves(),0);
});
test('task counts persist across view switches without duplicate announcements',()=>{
  const events={},routes={},nodes={},loc={hash:'#tasks'};
  let writes=0,focused='';
  const node=s=>nodes[s]||(nodes[s]={value:'',textContent:'',innerHTML:'',focus(){focused=s;},classList:{toggle(){}}});
  const doc={querySelector:node,querySelectorAll(){return [];},addEventListener(k,f){events[k]=f;}};
  new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout',themeFile('web/app.js'))(
    {Daylight:C,addEventListener(k,f){routes[k]=f;}},doc,{getItem(){return JSON.stringify(dueFixture());},setItem(){writes++;}},loc,()=>{},()=>{},()=>{});
  const region=node('#filter-status');
  eq(region.textContent,'6 of 6 tasks');
  let value=region.textContent,updates=0;
  Object.defineProperty(region,'textContent',{get(){return value;},set(next){value=next;updates++;}});
  events.change({target:{id:'priority-filter',value:'high',dataset:{}}});
  eq(value,'1 of 6 tasks');eq(focused,'#priority-filter');
  events.click({target:{closest(s){return s==='[data-action]'?{dataset:{action:'task-view',taskView:'list'}}:null;}}});
  assert(node('#main').innerHTML.includes('aria-label="Task list"'));eq(updates,1);
  events.input({target:{id:'task-search',value:'no such task',selectionStart:12}});
  eq(value,'0 of 6 tasks');eq(updates,2);eq(focused,'#task-search');
  loc.hash='#overview';routes.hashchange();eq(value,'');eq(writes,0);
  const html=themeFile('web/index.html');
  assert(html.indexOf('id="filter-status"')>html.indexOf('</main>'));
  assert(html.includes('id="filter-status" class="visually-hidden" role="status" aria-live="polite" aria-atomic="true"'));
});
log('DAYLIGHT_FILTER_STATUS_TESTS_PASSED='+passed);

// A workspace render removes the live input, terminating native composition.
for(const view of ['tasks','notes']){
  test(view+' search waits for composed text and applies it once',()=>{
    const events={},nodes={},id=view.slice(0,-1)+'-search';
    let renders=0,focus='',caret=[];
    const node=s=>nodes[s]||(nodes[s]={value:'',textContent:'',classList:{toggle(){}},
      focus(){focus=s;},setSelectionRange(a,b){caret=[a,b];}});
    Object.defineProperty(node('#main'),'innerHTML',{set(){renders++;}});
    const doc={querySelector:node,querySelectorAll(){return [];},addEventListener(k,f){events[k]=f;}};
    new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout',themeFile('web/app.js'))(
      {Daylight:C,addEventListener(){}},doc,{getItem(){return JSON.stringify(view==='tasks'?dueFixture():noteFixture());},setItem(){}},
      {hash:'#'+view},()=>{},()=>{},()=>{});
    const start=renders,status=node('#filter-status'),before=status.textContent;
    const target=Object.assign(node('#'+id),{id,value:'に',selectionStart:1});
    events.input({target,isComposing:true});
    eq(renders,start);eq(status.textContent,before);
    target.value='日本';target.selectionStart=2;
    events.compositionend({target});
    eq(renders,start+1);eq(focus,'#'+id);eq(caret,[2,2]);
    assert(status.textContent.startsWith('0 of '));
    events.input({target,isComposing:false});
    eq(renders,start+1);
    target.value='';events.input({target});
    eq(status.textContent,before);
  });
}
log('DAYLIGHT_COMPOSITION_TESTS_PASSED='+passed);

test('global search navigates on commit and keeps interim text out of refreshed results',()=>{
  const events={},routes={},nodes={},loc={hash:'#overview'};
  let renders=0,writes=0;
  const node=s=>nodes[s]||(nodes[s]={value:'',textContent:'',classList:{toggle(){},add(){},remove(){}},focus(){doc.activeElement=this;}});
  const doc={querySelector:node,querySelectorAll(){return [];},addEventListener(k,f){events[k]=f;}};
  Object.defineProperty(node('#main'),'innerHTML',{set(){renders++;}});
  new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout',themeFile('web/app.js'))(
    {Daylight:C,addEventListener(k,f){routes[k]=f;}},doc,{getItem(){return JSON.stringify(C.empty());},setItem(){writes++;}},loc,()=>{},()=>{},()=>{});
  const target=Object.assign(node('#global-search'),{id:'global-search',value:'に'}),status=node('#search-status');
  target.focus();
  events.input({target,isComposing:true});
  eq(loc.hash,'#overview');eq(status.textContent,'');
  target.value='';events.compositionend({target});eq(loc.hash,'#overview');
  target.value='日本';events.compositionend({target});eq(loc.hash,'search');
  loc.hash='#search';routes.hashchange();
  eq(status.textContent,'0 tasks and 0 notes found for 日本.');
  const count=renders;
  events.input({target,isComposing:false});eq(renders,count);
  target.value='日本ご';events.input({target,isComposing:true});eq(renders,count);
  routes.storage({key:'daylight.workspace.v1',newValue:JSON.stringify(C.addTask(C.empty(),{title:'日本'}))});
  eq(status.textContent,'1 task and 0 notes found for 日本.');
  eq(target.value,'日本ご');
  target.value='日本語';events.compositionend({target});
  eq(status.textContent,'0 tasks and 0 notes found for 日本語.');
  eq(doc.activeElement,target);eq(writes,0);
});
log('DAYLIGHT_GLOBAL_COMPOSITION_TESTS_PASSED='+passed);

function overviewDraftBrowser(state){
  const b=focusContinuityBrowser(state,'overview');
  b.main.querySelector=s=>s==='#quick-task input'?b.controls().find(el=>el.attrs.name==='title'):null;
  b.title=()=>b.main.querySelector('#quick-task input');
  return b;
}
test('another tab refreshes Overview without erasing quick task text or selection',()=>{
  const b=overviewDraftBrowser(C.empty()),old=b.title();
  old.value='Plan <Friday> & 日本';old.focus();old.setSelectionRange(2,6);
  const incoming=C.addTask(C.empty(),{title:'Remote task'},fixed);
  b.external(incoming);
  assert(b.title()!==old && b.doc.activeElement===b.title());
  eq(b.title().value,old.value);eq([b.title().selectionStart,b.title().selectionEnd],[2,6]);
  eq(JSON.parse(b.raw()),incoming);
});
test('timer completion retains an unfocused quick task without saving it',()=>{
  const b=overviewDraftBrowser(C.startTimer(C.empty(),1,Date.now()-120000));
  b.title().value='  Later  ';b.doc.querySelector('#global-search').focus();
  b.tick();eq(b.title().value,'  Later  ');eq(JSON.parse(b.raw()).timer,null);
  eq(JSON.parse(b.raw()).tasks,[]);assert(b.doc.activeElement===b.doc.querySelector('#global-search'));
});
log('DAYLIGHT_QUICK_TASK_DRAFT_TESTS_PASSED='+passed);
test('quick task clears only after a successful retry',()=>{
  const events={},nodes={};let input,blocked=true,stored=null;
  const node=s=>nodes[s]||(nodes[s]={textContent:'',classList:{add(){},remove(){},toggle(){}}});
  const main=node('#main');main.querySelector=()=>input;
  Object.defineProperty(main,'innerHTML',{set(){input={value:''};}});
  const doc={querySelector:node,querySelectorAll(){return [];},addEventListener(k,f){events[k]=f;}};
  new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout','FormData',themeFile('web/app.js'))(
    {Daylight:C,addEventListener(){}},doc,{getItem(){return stored;},setItem(k,v){if(blocked)throw Error('Full');stored=v;}},
    {hash:'#overview'},()=>{},()=>{},()=>{},function(){this.get=()=>input.value;});
  const submit=()=>events.submit({target:{id:'quick-task'},preventDefault(){}});
  input.value='Try again';submit();eq(input.value,'Try again');eq(stored,null);
  blocked=false;submit();eq(input.value,'');eq(JSON.parse(stored).tasks.map(t=>t.title),['Try again']);
});
log('DAYLIGHT_QUICK_TASK_RETRY_TESTS_PASSED='+passed);

function searchEnterBrowser(state){
  const nodes={},events={},routes={};let hash='#overview',writes=0;
  const loc={get hash(){return hash;},set hash(v){hash='#'+v.replace(/^#/,'');}};
  function node(s){
    if(s==='dialog[open]'||s==='#note-body')return null;
    if(s==='.search-results button'){
      const match=node('#main').innerHTML.match(/<button [^>]*data-action="(edit-task|open-note)"/);
      return match?node(match[1]):null;
    }
    return nodes[s]||(nodes[s]={value:'',textContent:'',classList:{toggle(){}},focus(){doc.activeElement=this;}});
  }
  const doc={querySelector:node,querySelectorAll(){return [];},addEventListener(k,f){events[k]=f;}};
  new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout',themeFile('web/app.js'))(
    {Daylight:C,addEventListener(k,f){routes[k]=f;}},doc,{getItem(){return JSON.stringify(state);},setItem(){writes++;}},loc,()=>{},()=>{},()=>{});
  const target=Object.assign(node('#global-search'),{id:'global-search',value:'garden'});
  target.focus();
  return {loc,target,input(){events.input({target});},settle:routes.hashchange,
    enter(extra){events.keydown(Object.assign({target,key:'Enter',preventDefault(){}},extra));},
    focused:s=>doc.activeElement===node(s),writes:()=>writes};
}
test('Enter reaches the first task title even before search hashchange settles',()=>{
  const b=searchEnterBrowser(C.addTask(C.empty(),{title:'Garden'}));
  b.input();b.enter();assert(b.focused('edit-task'));b.settle();
  assert(b.focused('edit-task'));eq(b.writes(),0);
});
test('Enter reopens a retained search and leaves focus in the field for no matches',()=>{
  const b=searchEnterBrowser({...C.empty(),notes:[{id:'n',title:'Garden',body:'',updatedAt:new Date().toISOString()}]});
  b.input();b.settle();b.loc.hash='#overview';b.settle();b.target.focus();
  b.enter();eq(b.loc.hash,'#search');assert(b.focused('open-note'));
  b.target.focus();b.target.value='missing';b.input();b.enter();
  assert(b.focused('#global-search'));eq(b.writes(),0);
});
test('global search ignores composing, modified and repeated Enter',()=>{
  const b=searchEnterBrowser(C.empty());
  for(const extra of [{isComposing:true},{keyCode:229},{shiftKey:true},{ctrlKey:true},{repeat:true}])b.enter(extra);
  eq(b.loc.hash,'#overview');assert(b.focused('#global-search'));eq(b.writes(),0);
});
log('DAYLIGHT_SEARCH_ENTER_TESTS_PASSED='+passed);
test('a missing project stays visibly selected and escaped on the board',()=>{
  const b=taskBrowser();
  assert(!b.html().includes('clear-task-filters'));
  b.change({id:'project-filter',value:'Lost <team>',dataset:{}});
  assert(b.html().includes('<option selected value="Lost &lt;team&gt;">Lost &lt;team&gt; (no tasks)</option>'));
  assert(b.html().includes('0 of 6 tasks'));
  assert(b.html().includes('data-action="clear-task-filters"'));
  b.change({id:'project-filter',value:'',dataset:{}});
  assert(!b.html().includes('Lost &lt;team&gt;'));eq(b.saves(),0);
});
test('clearing combined task filters restores counts and preserves list view',()=>{
  const b=taskBrowser();
  for(const [id,value] of [['priority-filter','high'],['project-filter','Gone'],['due-filter','today']])
    b.change({id,value,dataset:{}});
  b.click({action:'task-view',taskView:'list'});
  assert(b.html().includes('0 of 6 tasks'));
  b.click({action:'clear-task-filters'});
  assert(b.html().includes('6 of 6 tasks'));assert(b.html().includes('aria-label="Task list"'));
  assert(!b.html().includes('clear-task-filters'));eq(b.saves(),0);
});
log('DAYLIGHT_TASK_RESET_TESTS_PASSED='+passed);
test('clear task filters resets search, announces the restored count and focuses search',()=>{
  const events={},nodes={};let focused='';
  const node=s=>nodes[s]||(nodes[s]={textContent:'',value:'',classList:{toggle(){}},focus(){focused=s;},setSelectionRange(){}});
  const doc={querySelector:node,querySelectorAll(){return [];},addEventListener(k,f){events[k]=f;}};
  new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout',themeFile('web/app.js'))(
    {Daylight:C,addEventListener(){}},doc,{getItem(){return JSON.stringify(dueFixture());},setItem(){throw Error('Unexpected write');}},
    {hash:'#tasks'},()=>{},()=>{},()=>{});
  events.input({target:{id:'task-search',value:'zzzzzzz',selectionStart:7}});
  eq(node('#filter-status').textContent,'0 of 6 tasks');
  assert(node('#main').innerHTML.includes('clear-task-filters'));
  focused='';
  events.click({target:{closest(s){return s==='[data-action]'?{dataset:{action:'clear-task-filters'}}:null;}}});
  eq(focused,'#task-search');eq(node('#filter-status').textContent,'6 of 6 tasks');
  assert(!node('#main').innerHTML.includes('zzzzzzz'));
});
log('DAYLIGHT_TASK_FILTER_FOCUS_TESTS_PASSED='+passed);

// A real select resets its value when flushNote replaces its options.
function pendingFolderBrowser(){
  const events={},nodes={};let focused='',stored=noteFixture(),writes=0,full=false;
  const node=s=>nodes[s]||(nodes[s]={value:'',textContent:'',classList:{toggle(){},add(){},remove(){}},focus(){focused=s;}});
  const picker=Object.assign(node('#note-folder-filter'),{id:'note-folder-filter',dataset:{}});
  Object.defineProperty(picker,'innerHTML',{set(html){
    const selected=/<option value="([^"]*)" selected>/.exec(html);
    this.value=selected?selected[1]:'';
  }});
  const doc={querySelector:node,querySelectorAll(){return [];},addEventListener(k,f){events[k]=f;}};
  new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout',themeFile('web/app.js'))(
    {Daylight:C,addEventListener(){}},doc,{getItem(){return JSON.stringify(stored);},setItem(k,v){
      if(full)throw Error('Full');stored=JSON.parse(v);writes++;
    }},{hash:'#notes'},()=>{},()=>{},()=>{});
  node('#note-title').value='Reading';node('#note-folder').value='Ideas';
  events.input({target:Object.assign(node('#note-body'),{id:'note-body',value:'Pending edit'})});
  return {node,choose(value){picker.value=value;events.change({target:picker});},fail(v){full=v;},
    saved:()=>stored.notes.find(n=>n.id==='b'),writes:()=>writes,focus:()=>focused};
}
test('changing folders before autosave keeps the requested filter after options refresh',()=>{
  const b=pendingFolderBrowser();b.choose('folder:Home');
  eq(b.saved().body,'Pending edit');eq(b.writes(),1);
  eq(b.node('#filter-status').textContent,'1 of 3 notes');
  assert(b.node('#main').innerHTML.includes('value="folder:Home" selected'));
  assert(b.node('#main').innerHTML.includes('value="Garden plan"'));
  eq(b.focus(),'#note-folder-filter');
});
test('failed folder change retains the draft and retry opens Unfiled',()=>{
  const b=pendingFolderBrowser();b.fail(true);b.choose('unfiled');
  eq(b.node('#note-folder-filter').value,'');eq(b.writes(),0);
  eq(b.node('#note-body').value,'Pending edit');
  b.fail(false);b.choose('unfiled');
  eq(b.saved().body,'Pending edit');eq(b.writes(),1);
  assert(b.node('#main').innerHTML.includes('value="Loose thought"'));
  eq(b.focus(),'#note-folder-filter');
});
log('DAYLIGHT_PENDING_FOLDER_TESTS_PASSED='+passed);

function localSearchKeyboard(view){
  const events={},nodes={},state=C.addTask(noteFixture(),{title:'Garden tools'});
  let focus='',writes=0;
  function node(s){
    if(s==='dialog[open]'||s==='#note-body')return null;
    const match=/^#main button\[data-action="(edit-task|select-note)"\]$/.exec(s);
    if(match){
      const button=node('#main').innerHTML.match(new RegExp('<button [^>]*data-action="'+match[1]+'" data-id="([^"]+)"'));
      return button?node(button[1]):null;
    }
    return nodes[s]||(nodes[s]={value:'',classList:{toggle(){}},focus(){focus=s;}});
  }
  const doc={querySelector:node,querySelectorAll(){return [];},addEventListener(k,f){events[k]=f;}};
  new Function('window','document','localStorage','location','setInterval','setTimeout','clearTimeout',themeFile('web/app.js'))(
    {Daylight:C,addEventListener(){}},doc,{getItem(){return JSON.stringify(state);},setItem(){writes++;}},
    {hash:'#'+view},()=>{},()=>{},()=>{});
  const id=view==='tasks'?'task-search':'note-search',target=Object.assign(node('#'+id),{id});
  return {search(value){target.value=value;events.input({target});target.focus();},
    list(){events.click({target:{closest(s){return s==='[data-action]'?{dataset:{action:'task-view',taskView:'list'}}:null;}}});},
    enter(extra){events.keydown(Object.assign({target,key:'Enter',preventDefault(){}},extra));return focus;},
    task:state.tasks[0].id,note:state.notes.find(n=>n.title==='Garden plan').id,writes:()=>writes};
}
test('Enter focuses the matching task edit button in Board and List without changing the task',()=>{
  const b=localSearchKeyboard('tasks');
  b.search('garden');eq(b.enter(),b.task);
  b.list();b.search('tools');eq(b.enter(),b.task);eq(b.writes(),0);
});
test('Enter focuses the matching note button and leaves empty searches in the field',()=>{
  const b=localSearchKeyboard('notes');
  b.search('herbs');eq(b.enter(),b.note);
  b.search('zzzzzz');eq(b.enter(),'#note-search');eq(b.writes(),0);
});
test('local search leaves composition, repeated and modified Enter alone',()=>{
  const b=localSearchKeyboard('tasks');b.search('garden');
  for(const extra of [{isComposing:true},{keyCode:229},{repeat:true},{altKey:true},{shiftKey:true},{ctrlKey:true},{metaKey:true}])
    eq(b.enter(extra),'#task-search');
  eq(b.enter(),b.task);
});
log('DAYLIGHT_LOCAL_SEARCH_KEYBOARD_TESTS_PASSED='+passed);

function escapeResult(browser,action,extra){
  let prevented=false;
  browser.enter(Object.assign({key:'Escape',target:{dataset:{action}},preventDefault(){prevented=true;}},extra));
  return prevented;
}
test('Escape returns global task and note results to the retained search',()=>{
  for(const action of ['edit-task','open-note']){
    const b=searchEnterBrowser(action==='edit-task'?C.addTask(C.empty(),{title:'Garden'}):noteFixture());
    b.input();b.enter();assert(b.focused(action));
    assert(escapeResult(b,action));assert(b.focused('#global-search'));
    eq(b.target.value,'garden');eq(b.loc.hash,'#search');
    b.enter();assert(b.focused(action));eq(b.writes(),0);
  }
});
test('Escape returns Board, List and Notes results to their local search',()=>{
  for(const view of ['tasks','list','notes']){
    const notes=view==='notes',b=localSearchKeyboard(notes?'notes':'tasks');
    if(view==='list')b.list();
    b.search(notes?'herbs':'garden');eq(b.enter(),notes?b.note:b.task);
    let prevented=false;
    const focus=b.enter({key:'Escape',target:{dataset:{action:notes?'select-note':'edit-task'}},preventDefault(){prevented=true;}});
    assert(prevented);eq(focus,notes?'#note-search':'#task-search');
    eq(b.enter(),notes?b.note:b.task);eq(b.writes(),0);
  }
});
test('Escape leaves unrelated controls, composition and modified keys alone',()=>{
  const b=searchEnterBrowser(C.addTask(C.empty(),{title:'Garden'}));
  assert(!escapeResult(b,'edit-task'));
  b.input();b.enter();
  for(const extra of [{repeat:true},{isComposing:true},{keyCode:229},{shiftKey:true},{altKey:true},{ctrlKey:true},{metaKey:true},{defaultPrevented:true},{target:b.target}])
    assert(!escapeResult(b,'edit-task',extra));
  assert(!escapeResult(b,'settings'));assert(b.focused('edit-task'));
});
log('DAYLIGHT_SEARCH_RETURN_TESTS_PASSED='+passed);
