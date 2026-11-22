import { useEffect, useState } from "react";

import { addEventListener, callable } from "@decky/api";
import { PanelSectionRow, ToggleField } from "@decky/ui";

export interface ServerSwitchProps {
    status: ServerStatus;
    setStatus: React.Dispatch<React.SetStateAction<ServerStatus>>;
}

const startServer = callable<[], void>("start_server");
const stopServer = callable<[], void>("stop_server");
const getActiveProcs = callable<[], number>("fetch_processes");

export default function ServerSwitch(props: ServerSwitchProps) {
    const [checked, setChecked] = useState<boolean>(false);
    const [disabled, setDisabled] = useState<boolean>(false);

    useEffect(() => {
        switch (props.status) {
            case "starting":
                setDisabled(true);
                setChecked(true);
                return;
            case "started":
                setDisabled(false);
                setChecked(true);
                return;
            case "stopping":
                setDisabled(true);
                setChecked(false);
                return;
            case "stopped":
                setDisabled(false);
                setChecked(false);
                return;
            default:
                return props.status;
        }
    }, [props.status]);

    useEffect(() => {
        getActiveProcs().then((activeProcs) => {
            if (activeProcs > 0) {
                props.setStatus("started");
            }
        });

        const statusEvent = addEventListener("server_status", (status) =>
            props.setStatus(status),
        );

        return () => {
            removeEventListener("status_event", statusEvent);
        };
    }, []);

    const changeEvent = (checked: boolean) => {
        if (checked) {
            startServer();
        } else {
            stopServer();
        }
    };

    return (
        <PanelSectionRow>
            <ToggleField
                checked={checked}
                disabled={disabled}
                onChange={changeEvent}
                label="Enable Jolly-Con"
                description="Avoid using this on public networks. Remember to switch off when not in use!"
            ></ToggleField>
        </PanelSectionRow>
    );
}
