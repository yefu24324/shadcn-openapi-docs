import { createSignal, For, Show } from "solid-js";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TextField, TextFieldInput, TextFieldLabel } from "@/components/ui/text-field";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsIndicator, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Environment, EnvironmentVariable } from "./types";

interface EnvironmentManagerProps {
  environments: Environment[];
  currentEnvironment: string;
  onEnvironmentsChange: (environments: Environment[]) => void;
  onCurrentEnvironmentChange: (id: string) => void;
}

export function EnvironmentManager(props: EnvironmentManagerProps) {
  const [editingEnv, setEditingEnv] = createSignal<Environment | null>(null);
  const [showAddDialog, setShowAddDialog] = createSignal(false);

  const generateId = () => Math.random().toString(36).substr(2, 9);

  const addEnvironment = () => {
    const newEnv: Environment = {
      id: generateId(),
      name: "新环境",
      baseUrl: "",
      variables: []
    };
    setEditingEnv(newEnv);
    setShowAddDialog(true);
  };

  const editEnvironment = (env: Environment) => {
    setEditingEnv({ ...env });
    setShowAddDialog(true);
  };

  const deleteEnvironment = (id: string) => {
    const newEnvironments = props.environments.filter(env => env.id !== id);
    props.onEnvironmentsChange(newEnvironments);
    
    if (props.currentEnvironment === id && newEnvironments.length > 0) {
      props.onCurrentEnvironmentChange(newEnvironments[0].id);
    }
  };

  const saveEnvironment = () => {
    const env = editingEnv();
    if (!env) return;

    const existingIndex = props.environments.findIndex(e => e.id === env.id);
    let newEnvironments;
    
    if (existingIndex >= 0) {
      newEnvironments = [...props.environments];
      newEnvironments[existingIndex] = env;
    } else {
      newEnvironments = [...props.environments, env];
    }
    
    props.onEnvironmentsChange(newEnvironments);
    setShowAddDialog(false);
    setEditingEnv(null);
  };

  const addVariable = () => {
    const env = editingEnv();
    if (!env) return;
    
    setEditingEnv({
      ...env,
      variables: [...env.variables, { name: "", value: "" }]
    });
  };

  const updateVariable = (index: number, field: keyof EnvironmentVariable, value: string) => {
    const env = editingEnv();
    if (!env) return;
    
    const newVariables = [...env.variables];
    newVariables[index] = { ...newVariables[index], [field]: value };
    
    setEditingEnv({
      ...env,
      variables: newVariables
    });
  };

  const removeVariable = (index: number) => {
    const env = editingEnv();
    if (!env) return;
    
    setEditingEnv({
      ...env,
      variables: env.variables.filter((_, i) => i !== index)
    });
  };

  return (
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-semibold">环境管理</h3>
        <Button onClick={addEnvironment} size="sm">
          添加环境
        </Button>
      </div>

      <div class="grid gap-4">
        <For each={props.environments}>
          {(env) => (
            <Card class={env.id === props.currentEnvironment ? "ring-2 ring-primary" : ""}>
              <CardHeader>
                <div class="flex items-center justify-between">
                  <div class="space-y-1">
                    <CardTitle class="text-base">{env.name}</CardTitle>
                    <p class="text-sm text-muted-foreground font-mono">{env.baseUrl}</p>
                  </div>
                  <div class="flex gap-2">
                    <Button
                      variant={env.id === props.currentEnvironment ? "default" : "outline"}
                      size="sm"
                      onClick={() => props.onCurrentEnvironmentChange(env.id)}
                    >
                      {env.id === props.currentEnvironment ? "当前" : "切换"}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => editEnvironment(env)}>
                      编辑
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => deleteEnvironment(env.id)}
                      disabled={props.environments.length <= 1}
                    >
                      删除
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <Show when={env.variables.length > 0}>
                <CardContent>
                  <p class="text-sm text-muted-foreground mb-2">环境变量:</p>
                  <div class="space-y-1">
                    <For each={env.variables}>
                      {(variable) => (
                        <div class="text-xs font-mono bg-muted px-2 py-1 rounded">
                          {variable.name} = {variable.value}
                        </div>
                      )}
                    </For>
                  </div>
                </CardContent>
              </Show>
            </Card>
          )}
        </For>
      </div>

      {/* 编辑对话框 */}
      <Show when={showAddDialog()}>
        <div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card class="w-full max-w-2xl mx-4 max-h-[80vh] overflow-auto">
            <CardHeader>
              <CardTitle>
                {props.environments.some(e => e.id === editingEnv()?.id) ? "编辑环境" : "添加环境"}
              </CardTitle>
            </CardHeader>
            <CardContent class="space-y-4">
              <TextField value={editingEnv()?.name || ""} onChange={(value) => setEditingEnv(env => env ? {...env, name: value} : null)}>
                <TextFieldLabel>环境名称</TextFieldLabel>
                <TextFieldInput placeholder="请输入环境名称" />
              </TextField>
              
              <TextField value={editingEnv()?.baseUrl || ""} onChange={(value) => setEditingEnv(env => env ? {...env, baseUrl: value} : null)}>
                <TextFieldLabel>基础URL</TextFieldLabel>
                <TextFieldInput placeholder="https://api.example.com" />
              </TextField>

              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <h4 class="font-medium">环境变量</h4>
                  <Button variant="outline" size="sm" onClick={addVariable}>
                    添加变量
                  </Button>
                </div>
                
                <Show when={editingEnv()?.variables.length === 0}>
                  <p class="text-sm text-muted-foreground">暂无环境变量</p>
                </Show>
                
                <Show when={(editingEnv()?.variables.length || 0) > 0}>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>变量名</TableHead>
                        <TableHead>变量值</TableHead>
                        <TableHead class="w-20">操作</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <For each={editingEnv()?.variables || []}>
                        {(variable, index) => (
                          <TableRow>
                            <TableCell>
                              <TextField 
                                value={variable.name} 
                                onChange={(value) => updateVariable(index(), "name", value)}
                              >
                                <TextFieldInput placeholder="变量名" />
                              </TextField>
                            </TableCell>
                            <TableCell>
                              <TextField 
                                value={variable.value} 
                                onChange={(value) => updateVariable(index(), "value", value)}
                              >
                                <TextFieldInput placeholder="变量值" />
                              </TextField>
                            </TableCell>
                            <TableCell>
                              <Button variant="outline" size="sm" onClick={() => removeVariable(index())}>
                                删除
                              </Button>
                            </TableCell>
                          </TableRow>
                        )}
                      </For>
                    </TableBody>
                  </Table>
                </Show>
              </div>

              <div class="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => {setShowAddDialog(false); setEditingEnv(null);}}>
                  取消
                </Button>
                <Button onClick={saveEnvironment}>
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