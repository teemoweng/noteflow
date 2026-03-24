import { v4 as uuidv4 } from 'uuid'
import { db } from './index'
import type { Note, Folder } from '../types'

export async function seedDemoData() {
  const count = await db.notes.count()
  if (count > 0) return // Already seeded

  const now = Date.now()

  const folders: Folder[] = [
    { id: uuidv4(), name: 'Work', parentId: null, color: '#6366f1', icon: '💼', createdAt: now, order: 0 },
    { id: uuidv4(), name: 'Personal', parentId: null, color: '#10b981', icon: '🏠', createdAt: now, order: 1 },
    { id: uuidv4(), name: 'Ideas', parentId: null, color: '#f59e0b', icon: '💡', createdAt: now, order: 2 },
  ]
  await db.folders.bulkAdd(folders)

  const notes: Note[] = [
    {
      id: uuidv4(),
      title: '欢迎使用 NoteFlow',
      content: `<h1>欢迎使用 NoteFlow ✨</h1><p>NoteFlow 是一款美观、强大且易用的笔记应用。以下是一些快速上手的提示：</p><h2>核心功能</h2><ul><li>📝 富文本编辑器，支持 Markdown 语法</li><li>📁 文件夹与标签组织系统</li><li>🔍 全文模糊搜索（<code>⌘K</code> 快速打开）</li><li>📌 固定与收藏重要笔记</li><li>🌙 浅色 / 深色 / 跟随系统主题</li></ul><h2>快捷键</h2><ul><li><code>⌘N</code> — 新建笔记</li><li><code>⌘K</code> — 搜索笔记</li><li><code>⌘B</code> — 粗体</li><li><code>⌘I</code> — 斜体</li></ul><blockquote>拖拽侧边栏分隔线可以调整面板宽度，体验更舒适的布局。</blockquote>`,
      plainText: '欢迎使用 NoteFlow NoteFlow 是一款美观、强大且易用的笔记应用。',
      folderId: null,
      tags: ['getting-started', 'welcome'],
      isPinned: true,
      isFavorite: false,
      createdAt: now - 1000 * 60 * 5,
      updatedAt: now - 1000 * 60 * 5,
      wordCount: 80,
    },
    {
      id: uuidv4(),
      title: 'Q2 产品规划',
      content: `<h2>Q2 产品路线图</h2><p>本季度重点推进以下功能：</p><ul data-type="taskList"><li data-checked="true"><label><input type="checkbox" checked="checked"></label><div>完成核心编辑器开发</div></li><li data-checked="true"><label><input type="checkbox" checked="checked"></label><div>实现本地数据持久化</div></li><li data-checked="false"><label><input type="checkbox"></label><div>接入 AI 写作辅助模块</div></li><li data-checked="false"><label><input type="checkbox"></label><div>优化搜索性能</div></li><li data-checked="false"><label><input type="checkbox"></label><div>上线移动端适配</div></li></ul><h3>技术选型</h3><table><tbody><tr><th>模块</th><th>技术栈</th><th>状态</th></tr><tr><td>编辑器</td><td>TipTap</td><td>✅ 已完成</td></tr><tr><td>状态管理</td><td>Zustand</td><td>✅ 已完成</td></tr><tr><td>本地存储</td><td>Dexie / IndexedDB</td><td>✅ 已完成</td></tr><tr><td>AI 功能</td><td>Claude API</td><td>🚧 进行中</td></tr></tbody></table>`,
      plainText: 'Q2 产品规划 本季度重点推进以下功能',
      folderId: folders[0].id,
      tags: ['work', 'planning', 'product'],
      isPinned: false,
      isFavorite: true,
      createdAt: now - 1000 * 60 * 60 * 2,
      updatedAt: now - 1000 * 60 * 30,
      wordCount: 120,
    },
    {
      id: uuidv4(),
      title: '代码片段收藏',
      content: `<h2>常用代码片段</h2><h3>React Custom Hook</h3><pre><code class="language-typescript">function useDebounce&lt;T&gt;(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)
    return () => clearTimeout(handler)
  }, [value, delay])

  return debouncedValue
}</code></pre><h3>CSS 渐变文字</h3><pre><code class="language-css">.gradient-text {
  background: linear-gradient(135deg, #6366f1, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}</code></pre>`,
      plainText: '代码片段收藏 常用代码片段 React Custom Hook',
      folderId: folders[0].id,
      tags: ['code', 'react', 'typescript'],
      isPinned: false,
      isFavorite: false,
      createdAt: now - 1000 * 60 * 60 * 24,
      updatedAt: now - 1000 * 60 * 60 * 3,
      wordCount: 80,
    },
    {
      id: uuidv4(),
      title: '旅行清单 — 京都',
      content: `<h2>京都旅行清单 🍁</h2><p><strong>出发日期：</strong>2026年4月5日</p><h3>必去景点</h3><ul><li>嵐山竹林</li><li>金阁寺</li><li>伏见稻荷大社</li><li>祗園 白川</li><li>二条城</li></ul><h3>美食推荐</h3><ul><li>锦市场 — 京都厨房，各种腌渍物和小吃</li><li>豆腐料理 — 南禅寺附近</li><li><mark>一兰拉面</mark> — 必吃</li></ul><h3>打包清单</h3><ul data-type="taskList"><li data-checked="true"><label><input type="checkbox" checked="checked"></label><div>护照</div></li><li data-checked="true"><label><input type="checkbox" checked="checked"></label><div>JR Pass 预订</div></li><li data-checked="false"><label><input type="checkbox"></label><div>换日元</div></li><li data-checked="false"><label><input type="checkbox"></label><div>准备随身翻译器</div></li></ul>`,
      plainText: '旅行清单 京都 嵐山竹林 金阁寺',
      folderId: folders[1].id,
      tags: ['travel', 'japan', 'personal'],
      isPinned: false,
      isFavorite: true,
      createdAt: now - 1000 * 60 * 60 * 24 * 3,
      updatedAt: now - 1000 * 60 * 60 * 24,
      wordCount: 150,
    },
    {
      id: uuidv4(),
      title: 'AI 笔记应用商业模式思考',
      content: `<h2>AI 笔记应用 — 商业模式探索</h2><p>核心问题：如何在用户价值和商业可持续之间找到平衡？</p><h3>Freemium 分层设计</h3><p><strong>免费层</strong>（获取用户）</p><ul><li>最多 50 篇笔记</li><li>基础编辑功能</li><li>3 个文件夹</li><li>AI 功能：每月 20 次</li></ul><p><strong>Pro 层</strong> ¥68/月</p><ul><li>无限笔记 &amp; 文件夹</li><li>AI 无限使用</li><li>版本历史（90天）</li><li>优先客服支持</li></ul><blockquote>关键洞察：AI 功能应该是 Pro 的核心差异化，而不仅仅是辅助功能。</blockquote>`,
      plainText: 'AI 笔记应用商业模式思考 Freemium 分层设计',
      folderId: folders[2].id,
      tags: ['ideas', 'business', 'ai'],
      isPinned: false,
      isFavorite: false,
      createdAt: now - 1000 * 60 * 60 * 24 * 5,
      updatedAt: now - 1000 * 60 * 60 * 24 * 2,
      wordCount: 180,
    },
  ]
  await db.notes.bulkAdd(notes)
}
