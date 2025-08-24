import { type Accessor, createContext, createEffect, type JSX, useContext } from "solid-js";
import { createMutable } from "solid-js/store";
import type { Environment, ISettings, OpenApi } from "./types";

interface ISettingsContext {
  settings: ISettings;
  getOpenApi: Accessor<OpenApi | undefined>;
  setOpenApi: (openApi: OpenApi) => void;
  getEnvironment: Accessor<Environment | undefined>;
  setEnvironment: (environment: Environment | null) => void;
}

export const SettingsContext = createContext<ISettingsContext>({
  getEnvironment: () => undefined,
  getOpenApi: () => undefined,
  setEnvironment: () => {},
  setOpenApi: () => {},
  settings: {
    currentEnvironment: "",
    currentOpenApi: "",
    environments: [],
    headers: [],
    openApis: [],
  },
});

export function SettingsProvider(props: { children: JSX.Element }) {
  const localSettings = getLocalSettings();
  const settings = createMutable<ISettings>(
    localSettings || {
      currentEnvironment: "",
      currentOpenApi: "example",
      environments: [],
      headers: [],
      openApis: [
        {
          id: "example",
          name: "example",
          openApiUrl: location.origin + "/openapi.json",
        },
      ],
    },
  );

  const getOpenApi = () => {
    return settings.openApis.find((openApi) => openApi.id === settings.currentOpenApi);
  };

  const setOpenApi = (openApi: OpenApi) => {
    settings.currentOpenApi = openApi.id;
  };

  const getEnvironment = () => {
    return settings.environments.find((environment) => environment.id === settings.currentEnvironment);
  };
  const setEnvironment = (environment: Environment | null) => {
    settings.currentEnvironment = environment?.id || "";
  };

  createEffect(() => {
    localStorage.setItem("settings", JSON.stringify({ settings, version: 1 }));
  });

  return <SettingsContext.Provider value={{ getEnvironment, getOpenApi, setEnvironment, setOpenApi, settings }}>{props.children}</SettingsContext.Provider>;
}

function getLocalSettings() {
  const localSettings = localStorage.getItem("settings");
  if (localSettings) {
    const { version, settings } = JSON.parse(localSettings) as { version: number; settings: ISettings };
    return settings;
  }
}

export function useSettingsContext() {
  return useContext(SettingsContext);
}
