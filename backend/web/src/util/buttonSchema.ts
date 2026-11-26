import { createSignal } from "solid-js";
import { createStore } from "solid-js/store";

type IButtonSchema = {
    [key in ButtonTypes]: {
        offset: number;
        length: number;
    };
};

type IButtonValue = {
    [key in ButtonTypes]?: number | boolean;
};

export type ButtonTypes =
    | "dpadU"
    | "dpadD"
    | "dpadL"
    | "dpadR"
    | "a"
    | "b"
    | "x"
    | "y"
    | "l1"
    | "r1"
    | "l3"
    | "r3"
    | "select"
    | "start"
    | "stickLx"
    | "stickLy"
    | "stickRx"
    | "stickRy";

export const buttonValues = createStore<IButtonValue>({});
export const buttonBytes = createSignal<number>(0);

const mapping: IButtonSchema = {
    dpadU: { offset: 0, length: 1 },
    dpadD: { offset: 1, length: 1 },
    dpadL: { offset: 2, length: 1 },
    dpadR: { offset: 3, length: 1 },
    a: { offset: 4, length: 1 },
    b: { offset: 5, length: 1 },
    x: { offset: 6, length: 1 },
    y: { offset: 7, length: 1 },
    l1: { offset: 8, length: 1 },
    r1: { offset: 9, length: 1 },
    l3: { offset: 10, length: 1 },
    r3: { offset: 11, length: 1 },
    select: { offset: 12, length: 1 },
    start: { offset: 13, length: 1 },
    stickLx: { offset: 14, length: 8 },
    stickLy: { offset: 22, length: 8 },
    stickRx: { offset: 30, length: 8 },
    stickRy: { offset: 38, length: 8 },
};

const encodeButton = (button: ButtonTypes, val?: number | boolean): number => {
    const { offset, length } = mapping[button];
    if (!val || length <= 0) return 0;

    const mask = (1 << length) - 1;
    const rawBits = typeof val === "number" ? val & mask : 1;

    return rawBits << offset;
};

// To use in effect when buttonValues store is changed
export const buttonAsBytes = () => {
    let btnBytes = 0;

    for (const key in buttonValues[0]) {
        const btnKey = key as ButtonTypes;
        const value = buttonValues[0][btnKey];
        btnBytes |= encodeButton(btnKey, value);
    }

    // return btnBytes;
    buttonBytes[1](btnBytes);
};
