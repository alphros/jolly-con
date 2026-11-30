import {
    createMemo,
    createSignal,
    onCleanup,
    onMount,
    type Component,
    type JSX,
} from "solid-js";
import DPad from "./control/DPad";
import Analog from "./control/Analog";
import Button from "./control/Button";
import { InputType } from "../util/inputManager";
import WSManager from "../util/websocketManager";
import Positioner from "./Positioner";
import styles from "./Layout.module.css";
import { SCREEN_HEIGHT } from "../util/touchHandler";
import FaceBtnGridLayout from "./GridLayout";

export interface ILayoutProps {}

const Layout: Component<ILayoutProps> = (props: ILayoutProps) => {
    const resizeListenerFn = () => {
        setScreenHeight(window.innerHeight);
    };
    const websocket = new WSManager();
    const [screenHeight, setScreenHeight] = createSignal(window.innerHeight);

    const divStyle: JSX.CSSProperties = {
        height: "100vh",
        width: "100vw",
        display: "flex",
        "flex-direction": "row",
        "align-content": "center",
        "justify-content": "space-between",
    };

    const divPanelStyle = createMemo(() => {
        const tmp: JSX.CSSProperties = {
            transform: "scale(1)",
        };

        tmp.transform = `scale(${screenHeight() / SCREEN_HEIGHT})`;

        return tmp;
    });

    const send = (bytes: Uint8Array) => {
        if (websocket && websocket.isReady) {
            websocket.send(bytes);
        }
    };

    onMount(() => {
        window.addEventListener("resize", resizeListenerFn);
    });

    onCleanup(() => {
        window.removeEventListener("resize", resizeListenerFn);
    });

    return (
        <div style={{ display: "flex", "flex-direction": "row" }}>
            <div style={divStyle}>
                <div class={`${styles["left-panel"]}`} style={divPanelStyle()}>
                    <Positioner x={40} y={40}>
                        <DPad
                            inputTypeUp={InputType.DPAD_U}
                            inputTypeDown={InputType.DPAD_D}
                            inputTypeLeft={InputType.DPAD_L}
                            inputTypeRight={InputType.DPAD_R}
                            send={send}
                        ></DPad>
                    </Positioner>

                    <Positioner x={240} y={350}>
                        <Analog
                            inputTypeX={InputType.STICK_LX}
                            inputTypeY={InputType.STICK_LY}
                            send={send}
                        ></Analog>
                    </Positioner>
                </div>
                <div class={`${styles["right-panel"]}`} style={divPanelStyle()}>
                    <Positioner x={40} y={40} isRight>
                        <FaceBtnGridLayout send={send}>
                            <Button
                                inputType={InputType.A}
                                send={send}
                            ></Button>
                            <Button
                                inputType={InputType.B}
                                send={send}
                            ></Button>
                            <Button
                                inputType={InputType.X}
                                send={send}
                            ></Button>
                            <Button
                                inputType={InputType.Y}
                                send={send}
                            ></Button>
                        </FaceBtnGridLayout>
                    </Positioner>

                    <Positioner x={240} y={350} isRight>
                        <Analog
                            inputTypeX={InputType.STICK_RX}
                            inputTypeY={InputType.STICK_RY}
                            send={send}
                        ></Analog>
                    </Positioner>
                </div>
            </div>
        </div>
    );
};

export default Layout;
