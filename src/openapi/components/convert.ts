import type { OpenAPIV3_1 } from "openapi-types";
import type { RequestPath } from "./types";

export function convertToRequest(operation: OpenAPIV3_1.OperationObject) {}

/**
 * 解析路径参数
 * @param path 路径
 * @returns 路径参数
 */
export function parseUrlParams(path: string): RequestPath[] {
  const params = path.match(/{([^}]+)}/g);
  return (
    params?.map((param) => {
      console.log(params);
      return {
        description: "",
        enabled: true,
        name: param,
        required: false,
        type: "string",
        value: "",
      };
    }) || []
  );
}
