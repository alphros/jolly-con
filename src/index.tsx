import {
	ErrorBoundary,
	PanelSection,
	PanelSectionRow,
	staticClasses,
} from "@decky/ui";
import { addEventListener, callable, definePlugin } from "@decky/api";
import { FaGamepad } from "react-icons/fa";
import ServerSwitch from "./components/serverSwitch";
import { useEffect, useMemo, useState } from "react";
import HostSelect from "./components/hostSelect";
import QrLink from "./components/qrLink";
import PortField from "./components/portField";

const getActiveProcs = callable<[], number>("fetch_processes");

function Content() {
	const [status, setStatus] = useState<ServerStatus>("stopped");

	useEffect(() => {
		getActiveProcs().then((activeProcs) => {
			if (activeProcs > 0) {
				setStatus("started");
			}
		});

		const statusEvent = addEventListener("server_status", (status) =>
			setStatus(status),
		);

		return () => {
			removeEventListener("server_status", statusEvent);
		};
	}, []);

	const serverSection = useMemo(() => {
		if (status == "started") {
			return (
				<PanelSection>
					<QrLink></QrLink>
				</PanelSection>
			);
		}
		return (
			<PanelSection>
				<h3>Configurations</h3>
				<HostSelect></HostSelect>
				<PortField></PortField>
			</PanelSection>
		);
	}, [status]);

	return (
		<PanelSection>
			<ServerSwitch status={status} setStatus={setStatus}></ServerSwitch>
			<PanelSectionRow>{serverSection}</PanelSectionRow>
		</PanelSection>
	);
}

export default definePlugin(() => {
	console.log("Jolly-Con Initializing...");

	return {
		// The name shown in various decky menus
		name: "Jolly-Con",
		// The element displayed at the top of your plugin's menu
		titleView: <div className={staticClasses.Title}>Jolly-Con</div>,
		// The content of your plugin's menu
		content: (
			<ErrorBoundary>
				<Content />
			</ErrorBoundary>
		),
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
