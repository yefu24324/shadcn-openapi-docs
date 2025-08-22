import { Accessor, createContext, createResource, createSignal, JSX, Resource, Setter, useContext } from "solid-js";
import { OpenAPIV3_1 } from "openapi-types";


export interface IOpenapiContext {
    doc_url: Accessor<string>;
    setDocUrl: Setter<string>;
    openapi: Resource<OpenAPIV3_1.Document>;
}

export const OpenapiContext = createContext<IOpenapiContext>({
    doc_url: () => "",
    setDocUrl: () => {},
    openapi: {} as Resource<OpenAPIV3_1.Document>,
});

export function OpenapiProvider(props: { children: JSX.Element }) {
    const [doc_url, setDocUrl] = createSignal<string>("https://flygpt-demo.flydiysz.cn/openapi.json");
    const [openapi, { mutate }] = createResource(doc_url, async (doc_url) => {
        const response = await fetch(doc_url);
        const data = await response.json();
        return data as OpenAPIV3_1.Document;
    }); 
    return <OpenapiContext.Provider value={{
        doc_url,
        setDocUrl,
        openapi,
    }}>{props.children}</OpenapiContext.Provider>
}

export function useOpenapiContext() {
    return useContext(OpenapiContext);
}
