import { createSignal, onMount } from "solid-js";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsIndicator, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { EnvironmentManager } from "./environment-manager";
import { GlobalHeadersManager } from "./global-headers-manager";
import { loadSettings, saveSettings, clearSettings } from "./storage";
import type { ISettings } from "./types";

export function SettingsPage() {
  const [settings, setSettings] = createSignal<ISettings>(loadSettings());
  const [activeTab, setActiveTab] = createSignal<"environments" | "headers" | "general">("environments");

  // 自动保存设置
  const updateSettings = (newSettings: ISettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
  };

  const updateEnvironments = (environments: typeof settings.environments) => {
    updateSettings({
      ...settings(),
      environments
    });
  };

  const updateCurrentEnvironment = (currentEnvironment: string) => {
    updateSettings({
      ...settings(),
      currentEnvironment
    });
  };

  const updateHeaders = (headers: typeof settings.headers) => {
    updateSettings({
      ...settings(),
      headers
    });
  };

  const resetSettings = () => {
    if (confirm("确定要重置所有设置吗？这将清除所有环境和请求头配置。")) {
      clearSettings();
      setSettings(loadSettings());
    }
  };

  const exportSettings = () => {
    const dataStr = JSON.stringify(settings(), null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement("a");
    link.href = url;
    link.download = "openapi-docs-settings.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const importSettings = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const importedSettings = JSON.parse(e.target?.result as string);
          updateSettings(importedSettings);
          alert("设置导入成功！");
        } catch (error) {
          alert("导入失败：文件格式不正确");
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  onMount(() => {
    // 页面加载时确保有默认设置
    const currentSettings = loadSettings();
    setSettings(currentSettings);
  });

  return (
    <div class="container mx-auto py-6 space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold">系统设置</h1>
          <p class="text-muted-foreground">管理API测试环境和全局配置</p>
        </div>
        
        <div class="flex gap-2">
          <Button variant="outline" onClick={exportSettings}>
            导出设置
          </Button>
          <Button variant="outline" onClick={importSettings}>
            导入设置
          </Button>
        </div>
      </div>

      <Tabs value={activeTab()} onChange={setActiveTab} class="w-full">
        <TabsList class="grid w-full grid-cols-3">
          <TabsTrigger value="environments">环境管理</TabsTrigger>
          <TabsTrigger value="headers">全局请求头</TabsTrigger>
          <TabsTrigger value="general">通用设置</TabsTrigger>
          <TabsIndicator />
        </TabsList>

        <TabsContent value="environments" class="mt-6">
          <EnvironmentManager
            environments={settings().environments}
            currentEnvironment={settings().currentEnvironment}
            onEnvironmentsChange={updateEnvironments}
            onCurrentEnvironmentChange={updateCurrentEnvironment}
          />
        </TabsContent>

        <TabsContent value="headers" class="mt-6">
          <GlobalHeadersManager
            headers={settings().headers}
            onHeadersChange={updateHeaders}
          />
        </TabsContent>

        <TabsContent value="general" class="mt-6">
          <div class="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>数据管理</CardTitle>
              </CardHeader>
              <CardContent class="space-y-4">
                <div class="flex flex-col sm:flex-row gap-2">
                  <Button variant="outline" onClick={exportSettings} class="flex-1">
                    导出所有设置
                  </Button>
                  <Button variant="outline" onClick={importSettings} class="flex-1">
                    导入设置
                  </Button>
                </div>
                
                <div class="border-t pt-4">
                  <h4 class="font-medium text-destructive mb-2">危险操作</h4>
                  <Button variant="destructive" onClick={resetSettings}>
                    重置所有设置
                  </Button>
                  <p class="text-sm text-muted-foreground mt-2">
                    这将清除所有环境配置、请求头和其他设置，且无法恢复。
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>当前配置概览</CardTitle>
              </CardHeader>
              <CardContent class="space-y-2">
                <div class="text-sm">
                  <span class="text-muted-foreground">环境数量：</span>
                  <span class="font-medium">{settings().environments.length}</span>
                </div>
                <div class="text-sm">
                  <span class="text-muted-foreground">当前环境：</span>
                  <span class="font-medium">
                    {settings().environments.find(env => env.id === settings().currentEnvironment)?.name || "未选择"}
                  </span>
                </div>
                <div class="text-sm">
                  <span class="text-muted-foreground">全局请求头：</span>
                  <span class="font-medium">{settings().headers.length}</span>
                </div>
                <div class="text-sm">
                  <span class="text-muted-foreground">启用的请求头：</span>
                  <span class="font-medium">
                    {settings().headers.filter(h => h.enabled).length}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}