// 行销自动化系统 - 贴文生成与排程
const fs = require('fs');
const path = require('path');

const DB_DIR = path.join(__dirname, '..', 'database');

if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
}

// ====== 贴文模板 ======
const POST_TEMPLATES = {
    卖房: [
        '🏠 全新上市！{地址}\n\n{特色}\n\n💰 开价：{价格}万\n\n📞 欢迎洽询！',
        '🌟 好消息！{地址} 房屋出售中！\n\n✅ {优点1}\n✅ {优点2}\n✅ {优点3}\n\n💎 售价仅 {价格} 万！\n\n快来参观！',
    ],
    买房: [
        '🔍 寻找理想中的家？\n\n我们在 {区域} 有优质物件！\n\n✓ {优点1}\n✓ {优点2}\n✓ {优点3}\n\n立即联系看房！',
    ],
    出租: [
        '🏢 出租资讯\n\n📍 位置：{地址}\n🏠 格局：{格局}\n💵 租金：{租金}/月\n\n✅ 立即入住',
    ],
    开场: [
        '🎉 您好！\n\n我们是台湾房屋帮\n专业房产服务\n买卖/租屋/店面\n\n有需要随时联系！',
    ],
};

// ====== 生成贴文 ======
function generatePost(type, data = {}) {
    const templates = POST_TEMPLATES[type] || POST_TEMPLATES['开场'];
    const template = templates[Math.floor(Math.random() * templates.length)];
    
    let post = template;
    Object.keys(data).forEach(key => {
        post = post.replace(new RegExp(`{${key}}`, 'g'), data[key]);
    });
    
    return post;
}

// ====== 贴文排程 ======
class PostScheduler {
    constructor() {
        this.file = path.join(DB_DIR, 'posts.json');
        this.data = this.load();
    }

    load() {
        if (fs.existsSync(this.file)) {
            return JSON.parse(fs.readFileSync(this.file, 'utf-8'));
        }
        return { posts: [], lastId: 0 };
    }

    save() {
        fs.writeFileSync(this.file, JSON.stringify(this.data, null, 2));
    }

    // 新增贴文
    add(post) {
        this.data.lastId++;
        const newPost = {
            id: this.data.lastId,
            ...post,
            status: 'pending', // pending, published, failed
            scheduledAt: post.scheduledAt || new Date().toISOString(),
            createdAt: new Date().toISOString()
        };
        this.data.posts.push(newPost);
        this.save();
        return newPost;
    }

    // 取得待发布贴文
    getPending() {
        return this.data.posts.filter(p => p.status === 'pending');
    }

    // 更新状态
    updateStatus(id, status) {
        const post = this.data.posts.find(p => p.id === id);
        if (post) {
            post.status = status;
            this.save();
        }
        return post;
    }

    // 列出所有贴文
    list() {
        return this.data.posts.sort((a, b) => 
            new Date(b.createdAt) - new Date(a.createdAt)
        );
    }
}

// ====== 命令行介面 ======
if (require.main === module) {
    const scheduler = new PostScheduler();
    const command = process.argv[2];
    const args = process.argv.slice(3);

    switch (command) {
        case 'add':
            // 用法: node marketing.js add --type "卖房" --content "内容"
            const post = { type: '开场', content: '', platform: 'LINE' };
            args.forEach(arg => {
                const [key, ...valueParts] = arg.replace('--', '').split(' ');
                if (key && valueParts.length > 0) {
                    if (key === 'type') {
                        post.type = valueParts[0];
                    } else if (key === 'platform') {
                        post.platform = valueParts[0];
                    } else {
                        post.content += valueParts.join(' ') + ' ';
                    }
                }
            });
            
            if (!post.content) {
                post.content = generatePost(post.type, {
                    地址: '台北市信义区',
                    特色: '3房2厅、电梯大厦',
                    价格: '1880',
                    区域: '台北市',
                    优点1: '交通便利',
                    优点2: '学区优良',
                    优点3: '生活机能佳',
                    格局: '3房2厅',
                    租金: '25000'
                });
            }
            
            console.log('新增贴文:', scheduler.add(post));
            break;

        case 'generate':
            const type = args[0] || '开场';
            const data = {};
            args.slice(1).forEach(arg => {
                const [key, ...valueParts] = arg.split('=');
                if (key && valueParts.length > 0) {
                    data[key] = valueParts.join('=');
                }
            });
            console.log('生成的贴文:');
            console.log(generatePost(type, data));
            break;

        case 'list':
            console.log('所有贴文:');
            scheduler.list().forEach(p => {
                console.log(`- [${p.status}] ${p.type}: ${p.content.substring(0, 50)}...`);
            });
            break;

        case 'pending':
            console.log('待发布贴文:');
            scheduler.getPending().forEach(p => {
                console.log(`- ${p.id}: ${p.content.substring(0, 50)}...`);
            });
            break;

        default:
            console.log(`
行销自动化系统

用法:
  node marketing.js generate 卖房 地址=台北市 价格=1880
  node marketing.js add --type 卖房
  node marketing.js list
  node marketing.js pending
            `);
    }
}

module.exports = { generatePost, PostScheduler };
