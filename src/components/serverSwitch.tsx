import { ReactNode, useEffect, useMemo, useState } from "react";

import { addEventListener, callable } from "@decky/api";
import { ButtonItem, PanelSectionRow, Toggle, ToggleField } from "@decky/ui";
import { FaHourglass, FaPlay, FaStop } from "react-icons/fa";

export interface ServerSwitchProps {}

const startServer = callable<[], void>("start_server");
const stopServer = callable<[], void>("stop_server");
const getActiveProcs = callable<[], number>("fetch_processes");

const btnLblStyle: React.CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flex: 1,
    width: "100%",
};

export default function ServerSwitch(_props: ServerSwitchProps) {
    const [status, setStatus] = useState<ServerStatus>("stopped");
    const [statusLbl, setStatusLbl] = useState<string>("Start Server");
    const [statusIcon, setStatusIcon] = useState<ReactNode>(<></>);
    const [checked, setChecked] = useState<boolean>(false);
    const [disabled, setDisabled] = useState<boolean>(false);

    useEffect(() => {
        switch (status) {
            case "starting":
                setDisabled(true);
                setChecked(true);
                setStatusIcon(<FaHourglass></FaHourglass>);
                setStatusLbl("Server is starting...");
                return;
            case "started":
                setDisabled(false);
                setChecked(true);
                setStatusLbl("Stop Server");
                setStatusIcon(<FaStop></FaStop>);
                return;
            case "stopping":
                setDisabled(true);
                setChecked(false);
                setStatusLbl("Server is stopping...");
                setStatusIcon(<FaHourglass></FaHourglass>);
                return;
            case "stopped":
                setDisabled(false);
                setChecked(false);
                setStatusLbl("Start Server");
                setStatusIcon(<FaPlay></FaPlay>);
                return;
            default:
                return status;
        }
    }, [status]);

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
            {/* <ButtonItem layout="below" disabled={disabled} onClick={clickEvent}>
                <div style={btnLblStyle}>
                    {statusLbl}
                    {statusIcon}
                </div>
            </ButtonItem> */}
            <ToggleField
                checked={checked}
                disabled={disabled}
                onChange={changeEvent}
                label="Enable Jolly-Con"
                description="Remember to switch this off when not in use!"
            ></ToggleField>
        </PanelSectionRow>
    );
}
