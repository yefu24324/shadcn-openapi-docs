import type { OpenAPIV3_1 } from "openapi-types";
import { createMemo, createSignal, Show } from "solid-js";
import { Tabs, TabsContent, TabsIndicator, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ApiDocDebug } from "./api-doc-debug";
import { ApiDocumentation } from "./api-doc-viewer";
import { useOpenapiContext } from "./openapi-context";

interface ApiViewerProps {
  method: string;
  path: string;
}

export function ApiViewer(props: ApiViewerProps) {
  const { openapi } = useOpenapiContext();

  const apiOperation = createMemo(() => {
    const doc = openapi();
    if (!doc?.paths) return null;

    const pathItem = doc.paths[props.path] as OpenAPIV3_1.PathItemObject;
    if (!pathItem) return null;

    const method = props.method.toLowerCase() as keyof OpenAPIV3_1.PathItemObject;
    return pathItem[method] as OpenAPIV3_1.OperationObject;
  });
  const [mode, setMode] = createSignal<"documentation" | "testing">("documentation");

  return (
    <Show fallback={<div class="text-muted-foreground">API not found</div>} when={apiOperation()}>
      <div class="h-full space-y-4">
        <Tabs class="h-full" onChange={setMode} value={mode()}>
          <TabsList class="bg-muted">
            <TabsTrigger value="documentation">接口文档</TabsTrigger>
            <TabsTrigger value="testing">调试接口</TabsTrigger>
            <TabsIndicator />
          </TabsList>

          <TabsContent class="mt-4" value="documentation">
            <ApiDocumentation method={props.method} operation={apiOperation()!} path={props.path} />
          </TabsContent>

          <TabsContent class="mt-4" value="testing">
            <ApiDocDebug method={props.method} operation={apiOperation()!} path={props.path} />
          </TabsContent>
        </Tabs>
      </div>
    </Show>
  );
}
