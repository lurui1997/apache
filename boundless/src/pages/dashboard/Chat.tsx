import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAuthStore } from '@/store/authStore';
import { useChatStore } from '@/store/chatStore';
import { availableModels, estimateTokens, calculateCost, generateAIResponse } from '@/config/models';
import {
  Send,
  Plus,
  Trash2,
  MessageSquare,
  AlertCircle,
  Bot,
  User,
  Loader2,
  Copy,
  RefreshCw,
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function Chat() {
  const { user, deductBalance } = useAuthStore();
  const {
    conversations,
    currentConversationId,
    createConversation,
    setCurrentConversation,
    addMessage,
    updateMessage,
    deleteConversation,
  } = useChatStore();

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState('kimi-2.5');
  const [showLowBalanceAlert, setShowLowBalanceAlert] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [conversationToDelete, setConversationToDelete] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const currentConversation = conversations.find(
    (conv) => conv.id === currentConversationId
  );

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [currentConversation?.messages]);

  // 检查余额
  useEffect(() => {
    if ((user?.balance || 0) < 1) {
      setShowLowBalanceAlert(true);
    }
  }, [user?.balance]);

  // 如果没有对话，创建一个
  useEffect(() => {
    if (conversations.length === 0) {
      createConversation();
    }
  }, []);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    // 检查余额
    if ((user?.balance || 0) <= 0) {
      setShowLowBalanceAlert(true);
      return;
    }

    const userMessage = {
      id: Date.now().toString(),
      role: 'user' as const,
      content: input.trim(),
      timestamp: new Date().toISOString(),
    };

    // 确保有当前对话
    let conversationId = currentConversationId;
    if (!conversationId) {
      conversationId = createConversation();
    }

    addMessage(conversationId, userMessage);
    setInput('');
    setIsLoading(true);

    // 创建AI消息占位
    const aiMessageId = (Date.now() + 1).toString();
    addMessage(conversationId, {
      id: aiMessageId,
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
    });

    try {
      // 获取对话历史
      const conversation = conversations.find((c) => c.id === conversationId);
      const messages = conversation?.messages.map((m) => ({
        role: m.role,
        content: m.content,
      })) || [{ role: 'user', content: userMessage.content }];

      // 调用AI生成回复
      let fullContent = '';
      await generateAIResponse(messages, (chunk) => {
        fullContent += chunk;
        updateMessage(conversationId!, aiMessageId, fullContent);
      });

      // 计算token消耗并扣费
      const tokens = estimateTokens(fullContent);
      const cost = calculateCost(tokens);
      
      if (!deductBalance(cost)) {
        setShowLowBalanceAlert(true);
      }
    } catch (error) {
      updateMessage(conversationId!, aiMessageId, '抱歉，发生了错误，请稍后重试。');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleDeleteConversation = (id: string) => {
    setConversationToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (conversationToDelete) {
      deleteConversation(conversationToDelete);
      setDeleteDialogOpen(false);
      setConversationToDelete(null);
    }
  };

  const handleNewConversation = () => {
    createConversation();
    inputRef.current?.focus();
  };

  const copyMessage = (content: string) => {
    navigator.clipboard.writeText(content);
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex">
      {/* 对话列表侧边栏 */}
      <div className="w-64 hidden md:flex flex-col bg-gray-900 border-r border-gray-800 rounded-l-lg">
        <div className="p-4 border-b border-gray-800">
          <Button
            onClick={handleNewConversation}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            新对话
          </Button>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-2 space-y-1">
            {conversations.map((conv) => (
              <div
                key={conv.id}
                onClick={() => setCurrentConversation(conv.id)}
                className={`group flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all ${
                  conv.id === currentConversationId
                    ? 'bg-purple-600/20 border-l-2 border-purple-500'
                    : 'hover:bg-gray-800'
                }`}
              >
                <div className="flex items-center space-x-2 overflow-hidden">
                  <MessageSquare className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <span className="text-sm text-gray-300 truncate">{conv.title}</span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="opacity-0 group-hover:opacity-100 h-6 w-6 text-gray-400 hover:text-red-400"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteConversation(conv.id);
                  }}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* 聊天区域 */}
      <div className="flex-1 flex flex-col bg-gray-900/50 rounded-r-lg">
        {/* 模型选择 */}
        <div className="p-4 border-b border-gray-800 flex items-center justify-between">
          <Select value={selectedModel} onValueChange={setSelectedModel}>
            <SelectTrigger className="w-48 bg-gray-800 border-gray-700 text-white">
              <SelectValue placeholder="选择模型" />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-700">
              {availableModels.map((model) => (
                <SelectItem
                  key={model.id}
                  value={model.id}
                  className="text-white hover:bg-gray-700"
                >
                  {model.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="text-sm text-gray-400">
            余额: <span className="text-purple-400">¥{user?.balance.toFixed(2)}</span>
          </div>
        </div>

        {/* 余额不足警告 */}
        {showLowBalanceAlert && (
          <Alert className="m-4 bg-yellow-500/10 border-yellow-500/30">
            <AlertCircle className="w-4 h-4 text-yellow-400" />
            <AlertDescription className="text-yellow-200">
              余额不足，请充值后再使用。{' '}
              <Button
                variant="link"
                className="text-yellow-400 hover:text-yellow-300 p-0 h-auto"
                onClick={() => window.location.href = '/dashboard/recharge'}
              >
                去充值
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* 消息列表 */}
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            {currentConversation?.messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mb-4">
                  <Bot className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  开始新的对话
                </h3>
                <p className="text-gray-400 max-w-md">
                  输入你的问题，我会尽力帮助你。每次对话会按token消耗计费。
                </p>
              </div>
            ) : (
              currentConversation?.messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[80%] group ${
                      message.role === 'user'
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-800 text-gray-100'
                    } rounded-lg p-4`}
                  >
                    <div className="flex items-center space-x-2 mb-2">
                      {message.role === 'user' ? (
                        <User className="w-4 h-4" />
                      ) : (
                        <Bot className="w-4 h-4 text-purple-400" />
                      )}
                      <span className="text-xs opacity-70">
                        {new Date(message.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="prose prose-invert max-w-none">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {message.content}
                      </ReactMarkdown>
                    </div>
                    {message.role === 'assistant' && message.content && (
                      <div className="flex items-center space-x-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-gray-400 hover:text-white"
                          onClick={() => copyMessage(message.content)}
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-gray-400 hover:text-white"
                          onClick={() => {
                            // 重新生成逻辑
                          }}
                        >
                          <RefreshCw className="w-3 h-3" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* 输入区域 */}
        <div className="p-4 border-t border-gray-800">
          <div className="flex items-center space-x-2">
            <Input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="输入消息..."
              disabled={isLoading || (user?.balance || 0) <= 0}
              className="flex-1 bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-purple-500"
            />
            <Button
              onClick={handleSend}
              disabled={!input.trim() || isLoading || (user?.balance || 0) <= 0}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </div>
          <p className="text-xs text-gray-500 mt-2 text-center">
            按 Enter 发送，按 Shift + Enter 换行
          </p>
        </div>
      </div>

      {/* 删除确认对话框 */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="bg-gray-900 border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-white">删除对话</DialogTitle>
            <DialogDescription className="text-gray-400">
              确定要删除这个对话吗？此操作无法撤销。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              className="border-gray-600 text-gray-300 hover:bg-gray-800"
            >
              取消
            </Button>
            <Button
              onClick={confirmDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
