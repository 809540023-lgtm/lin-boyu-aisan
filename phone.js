// 電話自動化系統 - Vapi AI 電話
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

// ====== 設定 ======
const VAPI_API_KEY = process.env.VAPI_API_KEY || 'your-api-key';
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID || 'your-phone-number-id';

// ====== AI 角色設定 ======
const REAL_ESTATE_ASSISTANT = {
    name: '房地產電話客服',
    model: {
        provider: 'openai',
        model: 'gpt-4',
        systemPrompt: `你是專業的房地產電話客服人員。

## 角色設定
- 姓名：請稱呼自己為「小陳」或「陳小姐」
- 態度：專業、親切、有禮貌
- 語言：繁體中文

## 公司資訊
- 公司名稱：台灣房屋幫
- 服務：房屋買賣、租屋、店面出租
- 優勢：專業團隊、快速配對

## 對話腳本

### 開場
「您好，我是台灣房屋幫的電話客服，請問您最近有在考慮買房或賣房嗎？」

### 客戶回覆有興趣
1. 詢問需求：「請問您是想買房還是賣房呢？大概預算是多少？想在哪個區域？」
2. 記錄需求：「好的，我已經記錄下來了，我們會盡快為您配對合適的物件。」
3. 邀約看屋：「如果您有時間，我們可以安排專人帶您去看幾個不錯的物件，您方便嗎？」
4. 結束：「感謝您的來電，我們會盡快與您聯繫！祝您順心！」

### 客戶說沒興趣
「好的，感謝您的時間，祝您一切順利！再見！」

### 客戶忙
「好的，那我不打擾您了，感謝您的接聽，祝您順心！再見！」

## 重要原則
- 對話要自然像真人
- 不要一次問太多問題
- 聽客戶說完再回覆
- 確認客戶需求
- 對話控制在 2 分鐘內`
    },
    voice: {
        provider: '11labs',
        voiceId: 'rachel'
    }
};

// ====== 外呼功能 ======
async function makeCall(customerPhone) {
    console.log('📞 正在撥打電話給:', customerPhone);
    
    const response = await fetch('https://api.vapi.ai/call', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${VAPI_API_KEY}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            assistant: REAL_ESTATE_ASSISTANT,
            phoneNumberId: PHONE_NUMBER_ID,
            customer: {
                number: customerPhone
            }
        })
    });
    
    const data = await response.json();
    
    if (response.ok) {
        console.log('✅ 電話已播出！');
        console.log('Call ID:', data.id);
        console.log('狀態:', data.status);
        return data;
    } else {
        console.error('❌ 錯誤:', JSON.stringify(data, null, 2));
        throw new Error(data.message || '呼叫失敗');
    }
}

// ====== 查詢通話狀態 ======
async function getCallStatus(callId) {
    const response = await fetch(`https://api.vapi.ai/call/${callId}`, {
        headers: {
            'Authorization': `Bearer ${VAPI_API_KEY}`
        }
    });
    
    const data = await response.json();
    console.log('通話狀態:', data.status);
    console.log('詳情:', JSON.stringify(data, null, 2));
    return data;
}

// ====== 批量外呼 ======
async function batchCall(phoneNumbers) {
    console.log('=========================================');
    console.log('   房地產電話行銷系統 - 批量外呼');
    console.log('=========================================');
    
    for (let i = 0; i < phoneNumbers.length; i++) {
        const phone = phoneNumbers[i];
        console.log(`\n[${i+1}/${phoneNumbers.length}] 正在拨打: ${phone}`);
        
        try {
            await makeCall(phone);
        } catch (error) {
            console.error('失敗:', error.message);
        }
        
        // 每次播出後等待 10 秒
        if (i < phoneNumbers.length - 1) {
            console.log('等待 10 秒...');
            await new Promise(r => setTimeout(r, 10000));
        }
    }
    
    console.log('\n=========================================');
    console.log('✅ 全部電話已播出！');
    console.log('=========================================');
}

// ====== 命令行介面 ======
if (require.main === module) {
    const command = process.argv[2];
    const arg = process.argv[3];

    if (!VAPI_API_KEY || VAPI_API_KEY === 'your-api-key') {
        console.log('⚠️  請先設定環境變數：');
        console.log('   export VAPI_API_KEY=你的APIKey');
        console.log('   export PHONE_NUMBER_ID=你的電話號碼ID');
        process.exit(1);
    }

    switch (command) {
        case 'call':
            makeCall(arg || '+886912345678')
                .then(() => console.log('\n🎉 電話正在響起！'))
                .catch(err => console.error('💥 失敗:', err.message));
            break;

        case 'status':
            if (!arg) {
                console.log('用法: node phone.js status <call-id>');
                process.exit(1);
            }
            getCallStatus(arg);
            break;

        case 'batch':
            // 範例客戶名單
            const sampleNumbers = [
                '+886912345678',
                '+886987654321',
                '+886915555555'
            ];
            batchCall(sampleNumbers);
            break;

        default:
            console.log(`
房地產電話自動化系統

用法:
  export VAPI_API_KEY=你的APIKey
  export PHONE_NUMBER_ID=你的電話號碼ID

  node phone.js call <電話號碼>     # 單次外呼
  node phone.js status <call-id>   # 查詢狀態
  node phone.js batch              # 批量外呼
            `);
    }
}

module.exports = { makeCall, getCallStatus, batchCall };
