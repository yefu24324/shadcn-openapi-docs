import { createSignal, For, Show } from "solid-js";
import { Button } from "../ui/button";
import { DialogHeader, DialogTitle } from "../ui/dialog";
import { TextField, TextFieldInput, TextFieldLabel } from "../ui/text-field";
import { Tabs, TabsContent, TabsList, TabsTrigger, TabsIndicator } from "../ui/tabs";
import { Switch, SwitchControl, SwitchThumb, SwitchInput } from "../ui/switch";
import { useSettingsContext } from "./settings-context";
import type { Environment, EnvironmentVariable, RequestHeader } from "./types";

export function SettingsModal() {
  const { settings } = useSettingsContext();
  const [activeTab, setActiveTab] = createSignal("environments");

  const addEnvironment = () => {
    const newEnv: Environment = {
      id: Date.now().toString(),
      name: "新环境",
      baseUrl: "",
      variables: []
    };
    settings.environments.push(newEnv);
  };

  const removeEnvironment = (id: string) => {
    const index = settings.environments.findIndex(env => env.id === id);
    if (index > -1) {
      settings.environments.splice(index, 1);
      if (settings.currentEnvironment === id) {
        settings.currentEnvironment = "";
      }
    }
  };

  const addVariable = (envId: string) => {
    const env = settings.environments.find(e => e.id === envId);
    if (env) {
      env.variables.push({
        name: "",
        value: ""
      });
    }
  };

  const removeVariable = (envId: string, index: number) => {
    const env = settings.environments.find(e => e.id === envId);
    if (env) {
      env.variables.splice(index, 1);
    }
  };

  const addHeader = () => {
    const newHeader: RequestHeader = {
      enabled: true,
      name: "",
      value: "",
      type: "string",
      description: "",
      required: false
    };
    settings.headers.push(newHeader);
  };

  const removeHeader = (index: number) => {
    settings.headers.splice(index, 1);
  };

  return (
    <div class="w-full">
      <DialogHeader>
        <DialogTitle>环境管理</DialogTitle>
      </DialogHeader>
      
      <div class="flex h-[600px] mt-4">
        {/* 左侧导航 */}
        <div class="w-64 border-r pr-4">
          <div class="space-y-2">
            <div class="font-medium text-sm text-muted-foreground mb-4">全局</div>
            <Button
              variant={activeTab() === "variables" ? "secondary" : "ghost"}
              class="w-full justify-start"
              onClick={() => setActiveTab("variables")}
            >
              <svg class="mr-2 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="3"/>
                <path d="M12 1v6m0 6v6"/>
                <path d="M21 12h-6m-6 0H3"/>
              </svg>
              全局变量
            </Button>
            <Button
              variant={activeTab() === "headers" ? "secondary" : "ghost"}
              class="w-full justify-start"
              onClick={() => setActiveTab("headers")}
            >
              <svg class="mr-2 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>
              </svg>
              全局参数
            </Button>
            
            <div class="font-medium text-sm text-muted-foreground mt-6 mb-4">环境</div>
            <For each={settings.environments}>
              {(env) => (
                <Button
                  variant={activeTab() === env.id ? "secondary" : "ghost"}
                  class="w-full justify-start"
                  onClick={() => setActiveTab(env.id)}
                >
                  <div class="flex items-center justify-between w-full">
                    <div class="flex items-center">
                      <div class="mr-2 h-2 w-2 bg-blue-500 rounded-full"></div>
                      <span class="truncate">{env.name}</span>
                    </div>
                  </div>
                </Button>
              )}
            </For>
            <Button
              variant="ghost"
              class="w-full justify-start text-muted-foreground"
              onClick={addEnvironment}
            >
              <svg class="mr-2 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M5 12h14M12 5v14"/>
              </svg>
              新建环境
            </Button>
          </div>
        </div>

        {/* 右侧内容 */}
        <div class="flex-1 pl-6">
          <Show when={activeTab() === "variables"}>
            <div>
              <div class="flex justify-between items-center mb-4">
                <h3 class="text-lg font-medium">全局变量</h3>
                <Button size="sm" onClick={addHeader}>
                  <svg class="mr-2 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M5 12h14M12 5v14"/>
                  </svg>
                  添加变量
                </Button>
              </div>
              <div class="space-y-4">
                <For each={settings.headers}>
                  {(header, index) => (
                    <div class="border rounded-lg p-4 space-y-3">
                      <div class="flex items-center justify-between">
                        <div class="flex items-center space-x-2">
                          <Switch
                            checked={header.enabled}
                            onChange={(checked) => header.enabled = checked}
                          >
                            <SwitchInput />
                            <SwitchControl>
                              <SwitchThumb />
                            </SwitchControl>
                          </Switch>
                          <span class="text-sm">启用</span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeHeader(index())}
                        >
                          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14z"/>
                          </svg>
                        </Button>
                      </div>
                      <div class="grid grid-cols-2 gap-4">
                        <TextField>
                          <TextFieldLabel>参数名称</TextFieldLabel>
                          <TextFieldInput
                            value={header.name}
                            onInput={(e) => header.name = e.target.value}
                            placeholder="输入参数名称"
                          />
                        </TextField>
                        <TextField>
                          <TextFieldLabel>类型</TextFieldLabel>
                          <select
                            class="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none"
                            value={header.type}
                            onChange={(e) => header.type = e.target.value as any}
                          >
                            <option value="string">string</option>
                            <option value="number">number</option>
                            <option value="boolean">boolean</option>
                            <option value="array">array</option>
                          </select>
                        </TextField>
                      </div>
                      <TextField>
                        <TextFieldLabel>默认值</TextFieldLabel>
                        <TextFieldInput
                          value={header.value}
                          onInput={(e) => header.value = e.target.value}
                          placeholder="输入默认值"
                        />
                      </TextField>
                      <TextField>
                        <TextFieldLabel>说明</TextFieldLabel>
                        <TextFieldInput
                          value={header.description}
                          onInput={(e) => header.description = e.target.value}
                          placeholder="输入参数说明"
                        />
                      </TextField>
                      <div class="flex items-center space-x-2">
                        <Switch
                          checked={header.required}
                          onChange={(checked) => header.required = checked}
                        >
                          <SwitchInput />
                          <SwitchControl>
                            <SwitchThumb />
                          </SwitchControl>
                        </Switch>
                        <span class="text-sm">必填</span>
                      </div>
                    </div>
                  )}
                </For>
              </div>
            </div>
          </Show>

          <Show when={activeTab() === "headers"}>
            <div>
              <div class="flex justify-between items-center mb-4">
                <h3 class="text-lg font-medium">全局参数</h3>
                <Button size="sm" onClick={addHeader}>
                  <svg class="mr-2 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M5 12h14M12 5v14"/>
                  </svg>
                  添加参数
                </Button>
              </div>
              
              <Tabs value="header" onChange={() => {}}>
                <TabsList>
                  <TabsTrigger value="header">Header</TabsTrigger>
                  <TabsTrigger value="cookie">Cookie</TabsTrigger>
                  <TabsTrigger value="query">Query</TabsTrigger>
                  <TabsTrigger value="body">Body</TabsTrigger>
                  <TabsIndicator />
                </TabsList>
                
                <TabsContent value="header" class="mt-4">
                  <div class="space-y-4">
                    <For each={settings.headers}>
                      {(header, index) => (
                        <div class="border rounded-lg p-4 space-y-3">
                          <div class="flex items-center justify-between">
                            <div class="flex items-center space-x-2">
                              <Switch
                                checked={header.enabled}
                                onChange={(checked) => header.enabled = checked}
                              >
                                <SwitchInput />
                                <SwitchControl>
                                  <SwitchThumb />
                                </SwitchControl>
                              </Switch>
                              <span class="text-sm">启用</span>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeHeader(index())}
                            >
                              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14z"/>
                              </svg>
                            </Button>
                          </div>
                          <div class="grid grid-cols-2 gap-4">
                            <TextField>
                              <TextFieldLabel>参数名称 <span class="text-red-500">*</span></TextFieldLabel>
                              <TextFieldInput
                                value={header.name}
                                onInput={(e) => header.name = e.target.value}
                                placeholder="Authorization"
                              />
                            </TextField>
                            <TextField>
                              <TextFieldLabel>类型 <span class="text-red-500">*</span></TextFieldLabel>
                              <select
                                class="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none"
                                value={header.type}
                                onChange={(e) => header.type = e.target.value as any}
                              >
                                <option value="string">string</option>
                                <option value="number">number</option>
                                <option value="boolean">boolean</option>
                                <option value="array">array</option>
                              </select>
                            </TextField>
                          </div>
                          <TextField>
                            <TextFieldLabel>默认值</TextFieldLabel>
                            <TextFieldInput
                              value={header.value}
                              onInput={(e) => header.value = e.target.value}
                              placeholder="Bearer {{token}}"
                            />
                          </TextField>
                          <div class="grid grid-cols-2 gap-4">
                            <div class="flex items-center space-x-2">
                              <Switch
                                checked={header.required}
                                onChange={(checked) => header.required = checked}
                              />
                              <span class="text-sm">默认启用</span>
                            </div>
                          </div>
                          <TextField>
                            <TextFieldLabel>说明</TextFieldLabel>
                            <TextFieldInput
                              value={header.description}
                              onInput={(e) => header.description = e.target.value}
                              placeholder="输入参数说明"
                            />
                          </TextField>
                        </div>
                      )}
                    </For>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </Show>

          <For each={settings.environments}>
            {(env) => (
              <Show when={activeTab() === env.id}>
                <div>
                  <div class="flex justify-between items-center mb-4">
                    <h3 class="text-lg font-medium">{env.name}</h3>
                    <div class="space-x-2">
                      <Button size="sm" onClick={() => addVariable(env.id)}>
                        <svg class="mr-2 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M5 12h14M12 5v14"/>
                        </svg>
                        添加参数
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => removeEnvironment(env.id)}
                      >
                        删除环境
                      </Button>
                    </div>
                  </div>
                  
                  <div class="space-y-4">
                    <div class="grid grid-cols-2 gap-4">
                      <TextField>
                        <TextFieldLabel>环境名称</TextFieldLabel>
                        <TextFieldInput
                          value={env.name}
                          onInput={(e) => env.name = e.target.value}
                          placeholder="输入环境名称"
                        />
                      </TextField>
                      <TextField>
                        <TextFieldLabel>基础URL</TextFieldLabel>
                        <TextFieldInput
                          value={env.baseUrl}
                          onInput={(e) => env.baseUrl = e.target.value}
                          placeholder="https://api.example.com"
                        />
                      </TextField>
                    </div>
                    
                    <div>
                      <h4 class="text-base font-medium mb-3">环境变量</h4>
                      <div class="space-y-3">
                        <For each={env.variables}>
                          {(variable, index) => (
                            <div class="grid grid-cols-2 gap-4 items-end">
                              <TextField>
                                <TextFieldLabel>变量名</TextFieldLabel>
                                <TextFieldInput
                                  value={variable.name}
                                  onInput={(e) => variable.name = e.target.value}
                                  placeholder="变量名"
                                />
                              </TextField>
                              <div class="flex gap-2">
                                <TextField class="flex-1">
                                  <TextFieldLabel>变量值</TextFieldLabel>
                                  <TextFieldInput
                                    value={variable.value}
                                    onInput={(e) => variable.value = e.target.value}
                                    placeholder="变量值"
                                  />
                                </TextField>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  class="h-9"
                                  onClick={() => removeVariable(env.id, index())}
                                >
                                  <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14z"/>
                                  </svg>
                                </Button>
                              </div>
                            </div>
                          )}
                        </For>
                      </div>
                    </div>
                  </div>
                </div>
              </Show>
            )}
          </For>
        </div>
      </div>
      
      <div class="flex justify-end space-x-2 mt-6 pt-4 border-t">
        <Button variant="outline">
          关闭
        </Button>
        <Button>
          保存
        </Button>
      </div>
    </div>
  );
}