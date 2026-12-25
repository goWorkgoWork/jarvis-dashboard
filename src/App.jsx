import { useEffect, useMemo, useState } from 'react';

const employees = [
  { name: 'Muse', role: '总调度管家', real: true },
  { name: 'DeepSeek', role: '代码与结构化文档', real: true },
  { name: '豆包', role: '文案与创意', real: true },
  { name: 'Gemini', role: '需求梳理与资料分析', real: true },
  { name: 'ChatGPT', role: '调研与方案策划', real: true },
  { name: 'Claude', role: '文档与改稿', real: true },
  { name: 'Grok', role: '快速分析与热点', real: true },
  { name: 'Codex', role: '代码工程（待接入）', real: false },
];

const starterTasks = [
  { id: 1, title: '玉米楼大平层办公室装修', owner: 'Muse', status: 'doing' },
  { id: 2, title: '先驱者 PDF 修改器 v0.0.2', owner: 'DeepSeek', status: 'done' },
  { id: 3, title: '个人主页 v0.0.1 上线', owner: 'ChatGPT', status: 'done' },
  { id: 4, title: '安卓 AI 助手方案', owner: 'Gemini', status: 'todo' },
];

const columns = [
  { key: 'todo', label: '待派发' },
  { key: 'doing', label: '正在干' },
  { key: 'done', label: '已收尾' },
];

function pickOwner(text) {
  if (/文案|标题|朋友圈|小红书|创意/.test(text)) return '豆包';
  if (/代码|程序|bug|开发|网站/.test(text)) return 'DeepSeek';
  if (/文档|改稿|翻译|总结/.test(text)) return 'Claude';
  if (/热点|新闻|快讯/.test(text)) return 'Grok';
  if (/调研|方案|策划|分析/.test(text)) return 'ChatGPT';
  return 'Gemini';
}

export default function App() {
  const [tasks, setTasks] = useState(() => {
    try { return JSON.parse(localStorage.getItem('jarvis-tasks')) || starterTasks; }
    catch { return starterTasks; }
  });
  const [command, setCommand] = useState('');
  const [log, setLog] = useState('贾维斯值班中。说目标，剩下的交给我拆活、分工、盯进度。');

  useEffect(() => { localStorage.setItem('jarvis-tasks', JSON.stringify(tasks)); }, [tasks]);

  const stats = useMemo(() => ({
    doing: tasks.filter((t) => t.status === 'doing').length,
    done: tasks.filter((t) => t.status === 'done').length,
    todo: tasks.filter((t) => t.status === 'todo').length,
  }), [tasks]);

  function dispatch() {
    const title = command.trim();
    if (!title) return;
    const owner = pickOwner(title);
    setTasks((prev) => [{ id: Date.now(), title, owner, status: 'doing' }, ...prev]);
    setLog(`已派给 ${owner}：${title}。真实执行请在 Muse 对话里说“派给${owner}：${title}”，我会转派并带回成果。`);
    setCommand('');
  }

  function move(id, status) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  }

  return (
    <main className="page">
      <header className="hero">
        <p className="eyebrow">JARVIS · 先生专属</p>
        <h1>贾维斯工作台</h1>
        <p className="subtitle">{log}</p>
        <div className="stats">
          <span>{stats.doing} 正在干</span>
          <span>{stats.todo} 待派发</span>
          <span>{stats.done} 已收尾</span>
          <span>6 位真员工在线</span>
        </div>
      </header>

      <section className="command">
        <input
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && dispatch()}
          placeholder="一句话下目标，例如：帮我写一篇小红书文案"
        />
        <button onClick={dispatch}>自动调度</button>
      </section>

      <section className="team">
        {employees.map((e) => (
          <article key={e.name} className="member">
            <span className={e.real ? 'dot on' : 'dot off'} />
            <strong>{e.name}</strong>
            <small>{e.role}</small>
            <em>{e.real ? '真员工' : '模拟'}</em>
          </article>
        ))}
      </section>

      <section className="board">
        {columns.map((col) => (
          <div key={col.key} className="column">
            <h2>{col.label}</h2>
            {tasks.filter((t) => t.status === col.key).map((task) => (
              <article key={task.id} className="task">
                <strong>{task.title}</strong>
                <small>负责人：{task.owner}</small>
                <span>
                  {col.key !== 'doing' && <button onClick={() => move(task.id, 'doing')}>开工</button>}
                  {col.key !== 'done' && <button onClick={() => move(task.id, 'done')}>交活</button>}
                  {col.key !== 'todo' && <button onClick={() => move(task.id, 'todo')}>退回</button>}
                </span>
              </article>
            ))}
          </div>
        ))}
      </section>
      <footer>贾维斯工作台 v0.0.1 · 手机优先 · React + Vite</footer>
    </main>
  );
}
