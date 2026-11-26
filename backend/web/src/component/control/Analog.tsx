import { createEffect, type Component, type JSX } from "solid-js";
import { buttonValues } from "../../util/buttonSchema";
import { cursorPos } from "../../util/touchHandler";

const analog = "./assets/analog.svg";

interface AnalogProps {
    stickType: "stickL" | "stickR";
}

const Analog: Component<AnalogProps> = (props: AnalogProps) => {
    const divStyle: JSX.CSSProperties = {
        display: "flex",
        perspective: "10cm",
        width: "fit-content",
        height: "fit-content",
        "transform-origin": "center",
        border: "red 1px solid",
        "border-radius": "100%",
        padding: 0,
    };

    let divElem!: HTMLDivElement;

    const updateSize = (ev: Event) => {
        const boundbox = (
            ev.target as HTMLImageElement
        ).getBoundingClientRect();

        divElem.style.paddingLeft =
            divElem.style.paddingRight = `${boundbox.width / 3.0}px`;
        divElem.style.paddingTop =
            divElem.style.paddingBottom = `${boundbox.height / 3.0}px`;
    };

    const isWithin = (
        cursorPos: { x: number; y: number },
        elemPos: { x: number; y: number },
        radius: number,
    ) => {
        const [cpx, cpy, epx, epy, sq] = [
            cursorPos.x,
            cursorPos.y,
            elemPos.x,
            elemPos.y,
            (val: number) => Math.pow(val, 2),
        ];

        return sq(cpx - epx) + sq(cpy - epy) <= sq(radius);
    };

    createEffect(() => {
        const boundbox = divElem.getBoundingClientRect();
        const [midX, midY, radius] = [
            boundbox.right - boundbox.width / 2.0,
            boundbox.bottom - boundbox.height / 2.0,
            boundbox.width / 2.0,
        ];

        buttonValues[1](`${props.stickType}x`, 0);
        buttonValues[1](`${props.stickType}y`, 0);

        for (const key in cursorPos) {
            const { startX, startY, x, y } = cursorPos[key];

            if (
                isWithin({ x: startX, y: startY }, { x: midX, y: midY }, radius)
            ) {
                buttonValues[1](`${props.stickType}x`, 1);
            }
        }
    });

    return (
        <div style={divStyle} ref={divElem}>
            <img src={analog} onload={updateSize}></img>
        </div>
    );
};

export default Analog;
