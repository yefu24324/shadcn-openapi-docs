/**
 * 调试接口
 */

import Resizable from "@corvu/resizable";
import { Buffer } from "buffer";
import type { OpenAPIV3_1 } from "openapi-types";
import { createEffect, createResource, createSignal, Show } from "solid-js";
import { createMutable } from "solid-js/store";
import SwaggerClient from "swagger-client";
import { useSettingsContext } from "@/components/settings/settings-context";
import type { Environment } from "@/components/settings/types";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectLabel, SelectPortal, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ApiRequestConfig } from "./components/debug/api-request-config";
import { ApiResponseInfo } from "./components/debug/api-response-info";
import type { RequestHeader, RequestPath, RequestQuery } from "./components/types";
import { useOpenapiContext } from "./openapi-context";

// biome-ignore lint/suspicious/noExplicitAny: 补全Buffer
(window as any).Buffer = Buffer;

/** Api请求器 请求配置 */
export type RequestConfig = {
  headers: RequestHeader[];
  pathParams: RequestPath[];
  queryParams: RequestQuery[];
  body: {
    type: "json" | "form-data";
    json: string;
  };
};

/** Api请求器 响应信息 */
export type ResponseInfo = {
  headers: Record<string, string>;
  body: unknown;
};

export function ApiDocDebug(props: { method: string; path: string; operation: OpenAPIV3_1.OperationObject }) {
  const { settings, getEnvironment, setEnvironment } = useSettingsContext();
  const { openapi } = useOpenapiContext();
  const [pathValue, setPathValue] = createSignal(props.path);
  const [response, setResponse] = createSignal<Response>();
  const requestConfig = createMutable<RequestConfig>({
    body: {
      json: "",
      type: "json",
    },
    headers: [],
    pathParams: [],
    queryParams: [],
  });

  // 从OpenAPI schema生成默认值的函数（处理已解引用的schema）
  const generateDefaultValueFromSchema = (schema: OpenAPIV3_1.SchemaObject): any => {
    if (!schema) return null;

    // 如果有example或default，优先使用
    if (schema.example !== undefined) return schema.example;
    if (schema.default !== undefined) return schema.default;

    // 处理oneOf/anyOf/allOf（swagger-parser解析后可能存在）
    if (schema.oneOf && schema.oneOf.length > 0) {
      return generateDefaultValueFromSchema(schema.oneOf[0]);
    }
    if (schema.anyOf && schema.anyOf.length > 0) {
      return generateDefaultValueFromSchema(schema.anyOf[0]);
    }
    if (schema.allOf && schema.allOf.length > 0) {
      // 合并allOf中的所有schema
      const merged: any = { properties: {}, type: "object" };
      schema.allOf.forEach((subSchema: any) => {
        if (subSchema.properties) {
          Object.assign(merged.properties, subSchema.properties);
        }
        if (subSchema.type && !merged.type) {
          merged.type = subSchema.type;
        }
      });
      return generateDefaultValueFromSchema(merged);
    }

    switch (schema.type) {
      case "string":
        if (schema.examples && schema.examples.length > 0) {
          return schema.examples[0];
        }
        if (schema.enum && schema.enum.length > 0) {
          return schema.enum[0];
        }
        if (schema.format === "date") return new Date().toISOString().split("T")[0];
        if (schema.format === "date-time") return new Date().toISOString();
        if (schema.format === "email") return "user@example.com";
        if (schema.format === "uri") return "https://example.com";
        return schema.minLength ? "a".repeat(schema.minLength) : "";

      case "number":
      case "integer":
        if (schema.examples && schema.examples.length > 0) {
          return schema.examples[0];
        }
        if (schema.enum && schema.enum.length > 0) {
          return schema.enum[0];
        }
        return schema.minimum || 0;

      case "boolean":
        if (schema.examples && schema.examples.length > 0) {
          return schema.examples[0];
        }
        return false;

      case "array":
        if (schema.items) {
          const itemDefault = generateDefaultValueFromSchema(schema.items);
          return schema.minItems && schema.minItems > 0 ? Array(schema.minItems).fill(itemDefault) : [itemDefault];
        }
        return [];

      case "object": {
        const obj: any = {};
        if (schema.properties) {
          Object.keys(schema.properties).forEach((key) => {
            const prop = schema.properties[key];
            // 只为必填字段生成默认值，或者有默认值/示例的字段
            if (schema.required?.includes(key) || prop.default !== undefined || prop.example !== undefined) {
              obj[key] = generateDefaultValueFromSchema(prop);
            }
          });
        }
        return obj;
      }

      default:
        return null;
    }
  };

  // createEffect(() => {
  //   const result = await SwaggerClient.resolve({ url: "https://localhost:8080/openapi.json" });
  //   const result = await SwaggerClient.resolveSubtree(openapi(), ["paths", props.path, props.method.toLowerCase()]);
  // console.log("openapi1", openapi());
  // console.log("openapi2", props.operation);
  // const parsedDoc = await SwaggerParser.dereference(openapi());
  // console.log("openapi3", parsedDoc);
  // await $RefParser.dereference(mySchema);
  // note - by default, mySchema is modified in place, and the returned value is a reference to the same object
  // const clonedSchema = await $RefParser.dereference(openapi(), { mutateInputSchema: false });
  // console.log("openapi", clonedSchema);
  // })

  const [operation] = createResource(
    () => {
      return {
        method: props.method,
        path: props.path,
      };
    },
    async () => {
      const result = await SwaggerClient.resolveSubtree(openapi(), ["paths", props.path, props.method.toLowerCase()]);
      return result.spec as OpenAPIV3_1.OperationObject;
    },
  );

  createEffect(() => {
    const pathParams: RequestPath[] = [];
    const headers: RequestHeader[] = [];
    const queryParams: RequestQuery[] = [];

    // 使用解析后的operation或原始operation
    const operationToUse = operation();
    if (!operationToUse) {
      return;
    }

    operationToUse.parameters?.forEach((param) => {
      const parameter = param as OpenAPIV3_1.ParameterObject;

      if (parameter.in === "path") {
        pathParams.push({
          description: parameter.description || "",
          enabled: true,
          name: parameter.name,
          required: parameter.required || false,
          type: (parameter.schema?.type as "string" | "number") || "string",
          value: parameter.schema?.default || parameter.schema?.example || "",
        });
      } else if (parameter.in === "header") {
        headers.push({
          description: parameter.description || "",
          enabled: true,
          name: parameter.name,
          required: parameter.required || false,
          type: (parameter.schema?.type as "string" | "number" | "boolean" | "array") || "string",
          value: parameter.schema?.default || parameter.schema?.example || "",
        });
      } else if (parameter.in === "query") {
        queryParams.push({
          description: parameter.description || "",
          enabled: true,
          name: parameter.name,
          required: parameter.required || false,
          type: (parameter.schema?.type as "string" | "number" | "boolean" | "array" | "file") || "string",
          value: parameter.schema?.default || parameter.schema?.example || "",
        });
      }
    });

    requestConfig.headers = headers;
    requestConfig.pathParams = pathParams;
    requestConfig.queryParams = queryParams;
    requestConfig.body = {
      json: "",
      type: "json",
    };

    // 生成默认的JSON body
    if (operationToUse.requestBody) {
      const requestBody = operationToUse.requestBody as OpenAPIV3_1.RequestBodyObject;
      if (requestBody.content) {
        const jsonContent = requestBody.content["application/json"];
        if (jsonContent.schema) {
          requestConfig.body.type = "json";
          requestConfig.body.json = JSON.stringify(generateDefaultValueFromSchema(jsonContent.schema), null, 2);
        }
      }
    }
    console.log("Resolved operation:", operationToUse);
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

  async function sendRequest() {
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
        const baseUrl = getEnvironment()?.baseUrl.replace(/\/$/, "");
        if (baseUrl) {
          return `${baseUrl}${uri}`;
        }
        return uri;
      });

    const config: RequestInit = {
      headers,
      method: props.method,
    };

    // 如果有JSON body且不是GET方法，添加到请求配置中
    if (requestConfig.body.type === "json") {
      config.body = requestConfig.body.json;
      headers["Content-Type"] = "application/json";
    } else if (requestConfig.body.type === "form-data") {
      config.body = requestConfig.body.json;
      headers["Content-Type"] = "multipart/form-data";
    }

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
                            <div class="font-medium">{props.item.rawValue.name}</div>
                            <div class="text-xs text-muted-foreground truncate">{props.item.rawValue.baseUrl}</div>
                          </SelectLabel>
                        </SelectItem>
                      )}
                      onChange={setEnvironment}
                      options={settings.environments}
                      optionTextValue="name"
                      optionValue="id"
                      placeholder="选择环境"
                      placement="bottom-start"
                      value={getEnvironment()}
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
