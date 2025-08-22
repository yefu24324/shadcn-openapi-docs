import type { OpenAPIV3_1 } from "openapi-types";
import { For, Show } from "solid-js";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { generateCurlExample, generateJavaScriptExample } from "./code-generator";

export function ApiDocumentation(props: { method: string; path: string; operation: OpenAPIV3_1.OperationObject }) {
  return (
    <div class="space-y-6">
      <div class="flex items-center gap-3">
        <Badge
          class="font-mono uppercase"
          variant={
            props.method === "GET"
              ? "default"
              : props.method === "POST"
                ? "secondary"
                : props.method === "PUT"
                  ? "outline"
                  : props.method === "DELETE"
                    ? "destructive"
                    : "default"
          }
        >
          {props.method}
        </Badge>
        <code class="font-mono text-sm">{props.path}</code>
      </div>

      <Show when={props.operation.summary || props.operation.description}>
        <div>
          <Show when={props.operation.summary}>
            <h3 class="text-lg font-semibold mb-2">{props.operation.summary}</h3>
          </Show>
          <Show when={props.operation.description}>
            <p class="text-muted-foreground">{props.operation.description}</p>
          </Show>
        </div>
      </Show>

      <Show when={props.operation.parameters && props.operation.parameters.length > 0}>
        <Card>
          <CardHeader>
            <h4 class="font-semibold">请求参数</h4>
          </CardHeader>
          <CardContent>
            <div class="space-y-3">
              <For each={props.operation.parameters}>
                {(param) => {
                  const parameter = param as OpenAPIV3_1.ParameterObject;
                  return (
                    <div class="border rounded-lg p-3">
                      <div class="flex items-center gap-2 mb-2">
                        <code class="font-mono text-sm font-medium">{parameter.name}</code>
                        <Badge class="text-xs" variant="outline">
                          {parameter.in}
                        </Badge>
                        <Show when={parameter.required}>
                          <Badge class="text-xs" variant="destructive">
                            required
                          </Badge>
                        </Show>
                      </div>
                      <Show when={parameter.description}>
                        <p class="text-sm text-muted-foreground mb-2">{parameter.description}</p>
                      </Show>
                      <Show when={parameter.schema}>
                        <div class="text-sm">
                          <span class="text-muted-foreground">类型: </span>
                          <code class="font-mono">{(parameter.schema as OpenAPIV3_1.SchemaObject).type}</code>
                        </div>
                      </Show>
                    </div>
                  );
                }}
              </For>
            </div>
          </CardContent>
        </Card>
      </Show>

      <Show when={props.operation.responses}>
        <Card>
          <CardHeader>
            <h4 class="font-semibold">响应参数</h4>
          </CardHeader>
          <CardContent>
            <div class="space-y-3">
              {Object.entries(props.operation.responses!).map(([statusCode, response]) => {
                const responseObj = response as OpenAPIV3_1.ResponseObject;
                return (
                  <div class="border rounded-lg p-3">
                    <div class="flex items-center gap-2 mb-2">
                      <Badge
                        variant={statusCode.startsWith("2") ? "default" : statusCode.startsWith("4") || statusCode.startsWith("5") ? "destructive" : "outline"}
                      >
                        {statusCode}
                      </Badge>
                      <Show when={responseObj.description}>
                        <span class="text-sm">{responseObj.description}</span>
                      </Show>
                    </div>
                    <Show when={responseObj.content}>
                      <div class="space-y-2">
                        {Object.entries(responseObj.content!).map(([mediaType, mediaTypeObj]) => (
                          <div>
                            <code class="text-xs text-muted-foreground">{mediaType}</code>
                            <Show when={mediaTypeObj.schema}>
                              <pre class="mt-2 text-xs bg-muted p-2 rounded overflow-auto">{JSON.stringify(mediaTypeObj.schema, null, 2)}</pre>
                            </Show>
                          </div>
                        ))}
                      </div>
                    </Show>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </Show>

      <Card>
        <CardHeader>
          <h4 class="font-semibold">请求示例代码</h4>
        </CardHeader>
        <CardContent>
          <div class="space-y-4">
            <div>
              <h5 class="text-sm font-medium mb-2">JavaScript (fetch)</h5>
              <pre class="text-xs bg-muted p-3 rounded overflow-auto">
                <code>{generateJavaScriptExample(props.operation)}</code>
              </pre>
            </div>
            <div>
              <h5 class="text-sm font-medium mb-2">cURL</h5>
              <pre class="text-xs bg-muted p-3 rounded overflow-auto">
                <code>{generateCurlExample(props.operation)}</code>
              </pre>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
