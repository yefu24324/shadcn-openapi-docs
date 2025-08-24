import type { OpenAPIV3_1 } from "openapi-types";
import { createEffect, createSignal, Show } from "solid-js";
import { Tabs, TabsContent, TabsIndicator, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ApiDocDebug } from "./api-doc-debug";
import { ApiDocumentation } from "./api-doc-viewer";
import { useOpenapiContext } from "./openapi-context";

interface ApiViewerProps {
  method: string;
  path: string;
}

export function ApiViewer(props: ApiViewerProps) {
  const { openapi, doc, setDoc } = useOpenapiContext();
  const [mode, setMode] = createSignal<"documentation" | "testing">("documentation");

  createEffect(() => {
    // 优先使用解析后的文档，如果没有则使用原始文档
    const documentToUse = openapi();
    if (!documentToUse?.paths) return null;

    const pathItem = documentToUse.paths[props.path] as OpenAPIV3_1.PathItemObject;
    if (!pathItem) return null;

    const method = props.method.toLowerCase() as keyof OpenAPIV3_1.PathItemObject;
    setDoc(pathItem[method] as OpenAPIV3_1.OperationObject);
  });

  return (
    <Show fallback={<div class="text-muted-foreground">API not found</div>} when={doc()}>
      <div class="h-full space-y-4">
        <Tabs class="h-full" onChange={setMode} value={mode()}>
          <TabsList class="bg-muted">
            <TabsTrigger value="documentation">接口文档</TabsTrigger>
            <TabsTrigger value="testing">调试接口</TabsTrigger>
            <TabsIndicator />
          </TabsList>

          <TabsContent class="mt-4" value="documentation">
            <ApiDocumentation method={props.method} operation={doc()!} path={props.path} />
          </TabsContent>

          <TabsContent class="mt-4" value="testing">
            <ApiDocDebug method={props.method} operation={doc()!} path={props.path} />
          </TabsContent>
        </Tabs>
      </div>
    </Show>
  );
}
