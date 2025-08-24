import { createSignal } from "solid-js";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogFooter, DialogPortal, DialogTrigger } from "../ui/dialog";
import { Select, SelectContent, SelectIcon, SelectItem, SelectLabel, SelectPortal, SelectTrigger, SelectValue } from "../ui/select";
import { useSettingsContext } from "./settings-context";
import { SettingsModal } from "./settings-modal";
import type { Environment } from "./types";

export function EnvironmentSelect() {
  const { settings, getEnvironment, setEnvironment } = useSettingsContext();
  const [open, setOpen] = createSignal(false);

  if (settings.openApis.length === 0) {
    setOpen(true);
  }

  function onClickClose() {
    if (settings.openApis.length === 0) {
      setOpen(true);
    }
    setOpen(false);
  }

  return (
    <div class="flex items-center gap-2">
      <Select<Environment>
        itemComponent={(props) => (
          <SelectItem item={props.item}>
            <SelectLabel>
              <div class="font-medium">{props.item.rawValue.name}</div>
              <div class="text-xs text-muted-foreground truncate">{props.item.rawValue.baseUrl}</div>
            </SelectLabel>
          </SelectItem>
        )}
        onChange={setEnvironment}
        options={settings.environments}
        optionTextValue="name"
        optionValue="id"
        placeholder="选择环境"
        placement="bottom-start"
        value={getEnvironment()}
      >
        <SelectTrigger class="h-8 text-xs">
          <SelectValue<Environment>>{(state) => state.selectedOption().name}</SelectValue>
          <SelectIcon />
        </SelectTrigger>
        <SelectPortal>
          <SelectContent />
        </SelectPortal>
      </Select>

      <Dialog onOpenChange={setOpen} open={open()}>
        <DialogTrigger as={Button} class="h-8 px-2" size="sm" variant="outline">
          <svg
            class="size-4"
            fill="none"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        </DialogTrigger>
        <DialogPortal>
          <DialogContent class="sm:max-w-6xl max-h-[80vh] overflow-auto">
            <SettingsModal />

            <DialogFooter>
              <Button onClick={onClickClose} variant="outline">
                关闭
              </Button>
              {/* <Button onClick={() => setOpen(false)}>保存</Button> */}
            </DialogFooter>
          </DialogContent>
        </DialogPortal>
      </Dialog>
    </div>
  );
}
