import type { Model } from '@/types';

export const availableModels: Model[] = [
  {
    id: 'kimi-2.5',
    name: 'Kimi 2.5',
    description: 'Moonshot AI最新大模型，强大的理解和生成能力',
    pricePer1K: 0.002, // 每1000 tokens 0.002元
    maxTokens: 8192,
    available: true,
  },
];

// 计算token消耗费用
export const calculateCost = (tokens: number): number => {
  const model = availableModels[0];
  return (tokens / 1000) * model.pricePer1K;
};

// 估算token数量 (简化算法)
export const estimateTokens = (text: string): number => {
  // 中文字符按1个token，英文按单词计算
  const chineseChars = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
  const englishWords = text.split(/\s+/).filter(w => /^[a-zA-Z]+$/.test(w)).length;
  const otherChars = text.length - chineseChars - englishWords;
  
  return Math.ceil(chineseChars + englishWords * 0.75 + otherChars * 0.5);
};

// 模拟AI回复生成
export const generateAIResponse = async (
  messages: { role: string; content: string }[],
  onChunk: (chunk: string) => void
): Promise<{ content: string; tokens: number }> => {
  // 这里模拟AI回复，实际项目中需要调用真实的AI API
  const lastMessage = messages[messages.length - 1];
  const userMessage = lastMessage?.content || '';
  
  // 模拟回复内容
  const responses: Record<string, string> = {
    '你好': '你好！很高兴为你服务。有什么我可以帮助你的吗？',
    'hello': 'Hello! How can I help you today?',
    '帮助': '我可以帮你回答问题、写文章、编程、翻译等。请告诉我你需要什么帮助。',
    '价格': '我们的定价非常灵活：入门版29元/10万tokens，专业版99元/50万tokens，企业版299元/200万tokens。',
    'API': '我们提供简单的REST API，你可以通过API密钥进行调用。详细信息请查看API文档页面。',
  };
  
  // 查找匹配的关键词
  let response = responses['帮助']; // 默认回复
  for (const [key, value] of Object.entries(responses)) {
    if (userMessage.includes(key)) {
      response = value;
      break;
    }
  }
  
  // 如果没有匹配，生成通用回复
  if (response === responses['帮助'] && userMessage.length > 10) {
    response = `我理解你的问题："${userMessage.slice(0, 30)}..."\n\n这是一个很好的问题。作为AI助手，我可以帮助你分析和解决这个问题。请提供更多细节，以便我给出更准确的回答。`;
  }
  
  // 模拟流式输出
  const chars = response.split('');
  let fullContent = '';
  
  for (const char of chars) {
    await new Promise((resolve) => setTimeout(resolve, 30));
    fullContent += char;
    onChunk(char);
  }
  
  const tokens = estimateTokens(fullContent);
  return { content: fullContent, tokens };
};
