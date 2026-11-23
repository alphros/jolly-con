import { ButtonItem } from "@decky/ui";
import { useMemo } from "react";
import QRCode from "react-qr-code";
import Config from "../hook/config";
import { useHookState } from "../hook/hook";

const css: React.CSSProperties = {
    gap: "4px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "column",
    textAlign: "center",
};

const qrStyle: React.CSSProperties = {
    padding: "2px",
    borderRadius: "5px",
    backgroundColor: "#FFF",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "column",
};

interface QrLinkProps {}

export default function QrLink(_props: QrLinkProps) {
    const [addr] = useHookState(new Config("address"));
    const [port] = useHookState(new Config("port"));

    const qrText = useMemo(() => {
        return `http://${addr}:${port}`;
    }, [addr, port]);

    return (
        <ButtonItem layout="below">
            <div style={css} className="qr-link">
                Access link with an external device.
                <div style={qrStyle}>
                    <QRCode
                        value={qrText}
                        style={qrStyle}
                        level="M"
                        size={124}
                    ></QRCode>
                </div>
                <div>{qrText}</div>
            </div>
        </ButtonItem>
    );
}
