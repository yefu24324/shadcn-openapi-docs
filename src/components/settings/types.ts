export type ISettings = {
  /** 环境列表 */
  environments: Environment[];
  /** 当前环境 */
  currentEnvironment: string;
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
  /** 名称 */
  name: string;
  /** openApiUrl */
  openApiUrl: string;
  /** openApiJson */
  // openApiJson: string;
}
