import { callable } from "@decky/api";
import {
    DialogLabel,
    Dropdown,
    DropdownOption,
    PanelSectionRow,
    SingleDropdownOption,
} from "@decky/ui";
import { useEffect, useState } from "react";
import Config from "../hook/config";
import { useHookState } from "../hook/hook";

interface HostSelectProps {}

const getIpList = callable<[], string[]>("fetch_iplist");

export default function HostSelect(_props: HostSelectProps) {
    const [options, setOptions] = useState<DropdownOption[]>([]);
    const [addr, setAddr, initValue] = useHookState(
        new Config("host_selected"),
    );

    useEffect(() => {
        getIpList().then((list) => {
            const tmpOptList: DropdownOption[] = [];
            const tmpList: string[] = [];
            let tmpSelected = "";

            list.map((val) => {
                const tmpOpt: SingleDropdownOption = {
                    data: val,
                    label: val,
                };
                tmpOptList.push(tmpOpt);
                tmpList.push(tmpOpt.data);
                if (tmpOpt.data != "127.0.0.1" && tmpSelected == "") {
                    tmpSelected = tmpOpt.data;
                }
            });

            setOptions(tmpOptList);

            initValue
                .then((val) => {
                    if (!tmpList.includes(val)) {
                        setAddr(tmpSelected);
                    }
                })
                .catch(() => {
                    setAddr(tmpSelected);
                });
        });
    }, []);

    const change = (value: SingleDropdownOption) => {
        setAddr(value.data);
    };

    return (
        <PanelSectionRow>
            <DialogLabel>Local Area Network (LAN)</DialogLabel>
            <Dropdown
                menuLabel="Address"
                onChange={change}
                rgOptions={options}
                selectedOption={addr}
                strDefaultLabel="No Connections Available"
            ></Dropdown>
        </PanelSectionRow>
    );
}
