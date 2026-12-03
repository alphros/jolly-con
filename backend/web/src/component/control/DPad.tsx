import {
    createEffect,
    createMemo,
    createSignal,
    type Component,
    type JSX,
} from "solid-js";
import { cursorPos } from "../../util/touchHandler";
import { InputAction, InputType, setInput } from "../../util/inputManager";

const dpad = "./assets/dpad.svg";

interface IDPadProps {
    inputTypeUp: InputType;
    inputTypeDown: InputType;
    inputTypeLeft: InputType;
    inputTypeRight: InputType;
    update: (val: Uint8Array) => any;
}

const DPad: Component<IDPadProps> = (props: IDPadProps) => {
    const divStyle: JSX.CSSProperties = {
        perspective: "5cm",
        width: "fit-content",
        height: "fit-content",
        display: "flex",
        flex: "1 1 auto",
        "transform-origin": "center",
        // border: "red 1px solid",
        "border-radius": "100%",
        padding: 0,
    };

    const [isUpPressed, isDownPressed, isLeftPressed, isRightPressed] = [
        createSignal(false),
        createSignal(false),
        createSignal(false),
        createSignal(false),
    ];

    const imgStyle = createMemo(() => {
        const style: JSX.CSSProperties = {
            // transform: "rotateZ(0deg) rotateX(0deg)",
            margin: 0,
        };

        let [hori, vert] = [0, 0];
        const intensity = 5;
        vert += isUpPressed[0]() ? intensity : 0;
        vert -= isDownPressed[0]() ? intensity : 0;
        hori -= isLeftPressed[0]() ? intensity : 0;
        hori += isRightPressed[0]() ? intensity : 0;

        style.transform = `rotateY(${hori}deg) rotateX(${vert}deg)`;

        return style;
    });

    const [rotation, setRotation] = createSignal<number>(0);
    let imgElem!: HTMLImageElement;
    let divElem!: HTMLDivElement;

    setRotation(0);
    // imgStyle.rotate = `z ${rotation()}rad`;

    const isWithin = (value: number, min: number, max: number) => {
        return value >= min && value <= max;
    };

    createEffect(() => {
        const boundbox = divElem.getBoundingClientRect();

        let [u, d, l, r] = [false, false, false, false];

        for (const key in cursorPos) {
            const pos = cursorPos[key];

            if (
                isWithin(pos.startX, boundbox.left, boundbox.right) &&
                isWithin(pos.startY, boundbox.top, boundbox.bottom)
            ) {
                const [sizeX, sizeY] = [boundbox.width, boundbox.height];

                let [x, y] = [pos.x, pos.y];

                const midX = boundbox.left + sizeX / 2.0;
                const midY = boundbox.top + sizeY / 2.0;

                [x, y] = [x - midX, y - midY];
                [x, y] = [
                    x * Math.cos(-rotation()) - y * Math.sin(-rotation()),
                    x * Math.sin(-rotation()) + y * Math.cos(-rotation()),
                ];

                [x, y] = [x + sizeX / 6.0, y + sizeY / 6.0];

                [x, y] = [
                    Math.floor((x / sizeX) * 3.0),
                    Math.floor((y / sizeY) * 3.0),
                ];

                [u, d, l, r] = [y < 0, y > 0, x < 0, x > 0];

                break;
            }
        }

        // buttonValues[1]("dpadU", u);
        // buttonValues[1]("dpadD", d);
        // buttonValues[1]("dpadL", l);
        // buttonValues[1]("dpadR", r);
        isUpPressed[1](u);
        isDownPressed[1](d);
        isLeftPressed[1](l);
        isRightPressed[1](r);
    });

    [
        { type: props.inputTypeUp, signal: isUpPressed[0] },
        { type: props.inputTypeDown, signal: isDownPressed[0] },
        { type: props.inputTypeLeft, signal: isLeftPressed[0] },
        { type: props.inputTypeRight, signal: isRightPressed[0] },
    ].forEach((set) => {
        createEffect(() => {
            props.update(
                setInput(
                    set.type,
                    set.signal() ? InputAction.PRESSED : InputAction.RELEASED,
                ),
            );
        });
    });

    return (
        <div ref={divElem} style={divStyle}>
            <img ref={imgElem} src={dpad} style={imgStyle()}></img>
        </div>
    );
};

export default DPad;
