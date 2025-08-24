/** biome-ignore-all lint/suspicious/noAssignInExpressions: <explanation> */
import type { OpenAPIV3_1 } from "openapi-types";
import { createCodeMirror, createEditorControlledValue } from "solid-codemirror";
import { createSignal, For, Show } from "solid-js";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsIndicator, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TextField, TextFieldInput } from "@/components/ui/text-field";
import type { RequestConfig } from "../../api-doc-debug";

export function ApiRequestConfig(props: { method: string; operation: OpenAPIV3_1.OperationObject; path: string; requestConfig: RequestConfig }) {
  const [tab, setTab] = createSignal<"headers" | "params" | "body">("params");
  const [bodyType, setBodyType] = createSignal<"json" | "form-data">("json");

  function countQueryParams() {
    return props.requestConfig.queryParams.filter((param) => param.enabled).length;
  }

  function countPathParams() {
    return props.requestConfig.pathParams.filter((param) => param.enabled).length;
  }

  function countHeaders() {
    return props.requestConfig.headers.filter((header) => header.enabled).length;
  }

  return (
    <Tabs class="w-full" onChange={setTab} value={tab()}>
      <TabsList>
        <TabsTrigger value="params">
          Params <span class="text-xs text-sky-500">{countQueryParams() + countPathParams() > 0 ? `${countQueryParams() + countPathParams()}` : ""}</span>
        </TabsTrigger>
        <TabsTrigger value="body">
          Body <span class="text-xs text-sky-500">{countPathParams() > 0 ? `${countPathParams()}` : ""}</span>
        </TabsTrigger>
        <TabsTrigger value="headers">
          Headers <span class="text-xs text-sky-500">{countHeaders() > 0 ? `${countHeaders()}` : ""}</span>
        </TabsTrigger>
        <TabsIndicator />
      </TabsList>

      <TabsContent value="params">
        {/* 请求查询参数 */}
        <div class="mt-4">
          <h4 class="font-semibold">
            查询参数 <span class="text-xs text-sky-500">{countQueryParams() > 0 ? `${countQueryParams()}` : ""}</span>
          </h4>
        </div>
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
            <For each={props.requestConfig.queryParams}>
              {(param) => {
                return (
                  <TableRow>
                    <TableCell>
                      <Checkbox checked={param.enabled} />
                    </TableCell>
                    <TableCell>
                      <span class="text-sm font-mono text-foreground">{param.name}</span>
                    </TableCell>
                    <TableCell>
                      <TextField onChange={(e) => (param.value = e)} value={param.value}>
                        <TextFieldInput class="border-none" />
                      </TextField>
                    </TableCell>
                    <TableCell>
                      <span class="text-sm text-muted-foreground">{param.type}</span>
                    </TableCell>
                    <TableCell>
                      <span class="text-sm text-muted-foreground">{param.description}</span>
                    </TableCell>
                    <TableCell></TableCell>
                  </TableRow>
                );
              }}
            </For>
          </TableBody>
        </Table>

        {/* 请求路径参数 */}
        <Show when={props.requestConfig.pathParams.length > 0}>
          <div class="mt-4">
            <h4 class="font-semibold">
              Path Params <span class="text-xs text-sky-500">{countPathParams() > 0 ? `${countPathParams()}` : ""}</span>
            </h4>
          </div>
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
              <For each={props.requestConfig.pathParams}>
                {(param) => {
                  return (
                    <TableRow>
                      <TableCell>
                        <Checkbox checked={param.enabled} />
                      </TableCell>
                      <TableCell>
                        <span class="text-sm font-mono text-foreground">{param.name}</span>
                      </TableCell>
                      <TableCell>
                        <TextField onChange={(e) => (param.value = e)} value={param.value}>
                          <TextFieldInput class="border-none" />
                        </TextField>
                      </TableCell>
                      <TableCell>
                        <span class="text-sm text-muted-foreground">{param.type}</span>
                      </TableCell>
                      <TableCell>
                        <span class="text-sm text-muted-foreground">{param.description}</span>
                      </TableCell>
                      <TableCell></TableCell>
                    </TableRow>
                  );
                }}
              </For>
            </TableBody>
          </Table>
        </Show>
      </TabsContent>

      <TabsContent value="body">
        <Tabs onChange={setBodyType} value={bodyType()}>
          <TabsList>
            <TabsTrigger value="json">JSON</TabsTrigger>
            <TabsTrigger value="form-data">Form Data</TabsTrigger>
          </TabsList>

          <TabsContent value="json">
            <JSONEditor content={props.requestConfig.body.json} onChange={(content) => (props.requestConfig.body.json = content)} />
          </TabsContent>

          <TabsContent value="form-data">
            <Table></Table>
          </TabsContent>
        </Tabs>
      </TabsContent>

      <TabsContent value="headers">
        {/* 请求头部 */}
        <div class="mt-4">
          <h4 class="font-semibold">
            Headers <span class="text-xs text-sky-500">{countHeaders() > 0 ? `${countHeaders()}` : ""}</span>
          </h4>
        </div>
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
            <For each={props.requestConfig.headers}>
              {(param) => {
                return (
                  <TableRow>
                    <TableCell>
                      <Checkbox checked={param.enabled} />
                    </TableCell>
                    <TableCell>
                      <span class="text-sm font-mono text-foreground">{param.name}</span>
                    </TableCell>
                    <TableCell>
                      <TextField onChange={(e) => (param.value = e)} value={param.value}>
                        <TextFieldInput class="border-none" />
                      </TextField>
                    </TableCell>
                    <TableCell>
                      <span class="text-sm text-muted-foreground">{param.type}</span>
                    </TableCell>
                    <TableCell>
                      <span class="text-sm text-muted-foreground">{param.description}</span>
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
  );
}

export function JSONEditor(props: { content: string; onChange: (content: string) => void }) {
  const { editorView, ref } = createCodeMirror({ onValueChange: props.onChange, value: props.content });
  createEditorControlledValue(editorView, () => props.content);

  return <div ref={ref}></div>;
}
