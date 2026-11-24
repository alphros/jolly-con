import { PanelSectionRow, TextField } from "@decky/ui";
import { useHookState } from "../hook/hook";
import Config from "../hook/config";

export interface PortFieldProps {}

export default function PortField(_props: PortFieldProps) {
    const [port, setPort] = useHookState(new Config("port"));

    return (
        <PanelSectionRow>
            Port
            <TextField
                onChange={(val) => {
                    setPort(val.target.value);
                }}
                value={port}
                mustBeNumeric={true}
            ></TextField>
        </PanelSectionRow>
    );
}
