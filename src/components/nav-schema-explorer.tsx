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

interface SchemaItem {
  name: string;
  type: string;
  description?: string;
  url: string;
  category: string;
  properties?: string[];
}

interface SchemaGroup {
  title: string;
  items: SchemaItem[];
}

interface FilterState {
  types: string[];
  categories: string[];
  showDescription: boolean;
}

export function NavSchemaExplorer() {
  const { openapi } = useOpenapiContext();
  const [searchQuery, setSearchQuery] = createSignal("");
  const [filters, setFilters] = createSignal<FilterState>({
    categories: [],
    showDescription: true,
    types: [],
  });
  const [openGroups, setOpenGroups] = createSignal<Set<string>>(new Set());

  const allSchemas = createMemo(() => {
    const doc = openapi();
    if (!doc || !doc.components?.schemas) return [];

    const schemas: SchemaItem[] = [];

    Object.entries(doc.components.schemas).forEach(([name, schema]) => {
      if (!schema || typeof schema !== "object") return;

      // n� schema {�
      let type = "object";
      let category = "Models";
      let properties: string[] = [];

      if ("type" in schema) {
        type = schema.type || "object";
      }

      // 9n schema y�{
      if ("enum" in schema) {
        category = "Enums";
        type = "enum";
      } else if ("allOf" in schema || "oneOf" in schema || "anyOf" in schema) {
        category = "Composite";
        type = "composite";
      } else if (type === "array") {
        category = "Arrays";
      } else if (type === "string" && "format" in schema) {
        category = "Primitives";
      }

      // ��^'

      if ("properties" in schema && typeof schema.properties === "object") {
        properties = Object.keys(schema.properties);
      }

      schemas.push({
        category: category,
        description: ("description" in schema ? schema.description : undefined) as string | undefined,
        name: name,
        properties: properties,
        type: type,
        url: `#schema-${name}`,
      });
    });

    return schemas.sort((a, b) => a.name.localeCompare(b.name));
  });

  const filteredSchemas = createMemo(() => {
    const schemas = allSchemas();
    const query = searchQuery().toLowerCase();
    const currentFilters = filters();

    return schemas.filter((schema) => {
      if (
        query &&
        !schema.name.toLowerCase().includes(query) &&
        !schema.description?.toLowerCase().includes(query) &&
        !schema.properties?.some((prop) => prop.toLowerCase().includes(query))
      ) {
        return false;
      }

      if (currentFilters.types.length > 0 && !currentFilters.types.includes(schema.type)) {
        return false;
      }

      if (currentFilters.categories.length > 0 && !currentFilters.categories.includes(schema.category)) {
        return false;
      }

      return true;
    });
  });

  const groupedSchemas = createMemo(() => {
    const schemas = filteredSchemas();
    const groups: { [key: string]: SchemaItem[] } = {};

    schemas.forEach((schema) => {
      if (!groups[schema.category]) {
        groups[schema.category] = [];
      }
      groups[schema.category].push(schema);
    });

    return Object.entries(groups).map(([category, items]) => ({
      items: items,
      title: category,
    }));
  });

  const availableTypes = createMemo(() => {
    return [...new Set(allSchemas().map((s) => s.type))].sort();
  });

  const availableCategories = createMemo(() => {
    return [...new Set(allSchemas().map((s) => s.category))].sort();
  });

  const getTypeColor = (type: string) => {
    switch (type) {
      case "object":
        return "text-blue-600";
      case "array":
        return "text-green-600";
      case "string":
        return "text-yellow-600";
      case "number":
      case "integer":
        return "text-purple-600";
      case "boolean":
        return "text-red-600";
      case "enum":
        return "text-orange-600";
      case "composite":
        return "text-indigo-600";
      default:
        return "text-gray-600";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "object":
        return "OBJ";
      case "array":
        return "ARR";
      case "string":
        return "STR";
      case "number":
      case "integer":
        return "NUM";
      case "boolean":
        return "BOOL";
      case "enum":
        return "ENUM";
      case "composite":
        return "COMP";
      default:
        return type.toUpperCase().substring(0, 4);
    }
  };

  const toggleTypeFilter = (type: string) => {
    setFilters((prev) => ({
      ...prev,
      types: prev.types.includes(type) ? prev.types.filter((t) => t !== type) : [...prev.types, type],
    }));
  };

  const toggleCategoryFilter = (category: string) => {
    setFilters((prev) => ({
      ...prev,
      categories: prev.categories.includes(category) ? prev.categories.filter((c) => c !== category) : [...prev.categories, category],
    }));
  };

  const clearAllFilters = () => {
    setFilters({
      categories: [],
      showDescription: true,
      types: [],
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
      <div class="space-y-2">
        <div class="relative flex items-center gap-1">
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
              placeholder="Schema..."
              type="text"
              value={searchQuery()}
            />
          </div>

          {/* ا��9� */}
          <Popover placement="bottom-start">
            <PopoverTrigger
              aria-label="ا��"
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
                  <h3 class="font-semibold text-sm">ا��</h3>
                  <button class="text-xs text-muted-foreground hover:text-foreground" onClick={clearAllFilters}></button>
                </div>

                {/* Type Filter */}
                <div>
                  <h4 class="text-sm font-medium mb-2"></h4>
                  <div class="flex flex-wrap gap-1">
                    <For each={availableTypes()}>
                      {(type) => (
                        <button
                          class={`px-2 py-1 text-xs rounded border transition-colors ${
                            filters().types.includes(type) ? "bg-primary text-primary-foreground border-primary" : "bg-background hover:bg-accent border-border"
                          } ${getTypeColor(type)}`}
                          onClick={() => toggleTypeFilter(type)}
                        >
                          {type}
                        </button>
                      )}
                    </For>
                  </div>
                </div>

                {/* Category Filter */}
                <div>
                  <h4 class="text-sm font-medium mb-2"></h4>
                  <div class="max-h-32 overflow-y-auto">
                    <div class="flex flex-wrap gap-1">
                      <For each={availableCategories()}>
                        {(category) => (
                          <button
                            class={`px-2 py-1 text-xs rounded border transition-colors ${
                              filters().categories.includes(category)
                                ? "bg-primary text-primary-foreground border-primary"
                                : "bg-background hover:bg-accent border-border"
                            }`}
                            onClick={() => toggleCategoryFilter(category)}
                          >
                            {category}
                          </button>
                        )}
                      </For>
                    </div>
                  </div>
                </div>

                {/* Active Filter Count */}
                <Show when={filters().types.length > 0 || filters().categories.length > 0}>
                  <div class="pt-2 border-t text-xs text-muted-foreground">� � {filters().types.length + filters().categories.length} *��a�</div>
                </Show>
              </div>
            </PopoverContent>
          </Popover>
        </div>

        {/* Active Filters Display */}
        <Show when={searchQuery() || filters().types.length > 0 || filters().categories.length > 0}>
          <div class="flex flex-wrap gap-1 text-xs">
            <Show when={searchQuery()}>
              <span class="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded">
                ": {searchQuery()}
                <button class="hover:text-blue-900" onClick={() => setSearchQuery("")}>
                  �
                </button>
              </span>
            </Show>
            <For each={filters().types}>
              {(type) => (
                <span class="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded">
                  {type}
                  <button class="hover:text-green-900" onClick={() => toggleTypeFilter(type)}>
                    �
                  </button>
                </span>
              )}
            </For>
            <For each={filters().categories}>
              {(category) => (
                <span class="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-700 rounded">
                  {category}
                  <button class="hover:text-purple-900" onClick={() => toggleCategoryFilter(category)}>
                    �
                  </button>
                </span>
              )}
            </For>
          </div>
        </Show>
      </div>

      <SidebarGroupLabel>Schema 搜索器</SidebarGroupLabel>

      <SidebarMenu>
        <For each={groupedSchemas()}>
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
                        {(schema) => (
                          <SidebarMenuSubItem>
                            <SidebarMenuSubButton as="a" href={schema.url}>
                              <span class={`w-6 text-xs font-mono mr-2 ${getTypeColor(schema.type)}`}>{getTypeIcon(schema.type)}</span>
                              <div class="flex-1 min-w-0">
                                <div class="truncate font-medium">{schema.name}</div>
                                <Show when={schema.description}>
                                  <div class="text-xs text-muted-foreground truncate">{schema.description}</div>
                                </Show>
                                <Show when={schema.properties && schema.properties.length > 0}>
                                  <div class="text-xs text-muted-foreground">{schema.properties!.length} ^'</div>
                                </Show>
                              </div>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        )}
                      </For>
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              )}
              onOpenChange={() => toggleGroup(group.title)}
              open={openGroups().has(group.title)}
            />
          )}
        </For>
      </SidebarMenu>
    </SidebarGroup>
  );
}
