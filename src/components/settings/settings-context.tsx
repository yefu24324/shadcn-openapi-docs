import { createContext, createEffect, type JSX, useContext } from "solid-js";
import { createMutable } from "solid-js/store";
import type { ISettings } from "./types";

export const SettingsContext = createContext<{ settings: ISettings }>({
  settings: {
    currentEnvironment: "",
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
      environments: [],
      headers: [],
      openApis: [
        { name: "演示环境", openApiUrl: "https://flygpt-demo.flydiysz.cn" },
        { name: "演示环境(本地登录)", openApiUrl: "https://flygpt-local-demo.flydiysz.cn" },
      ],
    },
  );

  createEffect(() => {
    localStorage.setItem("settings", JSON.stringify({ settings, version: 1 }));
  });

  return <SettingsContext.Provider value={{ settings }}>{props.children}</SettingsContext.Provider>;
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
