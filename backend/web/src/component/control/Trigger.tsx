import {
    createEffect,
    createMemo,
    createSignal,
    on,
    type Component,
    type JSX,
} from "solid-js";
import { cursorPos } from "../../util/touchHandler";
import { InputAction, setInput, type InputType } from "../../util/inputManager";

interface ITriggerProps {
    inputType: InputType;
    image: string;
    bgImage: string;
    update: (val: Uint8Array) => any;
}

const MAX_VALUE = 126;
const MIN_VALUE = -127;

const Trigger: Component<ITriggerProps> = (props: ITriggerProps) => {
    const divStyle: JSX.CSSProperties = {
        display: "flex",
        width: "fit-content",
        height: "fit-content",
        "transform-origin": "center",
        // border: "red 1px solid",
        padding: 0,
        "background-image": `url(./assets/${props.bgImage})`,
        "background-size": "100% 100%",
        "background-clip": "none",
    };

    let divElem!: HTMLDivElement;
    let imgElem!: HTMLImageElement;

    const [triggerValue, setTriggerValue] = createSignal(0);

    const imgStyle = createMemo(
        on([triggerValue], (): JSX.CSSProperties => {
            const boundingbox = divElem?.getBoundingClientRect();

            const style: JSX.CSSProperties = {
                position: "relative",
                transition: "clip-path 0.1s ease-out",
            };

            if (boundingbox) {
                const val = triggerValue();

                if (val != 1) {
                    style["clip-path"] =
                        `inset(0px 0px ${Math.floor((1 - 0.7 * val) * 100)}% 0px)`;
                } else {
                    style["clip-path"] = `inset(0)`;
                }
            } else {
                style["clip-path"] = `inset(0px 0px 100% 0px)`;
            }

            // style.transition = triggerValue() == 0 ? "clip-path 0.1s ease-out" : "";

            return style;
        }),
    );

    const isWithin = (value: number, min: number, max: number) => {
        return value >= min && value <= max;
    };

    createEffect(() => {
        const boundbox = divElem.getBoundingClientRect();
        const [start, mid, end] = [
            boundbox.top,
            boundbox.top + (boundbox.height / 10) * 7,
            boundbox.bottom,
        ];

        let tmpVal = 0;

        for (const key in cursorPos) {
            const { startY, startX, y } = cursorPos[key];

            if (
                isWithin(startY, start, end) &&
                isWithin(startX, boundbox.left, boundbox.right)
            ) {
                tmpVal = Math.min(1, Math.max(0, (y - start) / (mid - start)));

                break;
            }
        }

        // console.log(`${tmpX} ${tmpY}`);

        setTriggerValue(tmpVal);
    });

    createEffect(() => {
        props.update(
            setInput(
                props.inputType,
                InputAction.NEUTRAL,
                MIN_VALUE + triggerValue() * (MAX_VALUE - MIN_VALUE),
            ),
        );
    });

    return (
        <div style={divStyle} ref={divElem}>
            <img
                src={`./assets/${props.image}`}
                style={imgStyle()}
                ref={imgElem}
            ></img>
        </div>
    );
};

export default Trigger;
