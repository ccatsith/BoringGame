// 全局变量
let isTyping = false;
let typingSpeed = 50;
let showTypingEffect = true;
let dialogueHistory = [];
let isLoading = false;
let gameStarted = false;
const MAX_DIALOGUE_ROUNDS = 20;

// DOM元素
const dialogueContainer = document.getElementById('dialogue');
const messageForm = document.getElementById('messageForm');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const configBtn = document.getElementById('configBtn');
const apiConfig = document.getElementById('apiConfig');
const apiConfigForm = document.getElementById('apiConfigForm');
const apiKeyInput = document.getElementById('apiKeyInput');
const apiUrlInput = document.getElementById('apiUrlInput');
const saveApiKeyBtn = document.getElementById('saveApiKeyBtn');
const clearApiKeyBtn = document.getElementById('clearApiKeyBtn');
const startSection = document.getElementById('startSection');

// 初始化函数
function init() {
    loadConfig();
    checkApiKeyStatus();
    messageForm.addEventListener('submit', handleSubmit);
    configBtn.addEventListener('click', showConfigPanel);
    apiConfigForm.addEventListener('submit', handleSaveApiKey);
    clearApiKeyBtn.addEventListener('click', handleClearApiKey);
    sendBtn.textContent = '开始';
}

// 检查API Key状态
function checkApiKeyStatus() {
    const finalConfig = getFinalConfig();
    if (finalConfig.api.key) {
        apiConfig.style.display = 'none';
        startSection.style.display = 'block';
        addAiMessage(finalConfig.game.welcomeMessage, '背景');
    } else {
        apiConfig.style.display = 'block';
        startSection.style.display = 'none';
    }
}

// 处理保存API Key
function handleSaveApiKey(e) {
    e.preventDefault();
    
    const apiKey = apiKeyInput.value.trim();
    const apiUrl = apiUrlInput.value.trim();
    
    if (!apiKey) {
        alert('请输入API Key');
        return;
    }
    
    // 保存到本地存储
    const localConfig = {
        api: {
            key: apiKey,
            ...(apiUrl && { url: apiUrl })
        }
    };
    
    saveConfigToLocal(localConfig);
    
    // 重新加载配置
    loadConfig();
    
    // 更新界面
    checkApiKeyStatus();
    
    alert('API Key保存成功');
}

// 处理清除API Key
function handleClearApiKey() {
    if (confirm('确定要清除已保存的API Key吗？')) {
        // 清除本地存储中的API配置
        localStorage.removeItem('gameConfig');
        
        // 清空输入框
        apiKeyInput.value = '';
        apiUrlInput.value = '';
        
        // 重新加载配置
        loadConfig();
        
        // 更新界面
        checkApiKeyStatus();
        
        alert('API Key已清除');
    }
}

// 显示配置面板
function showConfigPanel() {
    // 获取当前保存的配置
    const finalConfig = getFinalConfig();
    
    // 填充输入框
    apiKeyInput.value = finalConfig.api.key || '';
    apiUrlInput.value = finalConfig.api.url !== config.api.url ? finalConfig.api.url : '';
    
    // 显示配置面板
    apiConfig.style.display = 'block';
    startSection.style.display = 'none';
}

function handleSubmit(e) {
    e.preventDefault();
    
    if (isLoading) return;
    
    if (!gameStarted) {
        gameStarted = true;
        sendBtn.textContent = '发送';
        const startMessage = '根据相关法规，我们要对你和证券交易有关的手机进行检查，请提供相应的手机';
        addUserMessage(startMessage);
        getAIResponse(startMessage);
        return;
    }
    
    const message = userInput.value.trim();
    if (!message) return;
    
    addUserMessage(message);
    userInput.value = '';
    getAIResponse(message);
}

// 添加用户消息
function addUserMessage(content) {
    const messageDiv = createMessageDiv('user', '你', content);
    dialogueContainer.appendChild(messageDiv);
    
    // 保存到对话历史
    dialogueHistory.push({
        role: 'user',
        content: content
    });
    
    // 限制对话历史长度，保留最近20轮对话
    limitDialogueHistory();
    
    // 滚动到底部
    scrollToBottom();
}

// 添加AI消息
function addAiMessage(content, senderName = '阿江律师') {
    const messageDiv = createMessageDiv('ai', senderName, '');
    const contentDiv = messageDiv.querySelector('.message-content');
    dialogueContainer.appendChild(messageDiv);
    
    // 保存到对话历史
    dialogueHistory.push({
        role: 'assistant',
        content: content
    });
    
    // 滚动到底部
    scrollToBottom();
    
    // 使用打字机效果显示消息
    if (showTypingEffect) {
        typewriterEffect(content, contentDiv);
    } else {
        // 将换行符转换为<br>标签
        contentDiv.innerHTML = content.replace(/\n/g, '<br>');
    }
}

// 创建消息Div
function createMessageDiv(role, roleName, content) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}-message`;
    
    messageDiv.innerHTML = `
        <div class="message-role">${roleName}</div>
        <div class="message-content">${content}</div>
    `;
    
    return messageDiv;
}

// 打字机效果
function typewriterEffect(text, element) {
    isTyping = true;
    let index = 0;
    element.innerHTML = '';
    
    // 添加打字光标
    const cursor = document.createElement('span');
    cursor.className = 'typing-cursor';
    element.appendChild(cursor);
    
    // 逐字显示文字
    const typingInterval = setInterval(() => {
        if (index < text.length) {
            let char = text.charAt(index);
            if (char === '\n') {
                // 处理换行符，创建<br>元素
                const br = document.createElement('br');
                element.insertBefore(br, cursor);
            } else {
                // 插入普通字符
                element.insertBefore(document.createTextNode(char), cursor);
            }
            index++;
            scrollToBottom();
        } else {
            // 打字完成，移除光标
            clearInterval(typingInterval);
            cursor.remove();
            isTyping = false;
        }
    }, typingSpeed);
}

// 滚动到底部
function scrollToBottom() {
    dialogueContainer.scrollTop = dialogueContainer.scrollHeight;
}

// 限制对话历史长度，保留最近20轮对话
function limitDialogueHistory() {
    const maxMessages = MAX_DIALOGUE_ROUNDS * 2;
    if (dialogueHistory.length > maxMessages) {
        dialogueHistory = dialogueHistory.slice(-maxMessages);
    }
}

// 清空对话
function clearDialogue() {
    dialogueContainer.innerHTML = '';
    dialogueHistory = [];
}

// 获取AI响应
async function getAIResponse(userMessage) {
    isLoading = true;
    sendBtn.disabled = true;
    sendBtn.textContent = '发送中...';
    
    try {
        // 获取最终配置
        const finalConfig = getFinalConfig();
        
        // 构建请求体
        const requestBody = {
            model: finalConfig.api.model,
            messages: [
                { role: 'system', content: finalConfig.game.defaultSystemPrompt },
                ...dialogueHistory
            ],
            temperature: finalConfig.api.temperature,
            stream: false
        };
        
        // 发送API请求
        const response = await fetch(finalConfig.api.url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${finalConfig.api.key}`
            },
            body: JSON.stringify(requestBody)
        });
        
        if (!response.ok) {
            throw new Error(`API请求失败: ${response.status} ${response.statusText}`);
        }
        
        const data = await response.json();
        const aiResponse = data.choices[0].message.content;
        
        // 添加AI消息
        addAiMessage(aiResponse);
        
    } catch (error) {
        console.error('API请求错误:', error);
        addAiMessage(`抱歉，出现了错误：${error.message}`);
    } finally {
        isLoading = false;
        sendBtn.disabled = false;
        sendBtn.textContent = '发送';
    }
}

// 加载配置
function loadConfig() {
    // 获取最终配置，包括默认配置和本地存储的配置
    const finalConfig = getFinalConfig();
    
    // 更新全局变量
    typingSpeed = finalConfig.typing.speed;
    showTypingEffect = finalConfig.typing.showEffect;
}

// 生成随机整数
function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 模拟AI响应（用于测试）
function simulateAIResponse(userMessage) {
    // 模拟加载延迟
    setTimeout(() => {
        const responses = [
            '你做出了一个勇敢的选择！前方的道路充满了未知...',
            '这个决定可能会改变一切。请继续前进...',
            '你的智慧将引导你走向胜利。接下来你会怎么做？',
            '危险正在逼近，但机遇也随之而来。请谨慎选择...',
            '你发现了一个隐藏的线索！这可能会帮助你解开谜题...'
        ];
        
        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        addAiMessage(randomResponse);
        
        isLoading = false;
        sendBtn.disabled = false;
        sendBtn.textContent = '发送';
    }, 1500);
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', init);

// 导出函数（用于调试）
window.debug = {
    addAiMessage: addAiMessage,
    addUserMessage: addUserMessage,
    clearDialogue: clearDialogue
};