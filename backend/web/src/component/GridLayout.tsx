import { For, type Component, type JSX, type JSXElement } from "solid-js";
import Button from "./control/Button";
import { InputType } from "../util/inputManager";

export interface IGridLayoutProps {
    children: JSXElement[];
    send: (val: Uint8Array) => any;
}

const FaceBtnGridLayout: Component<IGridLayoutProps> = (
    props: IGridLayoutProps,
) => {
    const divStyle: JSX.CSSProperties = {
        display: "grid",
        "grid-template-columns": "repeat(3, 90px)",
    };

    return (
        <div style={divStyle}>
            &nbsp;
            <Button inputType={InputType.Y} send={props.send}></Button>
            &nbsp;
            <Button inputType={InputType.X} send={props.send}></Button>
            &nbsp;
            <Button inputType={InputType.B} send={props.send}></Button>
            &nbsp;
            <Button inputType={InputType.A} send={props.send}></Button>
            &nbsp;
        </div>
    );
};

export default FaceBtnGridLayout;
