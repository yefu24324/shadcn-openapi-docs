import { Select, SelectContent, SelectItem, SelectLabel, SelectPortal, SelectTrigger, SelectValue } from "@repo/tailwindcss/ui/v4/select";
import type { Environment } from "@/openapi/api-doc-debug";

export function AppSettings() {
  return (
    <Select<Environment>
      itemComponent={(props) => (
        <SelectItem item={props.item}>
          <SelectLabel>
            <div class="font-medium">{props.item.rawValue.label}</div>
            <div class="text-xs text-muted-foreground truncate">{props.item.rawValue.baseUrl}</div>
          </SelectLabel>
        </SelectItem>
      )}
      onChange={setEnvironment}
      options={environments}
      optionTextValue="label"
      optionValue="value"
      placeholder="选择环境"
      placement="bottom-start"
      value={environment()}
    >
      <SelectTrigger class="h-8 text-xs">
        <SelectValue<Environment>>{(state) => state.selectedOption().baseUrl}</SelectValue>
      </SelectTrigger>
      <SelectPortal>
        <SelectContent />
      </SelectPortal>
    </Select>
  );
}
