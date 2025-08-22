import { createSignal, For, Show } from "solid-js";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { TextField, TextFieldInput, TextFieldLabel } from "@/components/ui/text-field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { RequestHeader } from "./types";

interface GlobalHeadersManagerProps {
  headers: RequestHeader[];
  onHeadersChange: (headers: RequestHeader[]) => void;
}

export function GlobalHeadersManager(props: GlobalHeadersManagerProps) {
  const [editingHeader, setEditingHeader] = createSignal<RequestHeader | null>(null);
  const [showAddDialog, setShowAddDialog] = createSignal(false);

  const addHeader = () => {
    const newHeader: RequestHeader = {
      enabled: true,
      name: "",
      value: "",
      type: "string",
      description: "",
      required: false
    };
    setEditingHeader(newHeader);
    setShowAddDialog(true);
  };

  const editHeader = (header: RequestHeader) => {
    setEditingHeader({ ...header });
    setShowAddDialog(true);
  };

  const deleteHeader = (index: number) => {
    const newHeaders = props.headers.filter((_, i) => i !== index);
    props.onHeadersChange(newHeaders);
  };

  const toggleHeader = (index: number) => {
    const newHeaders = [...props.headers];
    newHeaders[index] = { ...newHeaders[index], enabled: !newHeaders[index].enabled };
    props.onHeadersChange(newHeaders);
  };

  const saveHeader = () => {
    const header = editingHeader();
    if (!header || !header.name.trim()) return;

    const existingIndex = props.headers.findIndex(h => h.name === header.name);
    let newHeaders;
    
    if (existingIndex >= 0) {
      newHeaders = [...props.headers];
      newHeaders[existingIndex] = header;
    } else {
      newHeaders = [...props.headers, header];
    }
    
    props.onHeadersChange(newHeaders);
    setShowAddDialog(false);
    setEditingHeader(null);
  };

  const commonHeaders = [
    { name: "Authorization", description: "身份验证令牌" },
    { name: "Content-Type", description: "请求体内容类型" },
    { name: "Accept", description: "客户端接受的内容类型" },
    { name: "User-Agent", description: "用户代理" },
    { name: "X-API-Key", description: "API密钥" },
    { name: "Accept-Language", description: "客户端接受的语言" },
    { name: "Cache-Control", description: "缓存控制" }
  ];

  const insertCommonHeader = (name: string, description: string) => {
    setEditingHeader({
      enabled: true,
      name,
      value: "",
      type: "string",
      description,
      required: false
    });
    setShowAddDialog(true);
  };

  return (
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-semibold">全局请求头</h3>
        <Button onClick={addHeader} size="sm">
          添加请求头
        </Button>
      </div>

      <Show when={props.headers.length === 0}>
        <Card>
          <CardContent class="flex flex-col items-center justify-center py-8">
            <p class="text-muted-foreground mb-4">暂无全局请求头</p>
            <Button onClick={addHeader}>添加第一个请求头</Button>
          </CardContent>
        </Card>
      </Show>

      <Show when={props.headers.length > 0}>
        <Card>
          <CardHeader>
            <CardTitle class="text-base">已配置的请求头</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead class="w-16">启用</TableHead>
                  <TableHead>请求头名称</TableHead>
                  <TableHead>值</TableHead>
                  <TableHead>类型</TableHead>
                  <TableHead>说明</TableHead>
                  <TableHead class="w-32">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <For each={props.headers}>
                  {(header, index) => (
                    <TableRow>
                      <TableCell>
                        <Checkbox 
                          checked={header.enabled}
                          onChange={() => toggleHeader(index())}
                        />
                      </TableCell>
                      <TableCell>
                        <span class="font-mono text-sm">{header.name}</span>
                      </TableCell>
                      <TableCell>
                        <span class="font-mono text-sm text-muted-foreground max-w-40 truncate block">
                          {header.value || "未设置"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span class="text-sm text-muted-foreground">{header.type}</span>
                      </TableCell>
                      <TableCell>
                        <span class="text-sm text-muted-foreground">{header.description}</span>
                      </TableCell>
                      <TableCell>
                        <div class="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => editHeader(header)}>
                            编辑
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => deleteHeader(index())}>
                            删除
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </For>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </Show>

      {/* 常用请求头快捷添加 */}
      <Card>
        <CardHeader>
          <CardTitle class="text-base">常用请求头</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="grid grid-cols-2 md:grid-cols-3 gap-2">
            <For each={commonHeaders}>
              {(header) => (
                <Button
                  variant="outline"
                  size="sm"
                  class="justify-start"
                  onClick={() => insertCommonHeader(header.name, header.description)}
                  disabled={props.headers.some(h => h.name === header.name)}
                >
                  {header.name}
                </Button>
              )}
            </For>
          </div>
        </CardContent>
      </Card>

      {/* 编辑对话框 */}
      <Show when={showAddDialog()}>
        <div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card class="w-full max-w-lg mx-4">
            <CardHeader>
              <CardTitle>
                {props.headers.some(h => h.name === editingHeader()?.name) ? "编辑请求头" : "添加请求头"}
              </CardTitle>
            </CardHeader>
            <CardContent class="space-y-4">
              <TextField 
                value={editingHeader()?.name || ""} 
                onChange={(value) => setEditingHeader(h => h ? {...h, name: value} : null)}
              >
                <TextFieldLabel>请求头名称</TextFieldLabel>
                <TextFieldInput placeholder="例如: Authorization" />
              </TextField>
              
              <TextField 
                value={editingHeader()?.value || ""} 
                onChange={(value) => setEditingHeader(h => h ? {...h, value: value} : null)}
              >
                <TextFieldLabel>请求头值</TextFieldLabel>
                <TextFieldInput placeholder="例如: Bearer {{token}}" />
              </TextField>

              <div>
                <label class="text-sm font-medium">类型</label>
                <Select 
                  value={editingHeader()?.type || "string"}
                  onChange={(value) => setEditingHeader(h => h ? {...h, type: value as any} : null)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="string">字符串</SelectItem>
                    <SelectItem value="number">数字</SelectItem>
                    <SelectItem value="boolean">布尔值</SelectItem>
                    <SelectItem value="array">数组</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <TextField 
                value={editingHeader()?.description || ""} 
                onChange={(value) => setEditingHeader(h => h ? {...h, description: value} : null)}
              >
                <TextFieldLabel>说明</TextFieldLabel>
                <TextFieldInput placeholder="请求头的用途说明" />
              </TextField>

              <div class="flex items-center space-x-2">
                <Checkbox
                  id="required"
                  checked={editingHeader()?.required || false}
                  onChange={(checked) => setEditingHeader(h => h ? {...h, required: checked} : null)}
                />
                <label for="required" class="text-sm font-medium">
                  必填
                </label>
              </div>

              <div class="flex items-center space-x-2">
                <Checkbox
                  id="enabled"
                  checked={editingHeader()?.enabled !== false}
                  onChange={(checked) => setEditingHeader(h => h ? {...h, enabled: checked} : null)}
                />
                <label for="enabled" class="text-sm font-medium">
                  默认启用
                </label>
              </div>

              <div class="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => {setShowAddDialog(false); setEditingHeader(null);}}>
                  取消
                </Button>
                <Button onClick={saveHeader} disabled={!editingHeader()?.name.trim()}>
                  保存
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </Show>
    </div>
  );
}