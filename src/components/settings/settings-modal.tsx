import { createSignal, For, Show } from "solid-js";
import { v7 } from "uuid";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import { DialogHeader, DialogTitle } from "../ui/dialog";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../ui/table";
import { Tabs, TabsContent, TabsIndicator, TabsList, TabsTrigger } from "../ui/tabs";
import { TextField, TextFieldInput, TextFieldLabel } from "../ui/text-field";
import { useSettingsContext } from "./settings-context";
import type { Environment, OpenApi, RequestHeader } from "./types";

export function SettingsModal() {
  const { settings } = useSettingsContext();
  const [activeTab, setActiveTab] = createSignal<"openapi" | "variables" | "headers" | string>("openapi");

  const addEnvironment = () => {
    const newEnv: Environment = {
      baseUrl: "",
      id: v7(),
      name: "新环境",
      variables: [],
    };
    settings.environments.push(newEnv);
  };

  const removeEnvironment = (id: string) => {
    const index = settings.environments.findIndex((env) => env.id === id);
    if (index > -1) {
      settings.environments.splice(index, 1);
      if (settings.currentEnvironment === id) {
        settings.currentEnvironment = "";
      }
    }
  };

  const addVariable = (envId: string) => {
    const env = settings.environments.find((e) => e.id === envId);
    if (env) {
      env.variables.push({
        description: "",
        name: "",
        type: "string",
        value: "",
      });
    }
  };

  const removeVariable = (envId: string, index: number) => {
    const env = settings.environments.find((e) => e.id === envId);
    if (env) {
      env.variables.splice(index, 1);
    }
  };

  const addHeader = () => {
    const newHeader: RequestHeader = {
      description: "",
      enabled: true,
      name: "",
      required: false,
      type: "string",
      value: "",
    };
    settings.headers.push(newHeader);
  };

  const removeHeader = (index: number) => {
    settings.headers.splice(index, 1);
  };

  const addOpenApi = () => {
    const newOpenApi: OpenApi = {
      id: v7(),
      name: "",
      openApiUrl: "",
    };
    settings.openApis.push(newOpenApi);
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
            <Button class="w-full justify-start" onClick={() => setActiveTab("openapi")} variant={activeTab() === "openapi" ? "secondary" : "ghost"}>
              <svg class="mr-2 h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="3" />
                <path d="M12 1v6m0 6v6" />
                <path d="M21 12h-6m-6 0H3" />
              </svg>
              文档地址
            </Button>
            <Button class="w-full justify-start" onClick={() => setActiveTab("headers")} variant={activeTab() === "headers" ? "secondary" : "ghost"}>
              <svg class="mr-2 h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
              </svg>
              全局参数
            </Button>

            <div class="font-medium text-sm text-muted-foreground mt-6 mb-4">环境</div>
            <For each={settings.environments}>
              {(env) => (
                <Button class="w-full justify-start" onClick={() => setActiveTab(env.id)} variant={activeTab() === env.id ? "secondary" : "ghost"}>
                  <div class="flex items-center justify-between w-full">
                    <div class="flex items-center">
                      <div class="mr-2 h-2 w-2 bg-blue-500 rounded-full"></div>
                      <span class="truncate">{env.name}</span>
                    </div>
                  </div>
                </Button>
              )}
            </For>
            <Button class="w-full justify-start text-muted-foreground" onClick={addEnvironment} variant="ghost">
              <svg class="mr-2 h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path d="M5 12h14M12 5v14" />
              </svg>
              新建环境
            </Button>
          </div>
        </div>

        {/* 右侧内容 */}
        <div class="flex-1 pl-6">
          <Show when={activeTab() === "openapi"}>
            <div>
              <div class="flex justify-between items-center mb-4">
                <h3 class="text-lg font-medium">文档地址</h3>
                <Button onClick={addOpenApi} size="sm">
                  <svg class="mr-2 h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path d="M5 12h14M12 5v14" />
                  </svg>
                  添加文档
                </Button>
              </div>
              <div class="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableCell>文档名称</TableCell>
                      <TableCell>文档地址</TableCell>
                      <TableCell></TableCell>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <For each={settings.openApis}>
                      {(openApi) => {
                        return (
                          <TableRow>
                            <TableCell>
                              <TextField onChange={(e) => (openApi.name = e)} value={openApi.name}>
                                <TextFieldInput class="border-none" />
                              </TextField>
                            </TableCell>
                            <TableCell>
                              <TextField onChange={(e) => (openApi.openApiUrl = e)} value={openApi.openApiUrl}>
                                <TextFieldInput class="border-none" />
                              </TextField>
                            </TableCell>
                            <TableCell></TableCell>
                          </TableRow>
                        );
                      }}
                    </For>
                  </TableBody>
                </Table>
              </div>
            </div>
          </Show>

          <Show when={activeTab() === "headers"}>
            <div>
              <div class="flex justify-between items-center mb-4">
                <h3 class="text-lg font-medium">全局参数</h3>
                <Button onClick={addHeader} size="sm">
                  <svg class="mr-2 h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path d="M5 12h14M12 5v14" />
                  </svg>
                  添加参数
                </Button>
              </div>

              <Tabs onChange={() => {}} value="header">
                <TabsList>
                  <TabsTrigger value="header">Header</TabsTrigger>
                  <TabsTrigger value="cookie">Cookie</TabsTrigger>
                  <TabsTrigger value="query">Query</TabsTrigger>
                  <TabsTrigger value="body">Body</TabsTrigger>
                  <TabsIndicator />
                </TabsList>

                <TabsContent class="mt-4" value="header">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableCell></TableCell>
                        <TableCell>参数名</TableCell>
                        <TableCell>参数值</TableCell>
                        <TableCell>类型</TableCell>
                        <TableCell>说明</TableCell>
                        <TableCell></TableCell>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <For each={settings.headers}>
                        {(header) => {
                          return (
                            <TableRow>
                              <TableCell>
                                <Checkbox checked={header.enabled} />
                              </TableCell>
                              <TableCell>
                                <TextField onChange={(e) => (header.name = e)} value={header.name}>
                                  <TextFieldInput class="border-none" />
                                </TextField>
                              </TableCell>
                              <TableCell>
                                <TextField onChange={(e) => (header.value = e)} value={header.value}>
                                  <TextFieldInput class="border-none" />
                                </TextField>
                              </TableCell>
                              <TableCell>
                                <span class="text-sm text-muted-foreground">{header.type}</span>
                              </TableCell>
                              <TableCell>
                                <span class="text-sm text-muted-foreground">{header.description}</span>
                              </TableCell>
                              <TableCell></TableCell>
                            </TableRow>
                          );
                        }}
                      </For>
                    </TableBody>
                  </Table>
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
                      <Button onClick={() => addVariable(env.id)} size="sm">
                        <svg class="mr-2 h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                          <path d="M5 12h14M12 5v14" />
                        </svg>
                        添加参数
                      </Button>
                      <Button onClick={() => removeEnvironment(env.id)} size="sm" variant="destructive">
                        删除环境
                      </Button>
                    </div>
                  </div>

                  <div class="space-y-4">
                    <div class="grid grid-cols-2 gap-4">
                      <TextField>
                        <TextFieldLabel>环境名称</TextFieldLabel>
                        <TextFieldInput onInput={(e) => (env.name = e.target.value)} placeholder="输入环境名称" value={env.name} />
                      </TextField>
                      <TextField>
                        <TextFieldLabel>基础URL</TextFieldLabel>
                        <TextFieldInput onInput={(e) => (env.baseUrl = e.target.value)} placeholder="https://api.example.com" value={env.baseUrl} />
                      </TextField>
                    </div>

                    <div>
                      <h4 class="text-base font-medium mb-3">环境变量</h4>
                      <div class="border rounded-lg overflow-hidden">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableCell>参数名</TableCell>
                              <TableCell>参数值</TableCell>
                              <TableCell>类型</TableCell>
                              <TableCell>说明</TableCell>
                              <TableCell></TableCell>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            <For each={env.variables}>
                              {(variable) => {
                                return (
                                  <TableRow>
                                    <TableCell>
                                      <TextField onChange={(e) => (variable.name = e)} value={variable.name}>
                                        <TextFieldInput class="border-none" />
                                      </TextField>
                                    </TableCell>
                                    <TableCell>
                                      <TextField onChange={(e) => (variable.value = e)} value={variable.value}>
                                        <TextFieldInput class="border-none" />
                                      </TextField>
                                    </TableCell>
                                    <TableCell>
                                      <span class="text-sm text-muted-foreground">{variable.type}</span>
                                    </TableCell>
                                    <TableCell>
                                      <span class="text-sm text-muted-foreground">{variable.description}</span>
                                    </TableCell>
                                    <TableCell></TableCell>
                                  </TableRow>
                                );
                              }}
                            </For>
                          </TableBody>
                        </Table>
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
        <Button variant="outline">关闭</Button>
        <Button>保存</Button>
      </div>
    </div>
  );
}
