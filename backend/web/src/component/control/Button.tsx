import { createEffect, type Component, type JSX } from "solid-js";
import { buttonValues, type ButtonTypes } from "../../util/buttonSchema";
import { cursorPos } from "../../util/touchHandler";

const button = "./assets/button.svg";

interface ButtonProps {
    buttonType: ButtonTypes;
}

const Button: Component<ButtonProps> = (props: ButtonProps) => {
    const divStyle: JSX.CSSProperties = {
        width: "fit-content",
        height: "fit-content",
        display: "flex",
        flex: "1 1 auto",
        "transform-origin": "center",
        border: "red 1px solid",
        padding: 0,
    };

    const imgStyle: JSX.CSSProperties = {};

    let imgElem!: HTMLImageElement;
    let divElem!: HTMLDivElement;

    const isWithin = (value: number, min: number, max: number) => {
        return value >= min && value <= max;
    };

    createEffect(() => {
        const boundbox = divElem.getBoundingClientRect();

        let isPressed = false;
        for (const key in cursorPos) {
            const pos = cursorPos[key];

            if (
                isWithin(pos.x, boundbox.left, boundbox.right) &&
                isWithin(pos.y, boundbox.top, boundbox.bottom)
            ) {
                isPressed = true;
                break;
            }
        }

        buttonValues[1](props.buttonType, isPressed);
    });

    return (
        <div ref={divElem} style={divStyle}>
            <img ref={imgElem} src={button} style={imgStyle}></img>
        </div>
    );
};

export default Button;
