import axios from 'axios';
import * as cheerio from 'cheerio';
import Database from 'better-sqlite3';

// ================= 1. 数据库配置与初始化 =================
// 使用 SQLite，数据会直接保存在当前目录的 novels.db 文件中
const db = new Database('novels.db');

// 初始化数据库表结构
db.exec(`
  CREATE TABLE IF NOT EXISTS novels (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    novel_name TEXT NOT NULL,
    page_number INTEGER NOT NULL,
    chapter_title TEXT,
    content TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// 定义插入数据的预编译语句，提高批量写入性能
const insertStmt = db.prepare(`
  INSERT INTO novels (novel_name, page_number, chapter_title, content) 
  VALUES (@novelName, @pageNumber, @chapterTitle, @content)
`);

// ================= 2. 核心抓取逻辑 =================
interface NovelConfig {
  id: number;
  name: string;
}

async function crawlNovel(novel: NovelConfig, totalPages: number): Promise<void> {
  console.log(`🚀 开始抓取小说: ${novel.name} (共 ${totalPages} 页)`);

  for (let page = 1; page <= totalPages; page++) {
    try {
      // ⚠️ 注意：请替换为你实际要抓取的目标网站 URL 规则
      const url = `https://example-novel-site.com/novel/${novel.id}/page/${page}`;
      
      console.log(`  ⏳ 正在请求: ${url} ...`);
      
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        timeout: 10000 // 设置10秒超时，防止卡死
      });

      // 使用 cheerio 解析 HTML
      const $ = cheerio.load(response.data);
      
      // ⚠️ 注意：请根据目标网站的实际 DOM 结构修改 CSS 选择器
      const title = $('.chapter-title').text().trim();
      const content = $('.chapter-content').text().trim();

      if (title || content) {
        // 将抓取到的数据写入数据库
        insertStmt.run({
          novelName: novel.name,
          pageNumber: page,
          chapterTitle: title || '无标题',
          content: content || '无内容'
        });
        console.log(`  ✅ [第 ${page} 页] 抓取并入库成功: ${title}`);
      } else {
        console.warn(`  ⚠️ [第 ${page} 页] 未匹配到有效内容，可能是页面结构不同或已到底部。`);
      }

      // 礼貌爬取：每页间隔 1 秒，防止触发目标网站的反爬机制或封禁 IP
      await new Promise(resolve => setTimeout(resolve, 1000));

    } catch (error: any) {
      console.error(`  ❌ [第 ${page} 页] 抓取失败:`, error.message);
    }
  }
  console.log(`🎉 小说《${novel.name}》抓取完毕！\n`);
}

// ================= 3. 主程序入口 =================
async function main() {
  // 定义要抓取的 5 本小说
  const targetNovels: NovelConfig[] = [
    { id: 1001, name: '第一本测试小说' },
    { id: 1002, name: '第二本测试小说' },
    { id: 1003, name: '第三本测试小说' },
    { id: 1004, name: '第四本测试小说' },
    { id: 1005, name: '第五本测试小说' },
  ];

  console.log('📚 小说爬虫脚本已启动，即将开始批量抓取...\n');

  for (const novel of targetNovels) {
    // 每本小说抓取 10 页
    await crawlNovel(novel, 10);
  }

  // 关闭数据库连接
  db.close();
  console.log('🏁 所有任务完成，数据库连接已关闭。你可以打开 novels.db 查看数据。');
}

// 运行主程序
main();