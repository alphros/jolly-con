import { type Component, type JSX } from "solid-js";
import Button from "./control/Button";
import { InputType } from "../util/inputManager";

export interface IGridLayoutProps {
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
            <Button
                inputType={InputType.Y}
                image="ybtn.svg"
                update={props.send}
            ></Button>
            &nbsp;
            <Button
                inputType={InputType.X}
                image="xbtn.svg"
                update={props.send}
            ></Button>
            &nbsp;
            <Button
                inputType={InputType.B}
                image="bbtn.svg"
                update={props.send}
            ></Button>
            &nbsp;
            <Button
                inputType={InputType.A}
                image="abtn.svg"
                update={props.send}
            ></Button>
            &nbsp;
        </div>
    );
};

export default FaceBtnGridLayout;
