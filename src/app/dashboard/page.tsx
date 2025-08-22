import { createSignal, onCleanup, onMount } from "solid-js";
import { AppSidebar } from "@/components/app-sidebar";
import { EnvironmentSelect } from "@/components/settings/environment-select";
import { BreadcrumbList, Breadcrumbs, BreadcrumbsItem, BreadcrumbsLink, BreadcrumbsSeparator } from "@/components/ui/breadcrumbs";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { ApiViewer } from "@/openapi/api-viewer";
import { OpenapiProvider } from "@/openapi/openapi-context";

export function DashboardPage() {
  const [method, setMethod] = createSignal("GET");
  const [path, setPath] = createSignal("/api/v1/console/datasets/{dataset_id}/documents/{document_id}/segments");

  const parseHashToMethodAndPath = (hash: string) => {
    // Remove the '#' prefix
    const hashValue = hash.replace("#", "");

    // Find the first dash to split method and path
    const firstDashIndex = hashValue.indexOf("-");

    if (firstDashIndex === -1) {
      return { method: "GET", path: "/" };
    }

    const method = hashValue.substring(0, firstDashIndex).toUpperCase();
    const path = hashValue.substring(firstDashIndex + 1);

    return { method, path };
  };

  const handleHashChange = () => {
    const hash = window.location.hash;
    if (hash) {
      const { method: newMethod, path: newPath } = parseHashToMethodAndPath(hash);
      setMethod(newMethod);
      setPath(newPath);
    }
  };

  onMount(() => {
    // Handle initial hash if present
    handleHashChange();

    // Listen for hash changes
    window.addEventListener("hashchange", handleHashChange);
  });

  onCleanup(() => {
    window.removeEventListener("hashchange", handleHashChange);
  });

  return (
    <SidebarProvider>
      <OpenapiProvider>
        <AppSidebar />
        <SidebarInset>
          <header class="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
            <div class="flex items-center gap-2 px-4">
              <SidebarTrigger class="-ml-1" />
              <Separator class="mr-2 data-[orientation=vertical]:h-4" orientation="vertical" />
              <Breadcrumbs>
                <BreadcrumbList>
                  <BreadcrumbsItem class="hidden md:block">
                    <BreadcrumbsLink href="#">Building Your Application</BreadcrumbsLink>
                  </BreadcrumbsItem>
                  <BreadcrumbsSeparator class="hidden md:block" />
                  <BreadcrumbsItem>{path()}</BreadcrumbsItem>
                </BreadcrumbList>
              </Breadcrumbs>

              <EnvironmentSelect />
            </div>
          </header>
          <div class="flex flex-1 flex-col gap-4 p-4 pt-0">
            <ApiViewer method={method()} path={path()} />
          </div>
        </SidebarInset>
      </OpenapiProvider>
    </SidebarProvider>
  );
}
