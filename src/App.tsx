import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Activity, ArrowLeft, BookOpen, Check, ChevronRight, CircleHelp, Cpu, Database, GitBranch, Hash, Layers, Lock, Network, RotateCcw, Search, Settings, ShieldCheck, Sparkles, Star, Trophy, UserRound, Zap } from 'lucide-react';
import { modules } from './data/modules';
import { levels, zones, type Level } from './data/levels';
import { Stack, Queue, LinkedList, DoublyLinkedList, BinarySearchTree, bfs, HashTable, bubbleSort, binarySearch } from './engine/structures';
import { bubbleSortSteps, depthFirstSearch, insertionSort, linearSearch, mergeSort, selectionSort, shortestPath } from './engine/algorithms';
import { EMPTY_PROGRESS, awardLevel, loadProgress, saveProgress, type PlayerProgress } from './game/progress';
import { StructureView } from './components/StructureView';

type Screen = 'dashboard' | 'play' | 'learn' | 'profile' | 'settings';
type ActionButton = { label: string; run: () => void; primary?: boolean; muted?: boolean };
const network = { A: ['B','C'], B: ['D'], C: ['E'], D: ['F'], E: ['F'], F: [] };
const iconMap = { stack: Layers, queue: Activity, list: GitBranch, tree: Database, graph: Network, hash: Hash, sort: Zap, search: Search };
const asText = (values: (string | number)[]) => values.map(String);
const same = (a: (string | number)[], b: (string | number)[]) => asText(a).join('|') === asText(b).join('|');
function initialLevel(level: Level) { return [...level.initial]; }
function App() {
  const [screen, setScreen] = useState<Screen>('dashboard');
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [levelId, setLevelId] = useState(levels[0].id);
  const level = useMemo(() => levels.find(item => item.id === levelId) ?? levels[0], [levelId]);
  const [values, setValues] = useState<(string | number)[]>(() => initialLevel(levels[0]));
  const [processed, setProcessed] = useState<string[]>([]);
  const [result, setResult] = useState<(string | number)[]>([]);
  const [input, setInput] = useState('');
  const [indexInput, setIndexInput] = useState('1');
  const [feedback, setFeedback] = useState('Hệ thống sẵn sàng. Hãy thực hiện nhiệm vụ.');
  const [moves, setMoves] = useState(0);
  const [errors, setErrors] = useState(0);
  const [hints, setHints] = useState(0);
  const [complete, setComplete] = useState(false);
  const [trace, setTrace] = useState<number[][]>([]);
  const [traversal, setTraversal] = useState<'preorder'|'inorder'|'postorder'>('inorder');
  const [searchMode, setSearchMode] = useState<'linear'|'binary'>('binary');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [resetToken, setResetToken] = useState(0);

  useEffect(() => saveProgress(progress), [progress]);
  useEffect(() => { if (complete) return; const startedAt = Date.now(); const timer = window.setInterval(() => setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000)), 1000); return () => window.clearInterval(timer); }, [levelId, resetToken, complete]);
  useEffect(() => {
    setValues(initialLevel(level)); setProcessed([]); setResult([]); setInput(''); setIndexInput('1');
    setFeedback('Nhiệm vụ mới đã sẵn sàng.'); setMoves(0); setErrors(0); setHints(0);
    setComplete(false); setTrace([]); setTraversal(level.id === 'z2-l7' ? 'postorder' : 'inorder'); setIndexInput(level.id === 'z2-l2' || level.id === 'z2-l4' ? '2' : '1');
  }, [levelId]);

  const completedCount = Object.keys(progress.completed).length;
  const totalStars = Object.values(progress.completed).reduce((sum, item) => sum + item.stars, 0);
  const currentIndex = levels.findIndex(item => item.id === levelId);
  const unlocked = (id: string) => { const i = levels.findIndex(item => item.id === id); return i === 0 || Boolean(progress.completed[levels[i - 1]?.id]); };
  const parMoves = level.module === 'stack' || level.module === 'queue' ? level.expected.length : level.id === 'z2-l5' ? 5 : 1;
  const calculateStars = (errorCount: number, hintCount: number, moveCount: number, seconds: number) => errorCount === 0 && hintCount === 0 && moveCount <= parMoves && seconds <= 90 ? 3 : errorCount <= 1 && hintCount <= 2 && moveCount <= parMoves + 2 && seconds <= 240 ? 2 : 1;
  const starsForRun = calculateStars(errors, hints, moves, elapsedSeconds);

  function resetLevel() {
    setValues(initialLevel(level)); setProcessed([]); setResult([]); setInput(''); setFeedback('Đã khởi động lại nhiệm vụ.');
    setMoves(0); setErrors(0); setHints(0); setComplete(false); setTrace([]); setElapsedSeconds(0); setResetToken(v => v + 1);
  }
  function recordError(message: string) { setErrors(v => v + 1); setFeedback(message); }
  function awardIfDone(output: (string | number)[], nextValues = values, nextProcessed = processed) {
    let correct = false;
    if (level.module === 'stack' || level.module === 'queue') correct = same(nextProcessed, level.expected);
    else if (level.module === 'list') correct = same(nextValues, level.expected);
    else if (level.module === 'tree' || level.module === 'graph' || level.module === 'search' || level.module === 'sort') correct = same(output, level.expected);
    else if (level.module === 'hash') correct = same([...nextValues].sort((a,b)=>Number(a)-Number(b)), [...level.expected].sort((a,b)=>Number(a)-Number(b)));
    if (correct && !complete) {
      setComplete(true);
      const earnedStars = calculateStars(errors, hints, moves + 1, elapsedSeconds);
      setProgress(previous => awardLevel(previous, level.id, earnedStars, moves + 1, errors, hints));
      setFeedback('Khôi phục thành công! Bạn đã hoàn thành nhiệm vụ.');
    }
    return correct;
  }
  function doStackQueue() {
    if (complete) return;
    if (level.module === 'stack') {
      const stack = new Stack<string | number>(); values.forEach(value => stack.push(value));
      const value = stack.pop();
      if (value === undefined) { recordError('Stack đang rỗng, không thể POP.'); return; }
      const next = stack.values; const output = [...processed, String(value)];
      setValues(next); setProcessed(output); setMoves(v => v + 1);
      setFeedback('POP ' + value + ': lấy phần tử ở đỉnh Stack. LIFO được giữ đúng.');
      awardIfDone([], next, output);
    } else {
      const queue = new Queue<string | number>(); values.forEach(value => queue.enqueue(value));
      const value = queue.dequeue();
      if (value === undefined) { recordError('Queue đang rỗng, không thể DEQUEUE.'); return; }
      const next = queue.values; const output = [...processed, String(value)];
      setValues(next); setProcessed(output); setMoves(v => v + 1);
      setFeedback('DEQUEUE ' + value + ': xử lý request đến sớm nhất. FIFO được giữ đúng.');
      awardIfDone([], next, output);
    }
  }
  function runTreeMinMax() {
    const tree = new BinarySearchTree(); values.forEach(v => tree.insert(Number(v)));
    const output = [tree.min, tree.max].filter((value): value is number => value !== undefined);
    setResult(output); setMoves(v => v + 1); setFeedback('MIN: ' + output[0] + ' · MAX: ' + output[1]); awardIfDone(output);
  }
  function runTreeTraversal() {
    const tree = new BinarySearchTree(); values.forEach(v => tree.insert(Number(v)));
    const output = traversal === 'preorder' ? tree.preorder() : traversal === 'postorder' ? tree.postorder() : tree.inorder();
    setResult(output); setMoves(v => v + 1); setFeedback(traversal.toUpperCase() + ': ' + output.join(' → ')); awardIfDone(output);
  }
  function addStackQueue() {
    if (!input.trim()) { recordError('Hãy nhập dữ liệu trước khi thêm.'); return; }
    if (level.module === 'stack') { const stack = new Stack<string | number>(); values.forEach(value => stack.push(value)); stack.push(input.trim()); setValues(stack.values); }
    else { const queue = new Queue<string | number>(); values.forEach(value => queue.enqueue(value)); queue.enqueue(input.trim()); setValues(queue.values); }
    setInput(''); setMoves(v => v + 1); setFeedback('Đã thêm ' + input.trim() + ' vào cấu trúc dữ liệu.');
  }
  function peekStackQueue() {
    if (level.module === 'stack') { const stack = new Stack<string | number>(); values.forEach(value => stack.push(value)); const top = stack.peek(); if (top === undefined) { recordError('Stack rỗng.'); return; } setFeedback('PEEK: phần tử trên đỉnh Stack là ' + top + '. Không xóa phần tử.'); }
    else { const queue = new Queue<string | number>(); values.forEach(value => queue.enqueue(value)); const front = queue.peek(); if (front === undefined) { recordError('Queue rỗng.'); return; } setFeedback('PEEK: request đầu hàng là ' + front + '. Không xóa phần tử.'); }
    setMoves(v => v + 1);
  }
  function execute() {
    if (complete) return;
    const numeric = Number(input);
    try {
      if (level.module === 'stack' || level.module === 'queue') {
        const value = input.trim();
        if (!value) { recordError('Hãy nhập dữ liệu trước.'); return; }
        const next = [...values, value]; setValues(next); setInput(''); setMoves(v=>v+1); setFeedback('Đã thêm ' + value + ' vào ' + (level.module === 'stack' ? 'đỉnh Stack.' : 'cuối Queue.')); return;
      }
      if (level.module === 'list') {
        if (level.id === 'z2-l4') {
          if (!input.trim() || !Number.isFinite(numeric)) { recordError('Giá trị node phải là số.'); return; }
          const doubly = new DoublyLinkedList<number>(); values.forEach((v,i)=>doubly.insert(i,Number(v))); doubly.insert(Number(indexInput),numeric);
          const next = doubly.values; setValues(next); setResult(doubly.reverseValues); setMoves(v=>v+1); setFeedback('Đã cập nhật next và previous. Duyệt ngược: ' + doubly.reverseValues.join(' ← ')); awardIfDone([],next); return;
        }
        const list = new LinkedList<number>(); values.forEach((v,i)=>list.insert(i,Number(v)));
        if (level.id === 'z2-l1') { if (!input.trim() || !Number.isFinite(numeric)) { recordError('Giá trị chèn phải là số.'); return; } list.insert(Number(indexInput), numeric); }
        else if (level.id === 'z2-l2') { const removed = list.remove(Number(indexInput)); if (removed === undefined) { recordError('Index không tồn tại trong Linked List.'); return; } }
        else if (level.id === 'z2-l3') list.reverse();
        const next = list.values; setValues(next); setMoves(v=>v+1); setFeedback('Liên kết node đã được cập nhật bằng thao tác trên Linked List.'); awardIfDone([], next); return;
      }
      if (level.module === 'tree') {
        const tree = new BinarySearchTree(); values.forEach(v=>tree.insert(Number(v)));
        if (level.id === 'z2-l5') {
          if (!input.trim() || !Number.isFinite(numeric)) { recordError('Khóa BST phải là số.'); return; }
          if (!tree.insert(numeric)) { recordError('Khóa đã tồn tại trong BST.'); return; }
          const next = [...values, numeric]; setValues(next); setMoves(v=>v+1); setFeedback('Đã chèn ' + numeric + ' theo quy tắc BST. Hãy tiếp tục chèn các khóa còn thiếu.'); return;
        }
        const output = traversal === 'preorder' ? tree.preorder() : traversal === 'postorder' ? tree.postorder() : tree.inorder();
        setResult(output); setMoves(v=>v+1); setFeedback(traversal.toUpperCase() + ': ' + output.join(' → ')); awardIfDone(output); return;
      }
      if (level.module === 'graph') {
        let output: string[] = [];
        if (level.id === 'z3-l2' || level.id === 'z3-l5') output = depthFirstSearch(network, 'A');
        else if (level.id === 'z3-l3') output = shortestPath(network, 'A', 'F');
        else output = bfs(network, level.id === 'z3-l4' ? 'C' : 'A');
        setResult(output); setMoves(v=>v+1); setFeedback((level.id === 'z3-l2' || level.id === 'z3-l5' ? 'DFS' : level.id === 'z3-l3' ? 'Shortest path' : 'BFS') + ': ' + output.join(' → ')); awardIfDone(output); return;
      }
      if (level.module === 'hash') {
        const table = new HashTable(10); values.forEach(v=>table.insert(Number(v)));
        if (!input.trim() || !Number.isFinite(numeric)) { recordError('Khóa hash phải là số.'); return; }
        if (level.id === 'z4-l1') { if (!table.insert(numeric)) { recordError('Khóa đã tồn tại trong bảng băm.'); return; } } else if (!table.delete(numeric)) { recordError('Không tìm thấy khóa cần xóa.'); return; }
        const next = table.values.flat(); setValues(next); setMoves(v=>v+1); setFeedback('Bucket được cập nhật bằng Separate Chaining.'); awardIfDone([], next); return;
      }
      if (level.module === 'sort') {
        const output = level.id === 'z4-l3' ? bubbleSort(values.map(Number)) : level.id === 'z4-l4' ? selectionSort(values.map(Number)) : level.id === 'z4-l5' ? mergeSort(values.map(Number)) : insertionSort(values.map(Number));
        setResult(output); setTrace(level.id === 'z4-l3' ? bubbleSortSteps(values.map(Number)).map(step=>step.values) : [values.map(Number), output]);
        setMoves(v=>v+1); setFeedback('Mảng sau sắp xếp: ' + output.join(' · ')); awardIfDone(output); return;
      }
      if (level.module === 'search') {
        if (!input.trim() || !Number.isFinite(numeric)) { recordError('Khóa tìm kiếm phải là số.'); return; }
        const found = searchMode === 'binary' ? binarySearch(values.map(Number), numeric) : linearSearch(values.map(Number), numeric);
        const output = [found]; setResult(output); setMoves(v=>v+1); setFeedback(found >= 0 ? 'Tìm thấy tại index ' + found + '.' : 'Không tìm thấy khóa.'); awardIfDone(output); return;
      }
    } catch (error) { recordError(error instanceof Error ? error.message : 'Đã xảy ra lỗi thao tác.'); }
  }
  function useHint() { if (complete) return; setHints(v=>v+1); setFeedback('GỢI Ý: ' + level.hint); }
  function openLevel(id: string) { if (!unlocked(id)) return; setLevelId(id); setScreen('play'); }
  function nextLevel() { const next = levels[currentIndex + 1]; if (next && unlocked(next.id)) setLevelId(next.id); else setScreen('dashboard'); }

  const activeModule = modules.find(item => item.id === level.module);
  const ModuleIcon = iconMap[level.module as keyof typeof iconMap] ?? Cpu;
  const actions: ActionButton[] = [];
  if (level.module === 'stack' || level.module === 'queue') actions.push({label: level.module === 'stack' ? 'POP ↓' : 'DEQUEUE ↓', run: doStackQueue, primary: true});
  if (level.module === 'list') actions.push({label: level.id === 'z2-l3' ? 'REVERSE ↔' : level.id === 'z2-l2' ? 'REMOVE NODE −' : level.id === 'z2-l4' ? 'INSERT DOUBLY NODE +' : 'INSERT NODE +', run: execute, primary: true});
  if (level.module === 'tree') actions.push({label: level.id === 'z2-l5' ? 'INSERT KEY +' : level.id === 'z2-l6' ? 'FIND MIN / MAX' : 'RUN TRAVERSAL', run: level.id === 'z2-l5' ? execute : level.id === 'z2-l6' ? runTreeMinMax : runTreeTraversal, primary: true});
  if (level.module === 'graph') actions.push({label: 'RUN GRAPH ALGORITHM', run: execute, primary: true});
  if (level.module === 'hash') actions.push({label: level.id === 'z4-l1' ? 'INSERT KEY +' : 'DELETE KEY −', run: execute, primary: true});
  if (level.module === 'sort' || level.module === 'search') actions.push({label: 'EXECUTE ALGORITHM ▶', run: execute, primary: true});

  return <div className="app-shell">
    <aside className="sidebar">
      <button className="brand" onClick={()=>setScreen('dashboard')}><span className="brand-mark"><Cpu size={21}/></span><span><b>THE LAST</b><small>ALGORITHM / DSA</small></span></button>
      <div className="side-caption">COMMAND CENTER</div>
      <button className={screen==='dashboard'||screen==='play'?'nav-item active':'nav-item'} onClick={()=>setScreen('dashboard')}><Layers size={16}/> Chiến dịch</button>
      <button className={screen==='learn'?'nav-item active':'nav-item'} onClick={()=>setScreen('learn')}><BookOpen size={16}/> Trung tâm học tập</button>
      <button className={screen==='profile'?'nav-item active':'nav-item'} onClick={()=>setScreen('profile')}><UserRound size={16}/> Hồ sơ kỹ sư</button>
      <button className={screen==='settings'?'nav-item active':'nav-item'} onClick={()=>setScreen('settings')}><Settings size={16}/> Cài đặt</button>
      <div className="sidebar-bottom"><div className="online-dot"/> SYSTEM ONLINE <small>BUILD 0.2.0 · LOCAL SAVE</small></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div><span>THE DIGITAL FRONTIER</span><b>/</b><strong>{screen==='play'?'MISSION CONTROL':screen==='learn'?'KNOWLEDGE DATABASE':screen==='profile'?'ENGINEER PROFILE':screen==='settings'?'SYSTEM SETTINGS':'DASHBOARD'}</strong></div><div className="top-user"><span><Zap size={13}/> {progress.totalXp} XP</span><span className="avatar">SE</span></div></header>
      <AnimatePresence mode="wait">
        {screen === 'dashboard' && <motion.section key="dashboard" className="page" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}}>
          <section className="hero-panel"><div className="hero-copy"><div className="eyebrow"><span className="pulse"/> SYSTEM RECOVERY INITIATIVE</div><h1>RESTORE THE<br/><em>LAST ALGORITHM.</em></h1><p>Thế giới số đang sụp đổ. Hãy vận dụng cấu trúc dữ liệu và giải thuật để khôi phục từng vùng hệ thống.</p><button className="primary-btn" onClick={()=>openLevel(levels.find(item=>unlocked(item.id))?.id ?? levels[0].id)}>TIẾP TỤC NHIỆM VỤ <ChevronRight size={15}/></button></div><div className="hero-orb"><div className="orb-ring ring-one"/><div className="orb-ring ring-two"/><div className="orb-core"><Cpu size={48}/><small>DSA_CORE</small></div><span className="orb-tag tag-a">SYS // 04</span><span className="orb-tag tag-b">ONLINE</span></div><div className="hero-foot"><span>SECTOR STATUS: <b>STABLE</b></span><span>RESTORE PROGRESS: <b>{Math.round(completedCount/levels.length*100)}%</b></span></div></section>
          <section className="metric-grid"><article className="metric-card progress-card"><div className="metric-top"><span>GLOBAL RESTORATION</span><Activity size={16}/></div><strong>{Math.round(completedCount/levels.length*100)}<small>%</small></strong><div className="progress-line"><i style={{width:(completedCount/levels.length*100)+'%'}}/></div><small>{completedCount} / {levels.length} nhiệm vụ hoàn thành</small></article><article className="metric-card"><div className="metric-top"><span>EXPERIENCE POINTS</span><Zap size={16}/></div><strong>{progress.totalXp}</strong><small>XP đã tích lũy</small></article><article className="metric-card"><div className="metric-top"><span>STARS EARNED</span><Star size={16}/></div><strong>{totalStars}<small> / {levels.length*3}</small></strong><small>Tổng số sao đạt được</small></article><article className="metric-card"><div className="metric-top"><span>OPERATIONS</span><ShieldCheck size={16}/></div><strong>{progress.operations}</strong><small>{progress.errors} lỗi · {progress.hints} gợi ý</small></article></section>
          <div className="section-heading"><div><div className="eyebrow">MISSION MAP / 04 ZONES</div><h2>CHỌN KHU VỰC <em>NHIỆM VỤ</em></h2></div><span>{completedCount}/{levels.length} CLEARED</span></div>
          <div className="zone-grid">{zones.map(zone=>{const done=zone.levels.filter(item=>progress.completed[item.id]).length;return <article className="zone-card" key={zone.id}><div className="zone-head"><span>ZONE 0{zone.id}</span><b>{done}/{zone.levels.length} CLEARED</b></div><h3>{zone.name}</h3><p>{zone.subtitle}</p><div className="zone-progress"><i style={{width:(done/zone.levels.length*100)+'%'}}/></div><div className="zone-levels">{zone.levels.map(item=>{const record=progress.completed[item.id];const locked=!unlocked(item.id);return <button key={item.id} disabled={locked} className={levelId===item.id?'level-chip selected':record?'level-chip cleared':'level-chip'} onClick={()=>openLevel(item.id)} title={item.title}>{locked?<Lock size={12}/>:record?<Check size={12}/>:<span>{item.id.split('-l')[1]}</span>}{record&&<small>{'★'.repeat(record.stars)}</small>}</button>})}</div></article>})}</div>
        </motion.section>}
        {screen === 'play' && <motion.section key="play" className="page" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}}>
          <button className="back-link" onClick={()=>setScreen('dashboard')}><ArrowLeft size={14}/> QUAY LẠI BẢN ĐỒ</button>
          <div className="play-layout"><section className="game-main"><div className="game-title"><div className="module-icon" style={{'--accent':activeModule?.color} as CSSProperties}><ModuleIcon size={22}/></div><div><div className="eyebrow">ZONE 0{level.zone} / {level.id.toUpperCase()}</div><h1>{level.title}</h1></div><span className="difficulty">{level.difficulty}</span></div><article className="mission-card"><div className="mission-label"><Sparkles size={14}/> SYSTEM ALERT / OBJECTIVE</div><h2>{level.mission}</h2><p>{level.action}</p></article><article className="workspace-card"><div className="workspace-head"><div><span>LIVE DATA STRUCTURE</span><small>ENGINE EXECUTION VIEW</small></div><button className="icon-btn" onClick={resetLevel} title="Khởi động lại"><RotateCcw size={15}/></button></div><StructureView values={values} processed={processed} label={level.module.toUpperCase()}/>{result.length>0&&<div className="result-strip"><span>ALGORITHM OUTPUT</span>{result.map((v,i)=><b key={i}>{v}</b>)}</div>}{trace.length>0&&<div className="trace-panel"><div>ALGORITHM TRACE <small>{trace.length} trạng thái</small></div><div className="trace-list">{trace.map((step,i)=><span key={i}>{i+1}. [{step.join(', ')}]</span>)}</div></div>}
              <div className="action-area">{level.module==='list'&&level.id!=='z2-l3'&&<><label>GIÁ TRỊ NODE<input value={input} onChange={e=>setInput(e.target.value)} placeholder={level.id==='z2-l4'?'4':'15'}/></label><label>VỊ TRÍ INDEX<input value={indexInput} onChange={e=>setIndexInput(e.target.value)}/></label></>}
              {(level.module==='tree'&&level.id==='z2-l5'||level.module==='hash')&&<label>KHÓA / VALUE<input value={input} onChange={e=>setInput(e.target.value)} placeholder={level.module==='hash'?'32':'20'}/></label>}
              {level.module==='tree'&&level.id==='z2-l7'&&<label>KIỂU DUYỆT<select value={traversal} onChange={e=>setTraversal(e.target.value as typeof traversal)}><option value="preorder">Preorder</option><option value="inorder">Inorder</option><option value="postorder">Postorder</option></select></label>}
              {level.module==='search'&&<><label>GIÁ TRỊ CẦN TÌM<input value={input} onChange={e=>setInput(e.target.value)} placeholder="42"/></label><label>THUẬT TOÁN<select value={searchMode} onChange={e=>setSearchMode(e.target.value as typeof searchMode)}><option value="binary">Binary Search</option><option value="linear">Linear Search</option></select></label></>}
              {level.module==='stack'||level.module==='queue'?<><label>VALUE<input value={input} onChange={e=>setInput(e.target.value)} placeholder="Nhập dữ liệu..."/></label><button className="action-btn" onClick={addStackQueue}>{level.module==='stack'?'PUSH +':'ENQUEUE +'}</button><button className="action-btn" onClick={peekStackQueue}>PEEK ◉</button><button className="action-btn primary" onClick={doStackQueue}>{level.module==='stack'?'POP ↓':'DEQUEUE ↓'}</button></>:actions.map(action=><button key={action.label} className="action-btn primary" onClick={action.run}>{action.label}</button>)}{level.module==='tree'&&level.id==='z2-l5'&&<button className="action-btn" onClick={runTreeTraversal}>INORDER VERIFY ✓</button>}
              <button className="action-btn hint-btn" onClick={useHint}><CircleHelp size={14}/> GỢI Ý</button></div>
              <div className={complete?'feedback success':'feedback'}><span>{complete?<Check size={15}/>:<Activity size={15}/>}</span>{feedback}</div>
              {complete&&<div className="complete-panel"><div><Trophy size={22}/><strong>NHIỆM VỤ HOÀN THÀNH</strong><span>{starsForRun} / 3 sao · +{50+starsForRun*25} XP</span></div><button className="primary-btn" onClick={nextLevel}>NHIỆM VỤ TIẾP THEO <ChevronRight size={15}/></button></div>}
            </article></section><aside className="game-side"><article className="side-card"><div className="side-card-head">MISSION STATUS <span className="live-pill">LIVE</span></div><div className="status-row"><span>Thao tác</span><b>{moves}</b></div><div className="status-row"><span>Lỗi</span><b>{errors}</b></div><div className="status-row"><span>Gợi ý</span><b>{hints}</b></div><div className="status-row"><span>Thời gian</span><b>{Math.floor(elapsedSeconds/60)}:{String(elapsedSeconds%60).padStart(2,'0')}</b></div><div className="star-preview">{[1,2,3].map(star=><Star key={star} size={22} fill={star<=starsForRun?'#f2c66d':'transparent'} color={star<=starsForRun?'#f2c66d':'#46516b'}/>)}</div><small className="side-note">Ít lỗi và ít gợi ý hơn sẽ nhận được nhiều sao hơn.</small></article><article className="side-card knowledge-card"><div className="side-card-head">KNOWLEDGE BASE <BookOpen size={14}/></div><h3>{level.concept}</h3><div className="complexity"><div><small>TIME COMPLEXITY</small><b>{level.time}</b></div><div><small>SPACE COMPLEXITY</small><b>{level.space}</b></div></div><div className="real-world"><small>ỨNG DỤNG THỰC TẾ</small><p>{level.application}</p></div></article><article className="side-card"><div className="side-card-head">LEVEL PROGRESSION</div><div className="mini-levels">{levels.filter(item=>item.zone===level.zone).map(item=><button key={item.id} disabled={!unlocked(item.id)} className={item.id===level.id?'current':progress.completed[item.id]?'done':''} onClick={()=>openLevel(item.id)}>{progress.completed[item.id]?<Check size={12}/>:unlocked(item.id)?item.id.split('-l')[1]:<Lock size={11}/>}</button>)}</div><small className="side-note">Hoàn thành nhiệm vụ trước để mở khóa màn tiếp theo.</small></article></aside></div>
        </motion.section>}
        {screen === 'learn' && <motion.section key="learn" className="page" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}}><div className="page-intro"><div className="eyebrow">KNOWLEDGE DATABASE</div><h1>LEARNING <em>CENTER</em></h1><p>Ôn tập nguyên lý, thao tác và độ phức tạp của các cấu trúc dữ liệu và giải thuật.</p></div><div className="learning-grid">{[{name:'Stack',tag:'LIFO',desc:'Push, Pop, Peek. Phần tử vào sau cùng được lấy ra trước.',complex:'Push / Pop: O(1)',icon:Layers},{name:'Queue',tag:'FIFO',desc:'Enqueue, Dequeue. Phần tử vào trước được xử lý trước.',complex:'Enqueue / Dequeue: O(1)',icon:Activity},{name:'Linked List',tag:'NODE + POINTER',desc:'Singly List dùng next; Doubly List có next và previous để duyệt hai chiều.',complex:'Tìm kiếm: O(n)',icon:GitBranch},{name:'Binary Search Tree',tag:'LEFT < ROOT < RIGHT',desc:'Cây tìm kiếm nhị phân hỗ trợ tìm, chèn, Min/Max và ba kiểu traversal.',complex:'Trung bình: O(log n)',icon:Database},{name:'Graph',tag:'BFS / DFS',desc:'BFS dùng Queue theo lớp; DFS đi sâu rồi quay lui.',complex:'Traversal: O(V + E)',icon:Network},{name:'Hash Table',tag:'HASH + CHAINING',desc:'Hàm băm ánh xạ khóa tới bucket; chaining xử lý collision.',complex:'Trung bình: O(1)',icon:Hash},{name:'Sorting',tag:'ORDERING',desc:'Bubble, Selection, Insertion và Merge Sort sắp xếp dữ liệu theo quy tắc khác nhau.',complex:'Merge Sort: O(n log n)',icon:Zap},{name:'Searching',tag:'FIND TARGET',desc:'Linear Search quét tuần tự; Binary Search chia đôi vùng tìm kiếm đã sắp xếp.',complex:'Binary Search: O(log n)',icon:Search}].map(item=><article className="learn-card" key={item.name}><item.icon size={20}/><div className="eyebrow">{item.tag}</div><h3>{item.name}</h3><p>{item.desc}</p><b>{item.complex}</b></article>)}</div></motion.section>}
        {screen === 'profile' && <motion.section key="profile" className="page" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}}><div className="page-intro"><div className="eyebrow">ENGINEER IDENTITY</div><h1>PLAYER <em>PROFILE</em></h1><p>Tiến trình học tập được lưu trên thiết bị hiện tại.</p></div><article className="profile-card"><div className="profile-avatar">SE</div><div><div className="eyebrow">SYSTEM ENGINEER</div><h2>Rookie Engineer</h2><p>DSA Restoration Unit</p></div><div className="profile-rank"><Trophy size={18}/> LEVEL {Math.floor(progress.totalXp/250)+1}</div></article><div className="metric-grid profile-metrics"><article className="metric-card"><span>XP</span><strong>{progress.totalXp}</strong></article><article className="metric-card"><span>LEVELS CLEARED</span><strong>{completedCount}/{levels.length}</strong></article><article className="metric-card"><span>STARS</span><strong>{totalStars}</strong></article><article className="metric-card"><span>OPERATIONS</span><strong>{progress.operations}</strong></article></div><div className="section-heading"><div><div className="eyebrow">ACHIEVEMENT LOG</div><h2>MISSION <em>RECORDS</em></h2></div></div><div className="record-list">{levels.filter(item=>progress.completed[item.id]).map(item=><div key={item.id}><span>{item.title}</span><b>{'★'.repeat(progress.completed[item.id].stars)}{'☆'.repeat(3-progress.completed[item.id].stars)}</b><small>+{progress.completed[item.id].xp} XP</small></div>)}{completedCount===0&&<p className="empty-state">Chưa có nhiệm vụ hoàn thành. Hãy bắt đầu chiến dịch!</p>}</div></motion.section>}
        {screen === 'settings' && <motion.section key="settings" className="page" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}}><div className="page-intro"><div className="eyebrow">SYSTEM CONFIGURATION</div><h1>GAME <em>SETTINGS</em></h1><p>Tùy chỉnh trải nghiệm trên thiết bị hiện tại.</p></div><article className="settings-card"><div><div><strong>Hiệu ứng âm thanh</strong><small>Chưa tích hợp trong phiên bản hiện tại.</small></div><span className="saved-label">CHƯA KHẢ DỤNG</span></div><div><div><strong>Tiến trình cục bộ</strong><small>Dữ liệu được lưu trong localStorage của trình duyệt.</small></div><span className="saved-label"><Check size={14}/> ĐANG LƯU</span></div><div><div><strong>Đặt lại tiến trình</strong><small>Xóa XP, sao và trạng thái mở khóa trên thiết bị này.</small></div><button className="danger-btn" onClick={()=>{if(window.confirm('Bạn chắc chắn muốn xóa toàn bộ tiến trình?')){setProgress(EMPTY_PROGRESS);setScreen('dashboard');resetLevel();}}}>RESET DATA</button></div></article><div className="settings-note"><ShieldCheck size={17}/> Không cần tài khoản. Tiến trình hiện chỉ đồng bộ trong trình duyệt đang sử dụng; chưa có backend hoặc đồng bộ đa thiết bị.</div></motion.section>}
      </AnimatePresence>
      <footer className="app-footer"><span>THE LAST ALGORITHM · EDUCATIONAL WEB GAME</span><span>BUILD 0.2.0 / {levels.length} MISSIONS / {zones.length} ZONES</span></footer>
    </main>
  </div>;
}
export default App;
