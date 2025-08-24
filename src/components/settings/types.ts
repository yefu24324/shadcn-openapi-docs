export type ISettings = {
  /** 当前环境 */
  currentEnvironment: string;
  /** 当前文档 */
  currentOpenApi: string;
  /** 环境列表 */
  environments: Environment[];
  /** 请求头列表 */
  headers: RequestHeader[];
  /** openApi列表 */
  openApis: OpenApi[];
};

export interface Environment {
  /** 环境ID */
  id: string;
  /** 环境名称 */
  name: string;
  /** 基础URL */
  baseUrl: string;
  /** 环境变量 */
  variables: EnvironmentVariable[];
}

export interface EnvironmentVariable {
  /** 变量名称 */
  name: string;
  /** 变量值 */
  value: string;
  /** 类型 */
  type: "string" | "number" | "boolean" | "array";
  /** 描述 */
  description: string;
}

/** 请求头 */
export interface RequestHeader {
  /** 是否启用 */
  enabled: boolean;
  /** 名称 */
  name: string;
  /** 值 */
  value: string;
  /** 类型 */
  type: "string" | "number" | "boolean" | "array";
  /** 描述 */
  description: string;
  /** 是否必填 */
  required: boolean;
}

export interface OpenApi {
  /** 文档ID */
  id: string;
  /** 名称 */
  name: string;
  /** openApiUrl */
  openApiUrl: string;
  /** openApiJson */
  // openApiJson: string;
}
