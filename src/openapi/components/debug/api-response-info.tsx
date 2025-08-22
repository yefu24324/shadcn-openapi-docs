import { createEffect, createSignal, For } from "solid-js";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsIndicator, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PrettyEditor } from "../pretty-editor";

export function ApiResponseInfo(props: { response: Response }) {
  const [tab, setTab] = createSignal<"response" | "headers">("response");
  const [bodyType, setBodyType] = createSignal<"pretty" | "raw">("pretty");
  const [body, setBody] = createSignal<string>("");
  const [prettyType, setPrettyType] = createSignal<"json" | "xml" | "html" | "text">("json");
  const [responseHeaders, setResponseHeaders] = createSignal<Array<{ name: string; value: string }>>([]);
  createEffect(() => {
    // 读取响应头
    const headers: Array<{ name: string; value: string }> = [];
    props.response.headers.forEach((value, name) => {
      headers.push({ name, value });
    });
    setResponseHeaders(headers);

    const contentType = props.response.headers.get("content-type");
    if (!contentType) {
      return;
    }

    if (isHtml(contentType)) {
      setPrettyType("html");
    } else if (isXml(contentType)) {
      setPrettyType("xml");
    } else if (isJson(contentType)) {
      setPrettyType("json");
    } else {
      setPrettyType("text");
    }

    props.response.text().then((text) => {
      setBody(text);
    });
  });
  function isHtml(contentType: string) {
    return contentType.includes("text/html");
  }
  function isXml(contentType: string) {
    return contentType.includes("application/xml");
  }
  function isJson(contentType: string) {
    return contentType.includes("application/json");
  }
  function isText(contentType: string) {
    return contentType.includes("text/plain");
  }
  return (
    <div class="border-t pt-6">
      <Tabs class="w-full" onChange={setTab} value={tab()}>
        <TabsList>
          <TabsTrigger value="response">Response</TabsTrigger>
          <TabsTrigger value="headers">Headers</TabsTrigger>
          <TabsIndicator />
        </TabsList>

        <TabsContent value="response">
          <Tabs onChange={setBodyType} value={bodyType()}>
            <TabsList>
              <TabsTrigger value="pretty">Pretty</TabsTrigger>
              <TabsTrigger value="raw">Raw</TabsTrigger>
            </TabsList>

            <TabsContent value="pretty">
              <PrettyEditor content={body()} type={prettyType()} />
            </TabsContent>
            <TabsContent value="raw"></TabsContent>
          </Tabs>
        </TabsContent>

        <TabsContent value="headers">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead class="w-1/3">Header Name</TableHead>
                <TableHead>Header Value</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <For
                each={responseHeaders()}
                fallback={
                  <TableRow>
                    <TableCell colSpan={2}>点击"发送请求"查看响应头</TableCell>
                  </TableRow>
                }
              >
                {(header) => (
                  <TableRow>
                    <TableCell>{header.name}</TableCell>
                    <TableCell>{header.value}</TableCell>
                  </TableRow>
                )}
              </For>
            </TableBody>
          </Table>
        </TabsContent>
      </Tabs>
    </div>
  );
}
