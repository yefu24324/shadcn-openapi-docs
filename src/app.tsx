import "./app.css";
import { DashboardPage } from "./app/dashboard/page";
import { SettingsProvider } from "./components/settings/settings-context";

const App = () => {
  return (
    <div class="bg-background relative flex min-h-svh flex-col">
      <SettingsProvider>
        <DashboardPage />
      </SettingsProvider>
    </div>
  );
};

export default App;
