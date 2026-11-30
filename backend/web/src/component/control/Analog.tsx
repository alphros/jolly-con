import {
    createEffect,
    createMemo,
    createSignal,
    type Component,
    type JSX,
} from "solid-js";
import { cursorPos, SCREEN_HEIGHT } from "../../util/touchHandler";
import { InputAction, setInput, type InputType } from "../../util/inputManager";

const analog = "./assets/analog.svg";

interface AnalogProps {
    inputTypeX: InputType;
    inputTypeY: InputType;
    send: (val: Uint8Array) => any;
}

const MAX_VALUE = 127;

const Analog: Component<AnalogProps> = (props: AnalogProps) => {
    const divStyle: JSX.CSSProperties = {
        display: "flex",
        perspective: "5em",
        width: "fit-content",
        height: "fit-content",
        "transform-origin": "center",
        border: "red 1px solid",
        "border-radius": "100%",
        padding: 0,
    };

    let divElem!: HTMLDivElement;

    const stickX = createSignal(0);
    const stickY = createSignal(0);
    const [valueX, valueY] = [createSignal(0), createSignal(0)];

    const imgStyle = createMemo((): JSX.CSSProperties => {
        const boundingbox = divElem?.getBoundingClientRect();
        const scale = window.innerHeight / SCREEN_HEIGHT;
        const style: JSX.CSSProperties = {
            position: "relative",
            left: stickX[0]() / scale + "px",
            top: stickY[0]() / scale + "px",
        };

        if (boundingbox) {
            style.transform = `rotateX(${(-stickY[0]() / boundingbox.height) * 60}deg)`;
            style.transform += `rotateY(${(stickX[0]() / boundingbox.width) * 60}deg)`;
        }

        style.transition =
            (stickX[0]() | stickY[0]()) == 0
                ? "left 0.1s ease-out, top 0.1s ease-out, transform 0.1s ease-out"
                : "";

        return style;
    });

    const updateSize = (ev: Event) => {
        const boundbox = (
            ev.target as HTMLImageElement
        ).getBoundingClientRect();

        const scale = window.innerHeight / SCREEN_HEIGHT;

        divElem.style.paddingLeft =
            divElem.style.paddingRight = `${boundbox.width / scale / 4.0}px`;
        divElem.style.paddingTop =
            divElem.style.paddingBottom = `${boundbox.height / scale / 4.0}px`;
    };

    const isWithin = (x: number, y: number, radius: number) => {
        return x * x + y * y <= radius * radius;
    };

    const clampToCircle = (x: number, y: number, radius: number) => {
        if (radius <= 0) return { x: 0, y: 0 };

        const distSq = x * x + y * y;
        if (distSq <= radius * radius) {
            return { x, y };
        }

        const scale = radius / Math.sqrt(distSq);
        return {
            x: x * scale,
            y: y * scale,
        };
    };

    createEffect(() => {
        const boundbox = divElem.getBoundingClientRect();
        const [midX, midY, radius] = [
            boundbox.right - boundbox.width / 2.0,
            boundbox.bottom - boundbox.height / 2.0,
            boundbox.width / 2.0,
        ];

        let [tmpX, tmpY] = [0, 0];
        stickX[1](0);
        stickY[1](0);

        for (const key in cursorPos) {
            const { startX, startY, x, y } = cursorPos[key];
            const [startPosX, startPosY] = [startX - midX, startY - midY];
            const [curPosX, curPosY] = [x - midX, y - midY];

            if (isWithin(startPosX, startPosY, radius)) {
                const { x, y } = clampToCircle(curPosX, curPosY, radius);

                stickX[1](x / 2.0);
                stickY[1](y / 2.0);
                tmpX = (x / radius) * MAX_VALUE;
                tmpY = (y / radius) * MAX_VALUE;

                break;
            }
        }

        // console.log(`${tmpX} ${tmpY}`);

        valueX[1](tmpX);
        valueY[1](tmpY);
    });

    [
        { type: props.inputTypeX, signal: valueX[0] },
        { type: props.inputTypeY, signal: valueY[0] },
    ].forEach((set) => {
        createEffect(() => {
            props.send(setInput(set.type, InputAction.NEUTRAL, set.signal()));
        });
    });

    return (
        <div style={divStyle} ref={divElem}>
            <img
                src={analog}
                onload={updateSize}
                onresize={updateSize}
                style={imgStyle()}
            ></img>
        </div>
    );
};

export default Analog;
