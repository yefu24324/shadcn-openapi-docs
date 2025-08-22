import type { CollapsibleRootProps } from "@kobalte/core/collapsible";
import { createMemo, createSignal, For, Show } from "solid-js";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { useOpenapiContext } from "@/openapi/openapi-context";

interface ApiEndpoint {
  title: string;
  url: string;
  method: string;
  path: string;
  tag: string;
  description?: string;
}

interface ApiGroup {
  title: string;
  items: ApiEndpoint[];
}

interface FilterState {
  methods: string[];
  tags: string[];
  showDeprecated: boolean;
}

export function NavApiExplorer() {
  const { openapi } = useOpenapiContext();
  const [searchQuery, setSearchQuery] = createSignal("");
  const [filters, setFilters] = createSignal<FilterState>({
    methods: [],
    showDeprecated: true,
    tags: [],
  });
  const [openGroups, setOpenGroups] = createSignal<Set<string>>(new Set());

  const allEndpoints = createMemo(() => {
    const doc = openapi();
    if (!doc || !doc.paths) return [];

    const endpoints: ApiEndpoint[] = [];

    Object.entries(doc.paths).forEach(([path, pathItem]) => {
      if (!pathItem) return;

      Object.entries(pathItem).forEach(([method, operation]) => {
        if (!operation || typeof operation !== "object" || !("tags" in operation)) return;

        const tags = operation.tags || ["Default"];
        const summary = operation.summary || `${method.toUpperCase()} ${path}`;
        const description = operation.description || "";

        tags.forEach((tag) => {
          endpoints.push({
            description: description,
            method: method.toUpperCase(),
            path: path,
            tag: tag,
            title: summary,
            url: `#${method}-${path}`,
          });
        });
      });
    });

    return endpoints;
  });

  const filteredEndpoints = createMemo(() => {
    const endpoints = allEndpoints();
    const query = searchQuery().toLowerCase();
    const currentFilters = filters();

    return endpoints.filter((endpoint) => {
      // Search filter
      if (
        query &&
        !endpoint.title.toLowerCase().includes(query) &&
        !endpoint.path.toLowerCase().includes(query) &&
        !endpoint.description?.toLowerCase().includes(query)
      ) {
        return false;
      }

      // Method filter
      if (currentFilters.methods.length > 0 && !currentFilters.methods.includes(endpoint.method)) {
        return false;
      }

      // Tag filter
      if (currentFilters.tags.length > 0 && !currentFilters.tags.includes(endpoint.tag)) {
        return false;
      }

      return true;
    });
  });

  const groupedPaths = createMemo(() => {
    const endpoints = filteredEndpoints();
    const groups: { [key: string]: ApiEndpoint[] } = {};

    endpoints.forEach((endpoint) => {
      if (!groups[endpoint.tag]) {
        groups[endpoint.tag] = [];
      }
      groups[endpoint.tag].push(endpoint);
    });

    return Object.entries(groups).map(([tag, items]) => ({
      items: items,
      title: tag,
    }));
  });

  const availableMethods = createMemo(() => {
    return [...new Set(allEndpoints().map((e) => e.method))].sort();
  });

  const availableTags = createMemo(() => {
    return [...new Set(allEndpoints().map((e) => e.tag))].sort();
  });

  /** 请求方式颜色 */
  const getMethodColor = (method: string) => {
    switch (method) {
      case "GET":
        return "text-green-600";
      case "POST":
        return "text-blue-600";
      case "PUT":
        return "text-yellow-600";
      case "DELETE":
        return "text-red-600";
      case "PATCH":
        return "text-purple-600";
      default:
        return "text-gray-600";
    }
  };

  /** 请求方式图标 */
  const getMethodIcon = (method: string) => {
    switch (method) {
      case "GET":
        return "GET";
      case "POST":
        return "POST";
      case "PUT":
        return "PUT";
      case "DELETE":
        return "DEL";
      case "PATCH":
        return "PATCH";
      default:
        return method;
    }
  };

  const toggleMethodFilter = (method: string) => {
    setFilters((prev) => ({
      ...prev,
      methods: prev.methods.includes(method) ? prev.methods.filter((m) => m !== method) : [...prev.methods, method],
    }));
  };

  const toggleTagFilter = (tag: string) => {
    setFilters((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag) ? prev.tags.filter((t) => t !== tag) : [...prev.tags, tag],
    }));
  };

  const clearAllFilters = () => {
    setFilters({
      methods: [],
      showDeprecated: true,
      tags: [],
    });
    setSearchQuery("");
  };

  const toggleGroup = (groupTitle: string) => {
    setOpenGroups((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(groupTitle)) {
        newSet.delete(groupTitle);
      } else {
        newSet.add(groupTitle);
      }
      return newSet;
    });
  };

  return (
    <SidebarGroup>
      {/* 搜索和过滤控件 */}
      <div class="space-y-2">
        <div class="relative flex items-center gap-1">
          {/* 搜索输入 */}
          <div class="relative flex-1">
            <svg
              class="absolute left-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground"
              fill="none"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
            <input
              class="w-full pl-8 pr-2 py-1.5 text-sm border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring"
              onInput={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索 API..."
              type="text"
              value={searchQuery()}
            />
          </div>

          {/* 高级过滤弹窗 */}
          <Popover placement="bottom-start">
            <PopoverTrigger
              aria-label="高级过滤"
              as="button"
              class="p-1.5 rounded-md border border-border bg-background hover:bg-accent hover:text-accent-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            >
              <svg
                class="w-4 h-4"
                fill="none"
                stroke="currentColor"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <polygon points="22,3 2,3 10,12.46 10,19 14,21 14,12.46" />
              </svg>
            </PopoverTrigger>
            <PopoverContent class="w-80 p-4">
              <div class="space-y-4">
                <div class="flex items-center justify-between">
                  <h3 class="font-semibold text-sm">高级过滤</h3>
                  <button class="text-xs text-muted-foreground hover:text-foreground" onClick={clearAllFilters}>
                    清除全部
                  </button>
                </div>

                {/* Method Filter */}
                <div>
                  <h4 class="text-sm font-medium mb-2">请求方法</h4>
                  <div class="flex flex-wrap gap-1">
                    <For each={availableMethods()}>
                      {(method) => (
                        <button
                          class={`px-2 py-1 text-xs rounded border transition-colors ${
                            filters().methods.includes(method)
                              ? "bg-primary text-primary-foreground border-primary"
                              : "bg-background hover:bg-accent border-border"
                          } ${getMethodColor(method)}`}
                          onClick={() => toggleMethodFilter(method)}
                        >
                          {method}
                        </button>
                      )}
                    </For>
                  </div>
                </div>

                {/* Tag Filter */}
                <div>
                  <h4 class="text-sm font-medium mb-2">标签</h4>
                  <div class="max-h-32 overflow-y-auto">
                    <div class="flex flex-wrap gap-1">
                      <For each={availableTags()}>
                        {(tag) => (
                          <button
                            class={`px-2 py-1 text-xs rounded border transition-colors ${
                              filters().tags.includes(tag) ? "bg-primary text-primary-foreground border-primary" : "bg-background hover:bg-accent border-border"
                            }`}
                            onClick={() => toggleTagFilter(tag)}
                          >
                            {tag}
                          </button>
                        )}
                      </For>
                    </div>
                  </div>
                </div>

                {/* Active Filter Count */}
                <Show when={filters().methods.length > 0 || filters().tags.length > 0}>
                  <div class="pt-2 border-t text-xs text-muted-foreground">已选择 {filters().methods.length + filters().tags.length} 个过滤条件</div>
                </Show>
              </div>
            </PopoverContent>
          </Popover>
        </div>

        {/* Active Filters Display */}
        <Show when={searchQuery() || filters().methods.length > 0 || filters().tags.length > 0}>
          <div class="flex flex-wrap gap-1 text-xs">
            <Show when={searchQuery()}>
              <span class="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded">
                搜索: {searchQuery()}
                <button class="hover:text-blue-900" onClick={() => setSearchQuery("")}>
                  ×
                </button>
              </span>
            </Show>
            <For each={filters().methods}>
              {(method) => (
                <span class="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded">
                  {method}
                  <button class="hover:text-green-900" onClick={() => toggleMethodFilter(method)}>
                    ×
                  </button>
                </span>
              )}
            </For>
            <For each={filters().tags}>
              {(tag) => (
                <span class="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-700 rounded">
                  {tag}
                  <button class="hover:text-purple-900" onClick={() => toggleTagFilter(tag)}>
                    ×
                  </button>
                </span>
              )}
            </For>
          </div>
        </Show>
      </div>

      <SidebarGroupLabel>API 探索器</SidebarGroupLabel>

      <SidebarMenu>
        <For each={groupedPaths()}>
          {(group) => (
            <Collapsible
              as={(props: CollapsibleRootProps) => (
                <SidebarMenuItem {...props}>
                  <CollapsibleTrigger<typeof SidebarMenuButton>
                    as={(props) => (
                      <SidebarMenuButton {...props} class="aria-expanded:[&>svg:last-of-type]:rotate-90" tooltip={group.title}>
                        <span>{group.title}</span>
                        <svg class="ml-auto transition-transform duration-200" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path d="m9 18l6-6l-6-6" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" />
                        </svg>
                      </SidebarMenuButton>
                    )}
                  />
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      <For each={group.items}>
                        {(endpoint) => (
                          <SidebarMenuSubItem>
                            <SidebarMenuSubButton as="a" href={endpoint.url}>
                              <span class={`w-7 text-xs font-mono mr-2 ${getMethodColor(endpoint.method)}`}>{getMethodIcon(endpoint.method)}</span>
                              <span class="flex-1 truncate">{endpoint.title}</span>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        )}
                      </For>
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              )}
              open={openGroups().has(group.title)}
              onOpenChange={() => toggleGroup(group.title)}
            />
          )}
        </For>
      </SidebarMenu>
    </SidebarGroup>
  );
}
