/**
 * 调试接口
 */

import Resizable from "@corvu/resizable";
import type { OpenAPIV3_1 } from "openapi-types";
import type { VoidComponent } from "solid-js";
import { createEffect, createSignal, Show } from "solid-js";
import { createMutable } from "solid-js/store";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectLabel, SelectPortal, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ApiRequestConfig } from "./components/debug/api-request-config";
import { ApiResponseInfo } from "./components/debug/api-response-info";
import type { RequestHeader, RequestPath, RequestQuery } from "./components/types";

const ResizableExample: VoidComponent = () => {
  return (
    <div class="h-96 w-full p-10 @xl:p-20">
      <Resizable class="size-full">
        <Resizable.Panel class="rounded-lg bg-corvu-100" initialSize={0.3} minSize={0.2} />
        <Resizable.Handle aria-label="Resize Handle" class="group basis-3 px-0.75">
          <div class="size-full rounded-sm transition-colors group-data-active:bg-corvu-300 group-data-dragging:bg-corvu-100" />
        </Resizable.Handle>
        <Resizable.Panel initialSize={0.7} minSize={0.2}>
          <Resizable class="size-full" orientation="vertical">
            <Resizable.Panel class="rounded-lg bg-corvu-100" initialSize={0.5} minSize={0.2} />
            <Resizable.Handle aria-label="Resize Handle" class="group basis-3 py-0.75">
              <div class="size-full rounded-sm transition-colors group-data-active:bg-corvu-300 group-data-dragging:bg-corvu-100" />
            </Resizable.Handle>
            <Resizable.Panel class="rounded-lg bg-corvu-100" initialSize={0.5} minSize={0.2} />
          </Resizable>
        </Resizable.Panel>
      </Resizable>
    </div>
  );
};

/** Api请求器 请求配置 */
export type RequestConfig = {
  headers: RequestHeader[];
  pathParams: RequestPath[];
  queryParams: RequestQuery[];
  body: {
    json: string;
  };
};

/** Api请求器 响应信息 */
export type ResponseInfo = {
  headers: Record<string, string>;
  body: unknown;
};

export type Environment = {
  baseUrl: string;
  label: string;
  value: string;
};

export function ApiDocDebug(props: { method: string; path: string; operation: OpenAPIV3_1.OperationObject }) {
  const [environment, setEnvironment] = createSignal<Environment>();
  const [pathValue, setPathValue] = createSignal(props.path);
  const [response, setResponse] = createSignal<Response>();
  const requestConfig = createMutable<RequestConfig>({
    body: {
      json: "",
    },
    headers: [],
    pathParams: [],
    queryParams: [],
  });

  createEffect(() => {
    const pathParams: RequestPath[] = [];
    const headers: RequestHeader[] = [];
    const queryParams: RequestQuery[] = [];

    props.operation.parameters?.forEach((param) => {
      const parameter = param as OpenAPIV3_1.ParameterObject;

      if (parameter.in === "path") {
        pathParams.push({
          description: parameter.description || "",
          enabled: true,
          name: parameter.name,
          required: parameter.required || false,
          type: (parameter.schema?.type as "string" | "number") || "string",
          value: "",
        });
      } else if (parameter.in === "header") {
        headers.push({
          description: parameter.description || "",
          enabled: !parameter.required,
          name: parameter.name,
          required: parameter.required || false,
          type: (parameter.schema?.type as "string" | "number" | "boolean" | "array") || "string",
          value: "",
        });
      } else if (parameter.in === "query") {
        queryParams.push({
          description: parameter.description || "",
          enabled: !parameter.required,
          name: parameter.name,
          required: parameter.required || false,
          type: (parameter.schema?.type as "string" | "number" | "boolean" | "array" | "file") || "string",
          value: "",
        });
      }
    });
    requestConfig.body = {
      json: "",
    };
    requestConfig.headers = headers;
    requestConfig.pathParams = pathParams;
    requestConfig.queryParams = queryParams;
  });

  const getMethodColor = (method: string) => {
    switch (method.toUpperCase()) {
      case "GET":
        return "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400";
      case "POST":
        return "bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400";
      case "PUT":
        return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400";
      case "DELETE":
        return "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400";
      case "PATCH":
        return "bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-400";
    }
  };

  const environments: Environment[] = [
    { baseUrl: "https://flygpt-demo.flydiysz.cn", label: "演示环境", value: "demo" },
    { baseUrl: "https://flygpt-local-demo.flydiysz.cn", label: "演示环境(本地登录)", value: "local-demo" },
    { baseUrl: "http://dev-cn.your-api-server.com", label: "开发环境", value: "dev" },
    { baseUrl: "http://test-cn.your-api-server.com", label: "测试环境", value: "test" },
    { baseUrl: "https://api.your-server.com", label: "生产环境", value: "prod" },
  ];

  async function sendRequest() {
    console.log("sendRequest");
    const headers: Record<string, string> = {};
    const params: Record<string, string> = {};

    requestConfig.pathParams
      .filter((param) => param.enabled)
      .forEach((param) => {
        params[param.name] = param.value;
      });

    requestConfig.headers
      .filter((header) => header.enabled)
      .forEach((header) => {
        headers[header.name] = header.value;
      });

    const url = await Promise.resolve(props.path)
      .then((uri) => {
        return uri.replace(/(\{(\w+)\})/g, (match, _p1, p2) => {
          return params[p2] || match;
        });
      })
      .then((uri) => {
        console.log(uri, params);
        if (uri.startsWith("http://") || uri.startsWith("https://")) {
          return uri;
        }
        const baseUrl = environment()?.baseUrl.replace(/\/$/, "");
        if (baseUrl) {
          return `${baseUrl}${uri}`;
        }
        return uri;
      });
    const config: RequestInit = {
      headers,
      method: props.method,
    };
    const response = await fetch(url, config);
    setResponse(response);
  }

  return (
    <div class="flex flex-col h-full">
      <Resizable class="size-full" orientation="vertical">
        <Resizable.Panel class="rounded-lg overflow-auto" initialSize={0.7} minSize={0.2}>
          <div class="h-full space-y-6">
            {/* API 输入栏 */}
            <div class="flex">
              <div class="flex flex-1 items-center h-10 rounded dark:bg-input/30 border-input shadow-xs">
                {/* 请求方法 */}
                <div class="flex items-center px-3">
                  <code class={`px-2 py-1 rounded text-xs font-mono font-semibold ${getMethodColor(props.method)}`}>{props.method}</code>
                </div>

                {/* URL 区域 */}
                <div class="flex items-center flex-1 min-w-0">
                  {/* 环境选择器 */}
                  <div class="px-3 border-r">
                    <Select<Environment>
                      itemComponent={(props) => (
                        <SelectItem item={props.item}>
                          <SelectLabel>
                            <div class="font-medium">{props.item.rawValue.label}</div>
                            <div class="text-xs text-muted-foreground truncate">{props.item.rawValue.baseUrl}</div>
                          </SelectLabel>
                        </SelectItem>
                      )}
                      onChange={setEnvironment}
                      options={environments}
                      optionTextValue="label"
                      optionValue="value"
                      placeholder="选择环境"
                      placement="bottom-start"
                      value={environment()}
                    >
                      <SelectTrigger class="h-8 text-xs">
                        <SelectValue<Environment>>{(state) => state.selectedOption().baseUrl}</SelectValue>
                      </SelectTrigger>
                      <SelectPortal>
                        <SelectContent />
                      </SelectPortal>
                    </Select>
                  </div>

                  {/* 路径输入 */}
                  <div class="flex-1 px-3">
                    <input
                      class="w-full bg-transparent text-sm font-mono border-none outline-none placeholder:text-muted-foreground"
                      onInput={(e) => setPathValue(e.target.value)}
                      placeholder="请求路径"
                      value={pathValue()}
                    />
                  </div>
                </div>
              </div>

              {/* 操作按钮组 */}
              <div class="flex items-center gap-2 px-3">
                <Button class="h-8" size="sm">
                  <span class="text-xs" onClick={sendRequest}>
                    发送
                  </span>
                </Button>
              </div>
            </div>

            <ApiRequestConfig method={props.method} operation={props.operation} path={pathValue()} requestConfig={requestConfig} />
          </div>
        </Resizable.Panel>
        <Resizable.Handle aria-label="Resize Handle" class="group basis-3 px-0.75">
          <div class="size-full rounded-sm transition-colors group-data-active:bg-corvu-300 group-data-dragging:bg-corvu-100" />
        </Resizable.Handle>
        <Resizable.Panel initialSize={0.3} minSize={0.2}>
          <Show when={response()}>
            <ApiResponseInfo response={response()!} />
          </Show>
        </Resizable.Panel>
      </Resizable>
    </div>
  );
}
