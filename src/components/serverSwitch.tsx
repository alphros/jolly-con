import { useEffect, useState } from "react";

import {
    addEventListener,
    callable,
    removeEventListener,
    toaster,
} from "@decky/api";
import { PanelSectionRow, ToggleField } from "@decky/ui";
import { FaExclamationTriangle } from "react-icons/fa";

export interface ServerSwitchProps {
    status: ServerStatus;
    setStatus: React.Dispatch<React.SetStateAction<ServerStatus>>;
}

const startServer = callable<[], void>("start_server");
const stopServer = callable<[], void>("stop_server");
const getActiveProcs = callable<[], number>("fetch_processes");

const toastStyle: React.CSSProperties = {
    wordWrap: "break-word",
    textWrap: "pretty",
};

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

        const errorEvent = addEventListener("server_error", (err) =>
            toaster.toast({
                title: "Jolly-Con failed to start",
                body: err,
                icon: <FaExclamationTriangle></FaExclamationTriangle>,
            }),
        );

        return () => {
            removeEventListener("server_status", statusEvent);
            removeEventListener("server_error", errorEvent);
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
                description="Avoid using this on public networks. Switch off when not in use!"
            ></ToggleField>
        </PanelSectionRow>
    );
}
