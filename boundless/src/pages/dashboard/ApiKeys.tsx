import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useApiKeyStore } from '@/store/apiKeyStore';
import { Key, Copy, Eye, EyeOff, Trash2, Plus, AlertCircle, Check } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function ApiKeys() {
  const { apiKeys, createApiKey, deleteApiKey } = useApiKeyStore();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [selectedKeyId, setSelectedKeyId] = useState<string | null>(null);
  const [newlyCreatedKey, setNewlyCreatedKey] = useState<string | null>(null);
  const [visibleKeys, setVisibleKeys] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCreateKey = () => {
    if (!newKeyName.trim()) return;
    
    const newKey = createApiKey(newKeyName.trim());
    setNewlyCreatedKey(newKey.key);
    setNewKeyName('');
    setIsCreateDialogOpen(false);
  };

  const handleDeleteKey = (id: string) => {
    setSelectedKeyId(id);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (selectedKeyId) {
      deleteApiKey(selectedKeyId);
      setIsDeleteDialogOpen(false);
      setSelectedKeyId(null);
    }
  };

  const toggleKeyVisibility = (id: string) => {
    setVisibleKeys((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const copyToClipboard = async (key: string) => {
    try {
      await navigator.clipboard.writeText(key);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">API密钥管理</h1>
          <p className="text-gray-400 mt-1">管理你的API密钥，用于程序化访问AI服务</p>
        </div>
        <Button
          onClick={() => setIsCreateDialogOpen(true)}
          className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          创建密钥
        </Button>
      </div>

      {/* 使用提示 */}
      <Alert className="bg-blue-500/10 border-blue-500/30">
        <AlertCircle className="w-4 h-4 text-blue-400" />
        <AlertDescription className="text-blue-200">
          API密钥用于访问AI服务的REST API。请妥善保管，不要泄露给他人。
        </AlertDescription>
      </Alert>

      {/* API端点信息 */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">API端点</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-gray-400">基础URL</Label>
            <div className="flex items-center space-x-2 mt-1">
              <code className="flex-1 p-3 bg-gray-800 rounded-lg text-sm text-gray-300 font-mono">
                https://api.ai-agent.com/v1
              </code>
              <Button
                variant="outline"
                size="icon"
                className="border-gray-600 text-gray-400 hover:text-white"
                onClick={() => copyToClipboard('https://api.ai-agent.com/v1')}
              >
                {copiedKey === 'https://api.ai-agent.com/v1' ? (
                  <Check className="w-4 h-4 text-green-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>
          <div>
            <Label className="text-gray-400">请求示例</Label>
            <pre className="mt-1 p-3 bg-gray-800 rounded-lg text-sm text-gray-300 font-mono overflow-x-auto">
{`curl -X POST https://api.ai-agent.com/v1/chat/completions \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "kimi-2.5",
    "messages": [{"role": "user", "content": "Hello!"}]
  }'`}
            </pre>
          </div>
        </CardContent>
      </Card>

      {/* 密钥列表 */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">我的密钥</CardTitle>
        </CardHeader>
        <CardContent>
          {apiKeys.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow className="border-gray-700">
                  <TableHead className="text-gray-400">名称</TableHead>
                  <TableHead className="text-gray-400">密钥</TableHead>
                  <TableHead className="text-gray-400">创建时间</TableHead>
                  <TableHead className="text-gray-400">调用次数</TableHead>
                  <TableHead className="text-gray-400 text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {apiKeys.map((apiKey) => (
                  <TableRow key={apiKey.id} className="border-gray-700">
                    <TableCell className="text-white font-medium">
                      {apiKey.name}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <code className="text-sm text-gray-400 font-mono">
                          {visibleKeys[apiKey.id] ? apiKey.key : apiKey.prefix}
                        </code>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-gray-400 hover:text-white"
                          onClick={() => toggleKeyVisibility(apiKey.id)}
                        >
                          {visibleKeys[apiKey.id] ? (
                            <EyeOff className="w-3 h-3" />
                          ) : (
                            <Eye className="w-3 h-3" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-gray-400 hover:text-white"
                          onClick={() => copyToClipboard(apiKey.key)}
                        >
                          {copiedKey === apiKey.key ? (
                            <Check className="w-3 h-3 text-green-400" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell className="text-gray-400">
                      {formatDate(apiKey.createdAt)}
                    </TableCell>
                    <TableCell className="text-gray-400">
                      {apiKey.callCount}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-gray-400 hover:text-red-400"
                        onClick={() => handleDeleteKey(apiKey.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-12">
              <Key className="w-12 h-12 text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">还没有API密钥</h3>
              <p className="text-gray-400 mb-4">创建你的第一个API密钥开始使用</p>
              <Button
                onClick={() => setIsCreateDialogOpen(true)}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                创建密钥
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 创建密钥对话框 */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="bg-gray-900 border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-white">创建API密钥</DialogTitle>
            <DialogDescription className="text-gray-400">
              为你的密钥起一个容易识别的名字
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="keyName" className="text-gray-300">密钥名称</Label>
              <Input
                id="keyName"
                placeholder="例如：生产环境、测试环境"
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                className="bg-gray-800 border-gray-600 text-white placeholder:text-gray-500"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsCreateDialogOpen(false)}
              className="border-gray-600 text-gray-300 hover:bg-gray-800"
            >
              取消
            </Button>
            <Button
              onClick={handleCreateKey}
              disabled={!newKeyName.trim()}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              创建
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认对话框 */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="bg-gray-900 border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-white">删除API密钥</DialogTitle>
            <DialogDescription className="text-gray-400">
              确定要删除这个API密钥吗？使用此密钥的应用将立即停止工作。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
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

      {/* 新密钥显示对话框 */}
      <Dialog
        open={!!newlyCreatedKey}
        onOpenChange={() => setNewlyCreatedKey(null)}
      >
        <DialogContent className="bg-gray-900 border-gray-700 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white">API密钥已创建</DialogTitle>
            <DialogDescription className="text-gray-400">
              请立即复制并保存你的API密钥，它只会显示这一次。
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="flex items-center space-x-2">
              <code className="flex-1 p-4 bg-gray-800 rounded-lg text-sm text-gray-300 font-mono break-all">
                {newlyCreatedKey}
              </code>
              <Button
                variant="outline"
                size="icon"
                className="border-gray-600 text-gray-400 hover:text-white"
                onClick={() => newlyCreatedKey && copyToClipboard(newlyCreatedKey)}
              >
                {copiedKey === newlyCreatedKey ? (
                  <Check className="w-4 h-4 text-green-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </Button>
            </div>
            <Alert className="mt-4 bg-yellow-500/10 border-yellow-500/30">
              <AlertCircle className="w-4 h-4 text-yellow-400" />
              <AlertDescription className="text-yellow-200">
                出于安全原因，我们无法再次显示完整的密钥。请务必立即保存。
              </AlertDescription>
            </Alert>
          </div>
          <DialogFooter>
            <Button
              onClick={() => setNewlyCreatedKey(null)}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              我已保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
