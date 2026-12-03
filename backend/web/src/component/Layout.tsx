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
import Trigger from "./control/Trigger";

// export interface ILayoutProps {}

const Layout: Component = () => {
    let preparedPayload: number[] = [];
    let intervalHandle = -1;
    let divElem!: HTMLDivElement;

    const resizeListenerFn = () => {
        setScreenHeight(window.innerHeight);
        setScreenWidth(window.innerWidth);
    };
    const websocket = new WSManager();
    const [isFullscreen, setIsFullscreen] = createSignal(
        document.fullscreenElement ? true : false,
    );
    const [screenHeight, setScreenHeight] = createSignal(window.innerHeight);
    const [screenWidth, setScreenWidth] = createSignal(window.innerWidth);

    const divStyle: JSX.CSSProperties = {
        height: "100vh",
        width: "100vw",
        display: "flex",
        "flex-direction": "row",
        "align-content": "center",
        "justify-content": "space-between",
    };

    const scaleRatio = createMemo(() => {
        const ratio = screenHeight() / screenWidth();

        if (ratio < 0.5) {
            return screenHeight() / SCREEN_HEIGHT;
        } else {
            return screenWidth() / SCREEN_HEIGHT / 2.0;
        }
    });

    const divPanelStyle = createMemo(() => {
        const tmp: JSX.CSSProperties = {
            transform: "scale(1)",
        };

        tmp.transform = `scale(${scaleRatio()})`;

        return tmp;
    });

    const update = (bytes: Uint8Array) => {
        preparedPayload.push(...bytes);
    };

    const send = () => {
        if (websocket && websocket.isReady && preparedPayload.length > 0) {
            websocket.send(new Uint8Array(preparedPayload));
            preparedPayload = [];
        }
    };

    onMount(() => {
        window.addEventListener("resize", resizeListenerFn);
        // intervalHandle = requestAnimationFrame(send);
        intervalHandle = setInterval(send, 20);
    });

    onCleanup(() => {
        window.removeEventListener("resize", resizeListenerFn);

        // cancelAnimationFrame(intervalHandle);
        clearInterval(intervalHandle);
    });

    const fullscreenToggle = () => {
        if (document.fullscreenElement) {
            document.exitFullscreen();
            setIsFullscreen(false);
        } else {
            document.documentElement.requestFullscreen();
            setIsFullscreen(true);
        }
    };

    return (
        <div
            style={{
                display: "flex",
                "flex-direction": "row",
            }}
            ref={divElem}
        >
            <div style={divStyle}>
                <div class={`${styles["left-panel"]}`} style={divPanelStyle()}>
                    <Positioner x={0} y={0}>
                        <Button
                            inputType={InputType.L1}
                            image="lbtn.svg"
                            update={update}
                        ></Button>
                    </Positioner>
                    <Positioner x={200} y={0}>
                        <Button
                            inputType={InputType.L3}
                            image="l3btn.svg"
                            update={update}
                        ></Button>
                    </Positioner>
                    <Positioner x={0} y={355}>
                        <Trigger
                            inputType={InputType.TRIGGER_L}
                            image="ltriggerinner.svg"
                            bgImage="ltrigger.svg"
                            update={update}
                        ></Trigger>
                    </Positioner>
                    <Positioner x={40} y={100}>
                        <DPad
                            inputTypeUp={InputType.DPAD_U}
                            inputTypeDown={InputType.DPAD_D}
                            inputTypeLeft={InputType.DPAD_L}
                            inputTypeRight={InputType.DPAD_R}
                            update={update}
                        ></DPad>
                    </Positioner>

                    <Positioner x={240} y={300}>
                        <Analog
                            inputTypeX={InputType.STICK_LX}
                            inputTypeY={InputType.STICK_LY}
                            scale={scaleRatio()}
                            update={update}
                        ></Analog>
                    </Positioner>
                    <Positioner x={450} y={0}>
                        <Button
                            inputType={InputType.SELECT}
                            image="selectbtn.svg"
                            update={update}
                            strict
                        ></Button>
                    </Positioner>
                </div>
                <div
                    class={`${styles["center-panel"]}`}
                    style={divPanelStyle()}
                >
                    <Positioner x={-23} y={10}>
                        <img
                            onclick={fullscreenToggle}
                            ontouchstart={fullscreenToggle}
                            src={`./assets/fullscreen${isFullscreen() ? "alt" : ""}.svg`}
                        ></img>
                    </Positioner>
                    <Positioner x={-75} y={170}>
                        <Button
                            inputType={InputType.MODE}
                            image="steam.svg"
                            update={update}
                            strict
                        ></Button>
                    </Positioner>
                </div>
                <div class={`${styles["right-panel"]}`} style={divPanelStyle()}>
                    <Positioner x={0} y={0} isRight>
                        <Button
                            inputType={InputType.R1}
                            image="rbtn.svg"
                            update={update}
                        ></Button>
                    </Positioner>
                    <Positioner x={200} y={0} isRight>
                        <Button
                            inputType={InputType.R3}
                            image="r3btn.svg"
                            update={update}
                        ></Button>
                    </Positioner>
                    <Positioner x={0} y={355} isRight>
                        <Trigger
                            inputType={InputType.TRIGGER_R}
                            image="rtriggerinner.svg"
                            bgImage="rtrigger.svg"
                            update={update}
                        ></Trigger>
                    </Positioner>
                    <Positioner x={40} y={100} isRight>
                        <FaceBtnGridLayout send={update}></FaceBtnGridLayout>
                    </Positioner>

                    <Positioner x={240} y={300} isRight>
                        <Analog
                            inputTypeX={InputType.STICK_RX}
                            inputTypeY={InputType.STICK_RY}
                            scale={scaleRatio()}
                            update={update}
                        ></Analog>
                    </Positioner>
                    <Positioner x={450} y={0} isRight>
                        <Button
                            inputType={InputType.START}
                            image="startbtn.svg"
                            update={update}
                            strict
                        ></Button>
                    </Positioner>
                </div>
            </div>
        </div>
    );
};

export default Layout;
