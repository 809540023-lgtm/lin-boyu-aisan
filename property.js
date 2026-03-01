// 房源管理系統 - 基礎 CLI 工具
const fs = require('fs');
const path = require('path');

const DB_DIR = path.join(__dirname, 'database');

if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
}

class PropertyDatabase {
    constructor() {
        this.file = path.join(DB_DIR, 'properties.json');
        this.data = this.load();
    }

    load() {
        if (fs.existsSync(this.file)) {
            return JSON.parse(fs.readFileSync(this.file, 'utf-8'));
        }
        return { properties: [], lastUpdated: new Date().toISOString() };
    }

    save() {
        this.data.lastUpdated = new Date().toISOString();
        fs.writeFileSync(this.file, JSON.stringify(this.data, null, 2));
    }

    add(property) {
        const newProperty = {
            id: 'prop_' + Date.now(),
            status: 'new',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            ...property
        };
        this.data.properties.push(newProperty);
        this.save();
        return newProperty;
    }

    getAll() {
        return this.data.properties;
    }

    getStats() {
        const stats = { total: this.data.properties.length, byStatus: {}, byType: {} };
        this.data.properties.forEach(p => {
            stats.byStatus[p.status] = (stats.byStatus[p.status] || 0) + 1;
            stats.byType[p.type] = (stats.byType[p.type] || 0) + 1;
        });
        return stats;
    }
}

if (require.main === module) {
    const db = new PropertyDatabase();
    const args = process.argv.slice(2);
    
    if (args[0] === 'add') {
        const property = {};
        args.slice(1).forEach(arg => {
            const idx = arg.indexOf('=');
            if (idx > 0) {
                const key = arg.substring(0, idx);
                let value = arg.substring(idx + 1);
                if (key === 'price') value = parseInt(value);
                property[key] = value;
            }
        });
        console.log('新增房源:', db.add(property));
    } else if (args[0] === 'list') {
        console.log('所有房源:');
        db.getAll().forEach(p => {
            console.log(`- ${p.id}: ${p.address || '未設定地址'} [${p.status}] (${p.type}) ${p.price}萬`);
        });
    } else if (args[0] === 'stats') {
        console.log('統計:', db.getStats());
    } else {
        console.log('用法: node property.js add address=地址 type=類型 price=價格');
        console.log('       node property.js list');
        console.log('       node property.js stats');
    }
}

module.exports = { PropertyDatabase };
