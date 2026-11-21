import { PanelSection, staticClasses } from "@decky/ui";
import { definePlugin } from "@decky/api";

import { FaGamepad } from "react-icons/fa";
import ServerSwitch from "./components/serverSwitch";

// import logo from "../assets/logo.png";

function Content() {
  return (
    <PanelSection>
      <ServerSwitch></ServerSwitch>
      {/* <DropdownItem
        rgOptions={[]}
        selectedOption={undefined}
        contextMenuPositionOptions={{ bGrowToElementWidth: true }}
      ></DropdownItem>
      <PanelSectionRow>
        <div style={{ display: "flex", justifyContent: "center" }}>
          <img src={logo} />
        </div>
      </PanelSectionRow> */}

      {/*<PanelSectionRow>
        <ButtonItem
          layout="below"
          onClick={() => {
            Navigation.Navigate("/decky-plugin-test");
            Navigation.CloseSideMenus();
          }}
        >
          Router
        </ButtonItem>
      </PanelSectionRow>*/}
    </PanelSection>
  );
}

export default definePlugin(() => {
  console.log("Jolly-Con Initializing...");

  // serverApi.routerHook.addRoute("/decky-plugin-test", DeckyPluginRouterTest, {
  //   exact: true,
  // });

  // Add an event listener to the "timer_event" event from the backend
  // const listener = addEventListener<
  //   [test1: string, test2: boolean, test3: number]
  // >("timer_event", (test1, test2, test3) => {
  //   console.log("Template got timer_event with:", test1, test2, test3);
  //   toaster.toast({
  //     title: "template got timer_event",
  //     body: `${test1}, ${test2}, ${test3}`,
  //   });
  // });

  return {
    // The name shown in various decky menus
    name: "Jolly-Con",
    // The element displayed at the top of your plugin's menu
    titleView: <div className={staticClasses.Title}>Jolly-Con</div>,
    // The content of your plugin's menu
    content: <Content />,
    // The icon displayed in the plugin list
    icon: (
      <>
        <FaGamepad />
      </>
    ),
    // The function triggered when your plugin unloads

    onDismount() {
      console.log("Jolly-Con Unloading...");
      // removeEventListener("timer_event", listener);
      // serverApi.routerHook.removeRoute("/decky-plugin-test");
    },
  };
});
