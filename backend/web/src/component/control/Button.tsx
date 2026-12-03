import {
    createEffect,
    createMemo,
    createSignal,
    type Component,
    type JSX,
} from "solid-js";
import { cursorPos } from "../../util/touchHandler";
import { InputAction, setInput, type InputType } from "../../util/inputManager";

// const button = "./assets/button.svg";

interface IButtonProps {
    inputType: InputType;
    image?: string;
    update: (bytes: Uint8Array) => any;
    strict?: boolean;
}

const Button: Component<IButtonProps> = (props: IButtonProps) => {
    const divStyle: JSX.CSSProperties = {
        width: "fit-content",
        height: "fit-content",
        display: "flex",
        flex: "1 1 auto",
        "transform-origin": "center",
        // border: "red 1px solid",
        padding: 0,
    };

    const [isPressed, setIsPressed] = createSignal(false);
    const imgStyle = createMemo(() => {
        const style: JSX.CSSProperties = {
            "transform-origin": "center",
            transition: "scale 0.1s ease-out",
        };

        style.scale = isPressed() ? "0.9" : "1";

        return style;
    });

    let imgElem!: HTMLImageElement;
    let divElem!: HTMLDivElement;

    const isWithin = (value: number, min: number, max: number) => {
        return value >= min && value <= max;
    };

    createEffect(() => {
        const boundbox = divElem.getBoundingClientRect();

        let isCurrentPressed = false;
        for (const key in cursorPos) {
            const pos = cursorPos[key];

            const [chkX, chkY] = props.strict
                ? [pos.startX, pos.startY]
                : [pos.x, pos.y];

            if (
                isWithin(chkX, boundbox.left, boundbox.right) &&
                isWithin(chkY, boundbox.top, boundbox.bottom)
            ) {
                isCurrentPressed = true;
                break;
            }
        }

        // buttonValues[1](props.buttonType, isPressed);
        setIsPressed(isCurrentPressed);
    });

    createEffect(() => {
        // console.log(`Pressed ${props.inputType}`)
        props.update(
            setInput(
                props.inputType,
                isPressed() ? InputAction.PRESSED : InputAction.RELEASED,
            ),
        );
    });

    const intervalToggle = () => {
        setIsPressed(!isPressed());
    };

    return (
        <div
            ref={divElem}
            style={divStyle}
            oncontextmenu={() => {
                setInterval(intervalToggle, 20);
            }}
        >
            <img
                ref={imgElem}
                src={`./assets/${props.image ?? "button.svg"}`}
                style={imgStyle()}
            ></img>
        </div>
    );
};

export default Button;
