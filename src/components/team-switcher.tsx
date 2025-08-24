import type { DropdownMenuTriggerProps } from "@kobalte/core/dropdown-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuGroupLabel,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@repo/tailwindcss/ui/v4/dropdown-menu";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@repo/tailwindcss/ui/v4/sidebar";
import { type Accessor, For, type JSX } from "solid-js";
import { useSettingsContext } from "./settings/settings-context";

const TeamSwitcher = (props: {
  teams: {
    name: string;
    logo: Accessor<JSX.Element>;
    plan: string;
  }[];
}) => {
  const { isMobile } = useSidebar();
  const { settings, getOpenApi, setOpenApi } = useSettingsContext();

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu placement={isMobile() ? "bottom-end" : "right-start"} sameWidth>
          <DropdownMenuTrigger
            as={(props: DropdownMenuTriggerProps) => (
              // @ts-expect-error
              <SidebarMenuButton {...props} class="data-[expanded]:bg-sidebar-accent data-[expanded]:text-sidebar-accent-foreground" size="lg">
                <div class="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                  <svg class="size-4 shrink-0" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">
                      <path d="M7 2h10M5 6h14" />
                      <rect height="12" rx="2" width="18" x="3" y="10" />
                    </g>
                  </svg>
                </div>
                <div class="grid flex-1 text-left text-sm leading-tight">
                  <span class="truncate font-semibold">{getOpenApi()?.name}</span>
                  <span class="truncate text-xs">{getOpenApi()?.openApiUrl}</span>
                </div>
                <svg class="ml-auto size-4" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="m7 15l5 5l5-5M7 9l5-5l5 5" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" />
                </svg>
              </SidebarMenuButton>
            )}
          />
          <DropdownMenuPortal>
            <DropdownMenuContent class="w-[--kb-popper-anchor-width] min-w-56 rounded-lg">
              <DropdownMenuGroup>
                <DropdownMenuGroupLabel class="text-muted-foreground text-xs">Teams</DropdownMenuGroupLabel>
                <For each={settings.openApis}>
                  {(openApi, index) => (
                    <DropdownMenuItem class="gap-2 p-2" onClick={() => setOpenApi(openApi)}>
                      <div class="flex size-6 items-center justify-center rounded-sm border">
                        <svg class="size-4 shrink-0" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">
                            <path d="M7 2h10M5 6h14" />
                            <rect height="12" rx="2" width="18" x="3" y="10" />
                          </g>
                        </svg>
                      </div>
                      {openApi.name}
                      <DropdownMenuShortcut>⌘{index() + 1}</DropdownMenuShortcut>
                    </DropdownMenuItem>
                  )}
                </For>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem class="gap-2 p-2">
                <div class="bg-background flex size-6 items-center justify-center rounded-md border">
                  <svg class="size-4" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M5 12h14m-7-7v14" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" />
                  </svg>
                </div>
                <div class="text-muted-foreground font-medium">Add team</div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenuPortal>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
};

export default TeamSwitcher;
