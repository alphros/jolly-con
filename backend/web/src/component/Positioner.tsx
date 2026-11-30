import {
    createMemo,
    type Component,
    type JSX,
    type JSXElement,
} from "solid-js";

export interface IPositionerProps {
    children: JSXElement;
    x: number;
    y: number;
    isRight?: boolean;
}

const Positioner: Component<IPositionerProps> = (props: IPositionerProps) => {
    const style = createMemo<JSX.CSSProperties>(() => {
        const tmp: JSX.CSSProperties = {
            position: "absolute",
            top: `${props.y}px`,
            "min-width": "300px",
        };

        if (props.isRight) {
            tmp.right = `${props.x}px`;
            tmp["text-align"] = `right`;
            tmp["text-align"] = `-moz-right`;
            tmp["text-align"] = `-webkit-right`;
        } else {
            tmp.left = `${props.x}px`;
            tmp["text-align"] = `left`;
            tmp["text-align"] = `-moz-left`;
            tmp["text-align"] = `-webkit-left`;
        }

        return tmp;
    });

    return (
        <div style={style()}>
            <div>{props.children}</div>
        </div>
    );
};

export default Positioner;
