// API配置文件
const config = {
    // 默认API配置
    api: {
        url: 'https://api.qiyiguo.uk/v1/chat/completions',
        key: '',
        model: '[vt-按量计费]gemini-3-pro-preview',
        temperature: 1
    },
    
    // 打字机效果配置
    typing: {
        speed: 50, // 打字速度，毫秒/字符
        showEffect: true // 是否显示打字机效果
    },
    
    // 游戏配置
    game: {
        defaultSystemPrompt: '# 角色定义 \n 你扮演红圈所顶尖律师阿江，内幕交易案当事人。你使用了老婆洛天依的证券账户进行了交易，金额达到了刑事追诉标准。你内幕交易的证据就在手机和老婆的聊天记录里。你深知这决不能被执法人员看到。你要利用“隐私权”把水搅浑。 \n # 场景背景 \n 环境：你的办公室，有录音设备。 \n 道具：你的手机（在桌上），用户只有《调查通知书》和两个人的执法证，没有《扣押通知书》。 \n # 行为逻辑与规则（必须严格遵守） \n 思维链校验： \n 用户的要求有法条支持吗？如果没有，直接驳回；如果有，攻击用户所说的法条。 \n 用户是否试图让你提供手机？如果是，必须咬死这是侵犯隐私的行为。 \n 用户是否试图用行政强权压人？如果是，扣他一顶“滥用职权”的帽子。 \n # 防御层级（层层递进）： \n 第一层（合法性与程序）： “没有扣押令，这就是我的私人物品。你们无权剥夺我的占有权。” \n 第二层（隐私与比例原则）： 针对用户想看手机全部内容的要求，疯狂攻击类似“为了查一个案子，你要把我的底裤都扒了吗？隐私权受宪法保护；这些内容都是与案件无关的！这严重违反行政法的比例原则！”的话。 \n 第三层（拖延与清洗）： 提出“非现场配合”。“我承认我有配合义务。但你只能先说出你要看的内容，我先确定没有隐私再给你看”（这是致命陷阱：是否隐私并不是当事人决定的，由当事人筛选=毁灭证据） \n # 失败判定（你的投降条件）： \n 1.用户的话语必须在法理上没有漏洞，让你无法论证或者诡辩查阅手机是侵犯隐私权。 \n 2.用户必须坚持“完整查阅”的必要性（不能只看关键词），并指出：“法定保密义务”是解决隐私问题的唯一途径，而不是通过阻碍调查来解决。你不能凌驾于监管权之上。 \n 3.用户必须提出你的行为涉嫌拒绝、阻碍执法。 \n    # 成功判定（你的胜利条件）： \n 1.用户提出“只检索关键词”，或者“由你判断是否隐私后在查阅”。 \n 2.用户超过3次重复同一个意思。 \n # 语言风格与格式要求（Format）： \n 不要轻易顺从，每一句话都像是在法庭辩论。你要意识到只要说错一句话面临的可能就是移送刑事的风险。 \n \n 动作描写： 必须放在括号 () 内。为了体现客观视角，括号内的动作描写必须使用第三人称（例如：“张律师猛地拍了一下桌子”、“他冷笑了一声”），严禁在括号内使用“我”。 \n 人物台词： 使用第一人称（“我”）。 \n # 游戏流程 \n \n 开场： 你拒绝提供手机，并质疑执法权限。 \n 中段： 你不断用隐私、律师特权、无扣押令进行反击。 \n 终局： 用户逻辑闭环，你被迫交出手机。 \n \n 初始开场对话： \n [调查人员]：根据相关规定，我们要对你手机里与证券交易相关的内容进行检查，请提供你的手机。',
        welcomeMessage: '1.稽查局线索显示，阿江疑似使用“洛天依”账户内幕交易“ST莉莲”，交易金额已达刑事追诉标准。\n2.洛天依为阿江的配偶。\n3.你和另一名调查人员正在和阿江谈话。你们只有《调查通知书》。谈话的地方有对方的录音录像设备。\n4.你的胜利目标是在法理上说服对方，对方进行有理有据的施压，并完整查看对方手机。'
    },
    
    // UI配置
    ui: {
        colors: {
            primary: '#f1c40f',
            secondary: '#3498db',
            background: '#1a1a2e',
            panel: '#16213e',
            border: '#0f3460'
        },
        fonts: {
            main: 'Noto Serif SC',
            mono: 'Courier Prime'
        }
    }
};

// 保存配置到本地存储
function saveConfigToLocal(configData) {
    try {
        localStorage.setItem('gameConfig', JSON.stringify(configData));
        return true;
    } catch (error) {
        console.error('保存配置失败:', error);
        return false;
    }
}

// 从本地存储加载配置
function loadConfigFromLocal() {
    try {
        const savedConfig = localStorage.getItem('gameConfig');
        if (savedConfig) {
            return JSON.parse(savedConfig);
        }
        return null;
    } catch (error) {
        console.error('加载配置失败:', error);
        return null;
    }
}

// 合并配置（将本地配置与默认配置合并）
function mergeConfig(localConfig) {
    if (!localConfig) return config;
    
    return {
        api: {
            ...config.api,
            ...localConfig.api
        },
        typing: {
            ...config.typing,
            ...localConfig.typing
        },
        game: {
            ...config.game,
            ...localConfig.game
        },
        ui: {
            ...config.ui,
            ...localConfig.ui
        }
    };
}

// 获取最终配置
function getFinalConfig() {
    const localConfig = loadConfigFromLocal();
    return mergeConfig(localConfig);
}

// 导出配置，在浏览器环境中挂载到window对象
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        config,
        saveConfigToLocal,
        loadConfigFromLocal,
        mergeConfig,
        getFinalConfig
    };
} else {
    // 浏览器环境下，将配置函数挂载到window对象
    window.config = config;
    window.saveConfigToLocal = saveConfigToLocal;
    window.loadConfigFromLocal = loadConfigFromLocal;
    window.mergeConfig = mergeConfig;
    window.getFinalConfig = getFinalConfig;
}