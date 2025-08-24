import type { OpenAPIV3_1 } from "openapi-types";
import { type Accessor, createContext, createResource, createSignal, type JSX, type Resource, type Setter, useContext } from "solid-js";
import { useSettingsContext } from "../components/settings/settings-context";

export interface IOpenapiContext {
  openapi: Resource<OpenAPIV3_1.Document>;
  doc: Accessor<OpenAPIV3_1.OperationObject | undefined>;
  setDoc: Setter<OpenAPIV3_1.OperationObject | undefined>;
}

export const OpenapiContext = createContext<IOpenapiContext>({
  doc: () => undefined,
  openapi: {} as Resource<OpenAPIV3_1.Document>,
  setDoc: () => undefined,
});

export function OpenapiProvider(props: { children: JSX.Element }) {
  const { settings } = useSettingsContext();
  const [doc, setDoc] = createSignal<OpenAPIV3_1.OperationObject>();

  // 原始OpenAPI文档
  const [openapi, { mutate }] = createResource(
    () => settings.openApis.find((openApi) => openApi.id === settings.currentOpenApi)?.openApiUrl,
    async (doc_url) => {
      const response = await fetch(doc_url);
      const data = await response.json();
      return data as OpenAPIV3_1.Document;
    },
  );

  return (
    <OpenapiContext.Provider
      value={{
        doc,
        openapi,
        setDoc,
      }}
    >
      {props.children}
    </OpenapiContext.Provider>
  );
}

export function useOpenapiContext() {
  return useContext(OpenapiContext);
}
