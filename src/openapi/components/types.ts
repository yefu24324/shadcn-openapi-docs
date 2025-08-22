/** 请求头 */
export interface RequestHeader {
  enabled: boolean;
  name: string;
  value: string;
  type: "string" | "number" | "boolean" | "array";
  description: string;
  required: boolean;
}

/** 请求参数 */
export interface RequestQuery {
  enabled: boolean;
  name: string;
  value: string;
  type: "string" | "number" | "boolean" | "array" | "file";
  description: string;
  required: boolean;
}

/** 请求路径参数 */
export interface RequestPath {
  enabled: boolean;
  name: string;
  value: string;
  type: "string" | "number";
  description: string;
  required: boolean;
}

/** 请求体 */
export interface RequestBody {
  enabled: boolean;
  name: string;
  value: string;
  type: "string" | "number" | "boolean" | "array" | "file";
  description: string;
  required: boolean;
}