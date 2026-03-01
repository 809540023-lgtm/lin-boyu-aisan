// 客戶管理系統
const fs = require('fs');
const path = require('path');

const DB_DIR = path.join(__dirname, 'database');
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });

class CustomerDatabase {
    constructor() {
        this.file = path.join(DB_DIR, 'customers.json');
        this.data = this.load();
    }

    load() {
        if (fs.existsSync(this.file)) return JSON.parse(fs.readFileSync(this.file, 'utf-8'));
        return { customers: [], lastUpdated: new Date().toISOString() };
    }

    save() {
        this.data.lastUpdated = new Date().toISOString();
        fs.writeFileSync(this.file, JSON.stringify(this.data, null, 2));
    }

    add(customer) {
        const newCustomer = {
            id: 'cust_' + Date.now(),
            status: 'new',
            source: 'manual',
            tags: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            ...customer
        };
        this.data.customers.push(newCustomer);
        this.save();
        return newCustomer;
    }

    getAll() { return this.data.customers; }

    getStats() {
        const stats = { total: this.data.customers.length, byStatus: {}, bySource: {} };
        this.data.customers.forEach(c => {
            stats.byStatus[c.status] = (stats.byStatus[c.status] || 0) + 1;
            stats.bySource[c.source] = (stats.bySource[c.source] || 0) + 1;
        });
        return stats;
    }
}

if (require.main === module) {
    const db = new CustomerDatabase();
    const args = process.argv.slice(2);
    
    if (args[0] === 'add') {
        const customer = {};
        args.slice(1).forEach(arg => {
            const idx = arg.indexOf('=');
            if (idx > 0) customer[arg.substring(0, idx)] = arg.substring(idx + 1);
        });
        console.log('新增客戶:', db.add(customer));
    } else if (args[0] === 'list') {
        console.log('所有客戶:');
        db.getAll().forEach(c => console.log(`- ${c.id}: ${c.name || '無名'} (${c.phone || '無電話'}) [${c.status}]`));
    } else if (args[0] === 'stats') {
        console.log('統計:', db.getStats());
    } else {
        console.log('用法: node customer.js add name=姓名 phone=電話 source=來源');
        console.log('       node customer.js list');
        console.log('       node customer.js stats');
    }
}

module.exports = { CustomerDatabase };
