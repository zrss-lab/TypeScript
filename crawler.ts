import axios from 'axios';
import * as cheerio from 'cheerio';
import Database from 'better-sqlite3';
import https from 'https';
import puppeteer from 'puppeteer';

async function fetchWithPuppeteer(url: string): Promise<string> {
  console.log(`  🧭 启动浏览器...`);
  
  const browser = await puppeteer.launch({
    headless: true,
    executablePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--ignore-certificate-errors',
      '--disable-web-security',
      '--disable-gpu'
    ]
  });
  
  try {
    const page = await browser.newPage();
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    await page.setViewport({ width: 1920, height: 1080 });
    
    console.log(`  🧭 正在加载: ${url}`);
    
    await page.goto(url, { 
      waitUntil: 'networkidle2',
      timeout: 60000 
    });
    
    const html = await page.content();
    await browser.close();
    console.log(`  ✅ 页面加载成功 `);
    return html;
    
  } catch (error) {
    await browser.close();
    throw error;
  }
}

// 在你的 crawlNovel 中使用
// const html = await fetchWithPuppeteer(url);
// const $ = cheerio.load(html);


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
  firstChapterId: number;  // 新增：起始章节 ID
}

/**
 * 抓取单本小说的前 N 页（章节）
 * @param novel 小说配置 { id, name,firstChapterId }
 * @param totalPages 要抓取的总页数/章节数（这里是 10）
 */
async function crawlNovel(novel: NovelConfig, totalPages: number): Promise<void> {
  console.log(`🚀 开始抓取小说: ${novel.name} (共 ${totalPages} 页/章)`);

  let successCount = 0;
  
  for (let page = 1; page <= totalPages; page++) {
    // 最多重试 5 次
    let retries = 5;
    let success = false;
    
    while (retries > 0 && !success) {
      try {
        const chapterId = novel.firstChapterId + page - 1;
        const url = `https://www.freexs.org/106/${novel.id}/${chapterId}.html`;
        
        console.log(`  ⏳ [第 ${page} 页/章] 请求: ${url}`);
        
        const response = await fetch(url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'text/html,application/xhtml+xml'
          }
        });
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const html = await response.text();
        const $ = cheerio.load(html);
        
        const title = $('h1').first().text().trim() || `第 ${page} 章`;
        let content = '';
        $('p').each((index, element) => {
          const text = $(element).text().trim();
          if (text.length > 10 && !text.includes('第(')) {
            content += text + '\n';
          }
        });
        
        insertStmt.run({
          novelName: novel.name,
          pageNumber: page,
          chapterTitle: title,
          content: content.trim() || '无内容'
        });
        
        console.log(`  ✅ [第 ${page} 页/章] 入库成功: ${title.substring(0, 30)}...`);
        success = true;
        successCount++;
        
      } catch (error: any) {
        retries--;
        if (retries > 0) {
          console.log(`    ⏳ 重试 ${5 - retries}/5...`);
          await new Promise(resolve => setTimeout(resolve, 5000));
        } else {
          console.error(`  ❌ [第 ${page} 页/章] 抓取失败:`, error.message);
        }
      }
    }
    
    // 每页间隔 5 秒
    await new Promise(resolve => setTimeout(resolve, 5000));
  }
  
  console.log(`🎉 小说《${novel.name}》抓取完毕！成功 ${successCount}/${totalPages} 章\n`);
  
  // 每本书之间增加 10 秒休息
     console.log(`📖 小说《${novel.name}》完成，休息 10 秒...`);
     await new Promise(resolve => setTimeout(resolve, 10000));
}

// ================= 3. 主程序入口 =================
async function main() {
  // 定义 5 本小说
  const targetNovels: NovelConfig[] = [
    { id: 106545, name: '首辅养成手册',firstChapterId: 144164  },  // 根据你提供的 URL 中的 ID
    { id: 106546, name: '第二本小说' ,firstChapterId: 163625},    // 替换为实际 ID 和名称
    { id: 106547, name: '第三本小说' ,firstChapterId: 153626},
    { id: 106548, name: '第四本小说',firstChapterId: 165544},
    { id: 106549, name: '第五本小说',firstChapterId: 167435 }
  ];

  console.log('📚 小说爬虫脚本已启动，将抓取 5 本小说，每本 10 页...\n');

  for (const novel of targetNovels) {
    // 每本小说抓取 10 页/章
    await crawlNovel(novel, 10);
  }

  db.close();
  console.log('🏁 所有任务完成，数据库连接已关闭。');
}

// 运行主程序
main();