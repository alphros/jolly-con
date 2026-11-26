import { createEffect, createSignal, type Component, type JSX } from "solid-js";
import { cursorPos } from "../../util/touchHandler";
import { buttonValues } from "../../util/buttonSchema";

const dpad = "./assets/dpad.svg";

const DPad: Component<{}> = (props) => {
    const divStyle: JSX.CSSProperties = {
        perspective: "10cm",
        width: "fit-content",
        height: "fit-content",
        display: "flex",
        flex: "1 1 auto",
        "transform-origin": "center",
        border: "red 1px solid",
        padding: 0,
    };

    const imgStyle: JSX.CSSProperties = {
        // transform: "rotateZ(0deg) rotateX(0deg)",
        rotate: "",
        margin: 0,
    };

    const [rotation, setRotation] = createSignal<number>(0);
    let imgElem!: HTMLImageElement;
    let divElem!: HTMLDivElement;

    setRotation(0);
    imgStyle.rotate = `z ${rotation()}rad`;

    const isWithin = (value: number, min: number, max: number) => {
        return value >= min && value <= max;
    };

    createEffect(() => {
        const boundbox = divElem.getBoundingClientRect();

        buttonValues[1]("dpadU", false);
        buttonValues[1]("dpadD", false);
        buttonValues[1]("dpadL", false);
        buttonValues[1]("dpadR", false);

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

                buttonValues[1]("dpadU", y < 0);
                buttonValues[1]("dpadD", y > 0);
                buttonValues[1]("dpadL", x < 0);
                buttonValues[1]("dpadR", x > 0);
                break;
            }
        }
    });

    return (
        <div ref={divElem} style={divStyle}>
            <img ref={imgElem} src={dpad} style={imgStyle}></img>
        </div>
    );
};

export default DPad;
