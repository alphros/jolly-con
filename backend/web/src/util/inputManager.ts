// import { createSignal } from "solid-js";
// import { createStore } from "solid-js/store";

// type TInputSchema = {
//     [key in TInputKeys]: number;
// };

// type IButtonValue = {
//     [key in TInputKeys]?: number | boolean;
// };

// export type TInputKeys =
//     | "dpadU"
//     | "dpadD"
//     | "dpadL"
//     | "dpadR"
//     | "a"
//     | "b"
//     | "x"
//     | "y"
//     | "l1"
//     | "r1"
//     | "l3"
//     | "r3"
//     | "select"
//     | "start"
//     | "stickLx"
//     | "stickLy"
//     | "stickRx"
//     | "stickRy";

// export const buttonValues = createStore<IButtonValue>({});
// export const buttonBytes = createSignal<Uint8Array>(new Uint8Array());

const InputType = {
    DPAD_U: 0,
    DPAD_D: 1,
    DPAD_L: 2,
    DPAD_R: 3,
    A: 4,
    B: 5,
    X: 6,
    Y: 7,
    L1: 8,
    R1: 9,
    L3: 10,
    R3: 11,
    SELECT: 12,
    START: 13,
    STICK_LX: 14,
    STICK_LY: 15,
    STICK_RX: 16,
    STICK_RY: 17,
};

type InputType = (typeof InputType)[keyof typeof InputType];

const InputAction = {
    NEUTRAL: 0,
    PRESSED: 1,
    RELEASED: 2,
};

type InputAction = (typeof InputAction)[keyof typeof InputAction];

// const encodeButton = (button: ButtonTypes, val?: number | boolean): number => {
//     const { offset, length } = mapping[button];
//     if (!val || length <= 0) return 0;

//     const mask = (1 << length) - 1;
//     const rawBits = typeof val === "number" ? val & mask : 1;

//     return rawBits << offset;
// };

// export const buttonAsBytes = () => {
//     let btnBytes = 0;

//     for (const key in buttonValues[0]) {
//         const btnKey = key as ButtonTypes;
//         const value = buttonValues[0][btnKey];
//         btnBytes |= encodeButton(btnKey, value);
//     }

//     // return btnBytes;
//     // buttonBytes[1](btnBytes);
// };

// To use in effect when buttonValues store is changed
// export const packControllerBytes = (): Uint8Array => {
//     const out = new Uint8Array(12);

//     for (const key in buttonValues[0]) {
//         const btnKey = key as TInputKeys;
//         const schema = mapping[btnKey];
//         const val = buttonValues[0][btnKey];
//         if (!schema || !val || schema.length <= 0) continue;

//         const mask = (1 << schema.length) - 1;
//         const bits = typeof val === "number" ? Math.trunc(val) & mask : 1;

//         for (let i = 0; i < schema.length; i++) {
//             const bit = (bits >>> i) & 1;
//             if (bit) {
//                 const bitPos = schema.offset + i;
//                 const byteIndex = bitPos >> 3; // Math.floor(bitPos / 8)
//                 const bitInByte = bitPos & 7; // bitPos % 8
//                 out[byteIndex] |= 1 << bitInByte;
//             }
//         }
//     }

//     buttonBytes[1](out);
//     return out;
// };

const setInput = (
    type: InputType,
    action: InputAction,
    value: number = 0,
    analogBytes: 1 | 2 | 4 = 1,
): Uint8Array => {
    const header = ((type & 0x3f) | ((action & 0x03) << 6)) & 0xff;

    // Digital button event: 1-byte header only
    if (type < InputType.STICK_LX) {
        return new Uint8Array([header]);
    }

    // Analog stick event: header + fixed-width little-endian signed integer
    const clamped = Math.trunc(value);
    const out = new Uint8Array(1 + analogBytes);
    out[0] = header;

    const view = new DataView(out.buffer, out.byteOffset, out.byteLength);
    if (analogBytes === 1) {
        view.setInt8(1, clamped);
    } else if (analogBytes === 2) {
        view.setInt16(1, clamped, true); // little-endian to match `i16::from_le_bytes`
    } else {
        view.setInt32(1, clamped, true); // little-endian to match `i32::from_le_bytes`
    }

    return out;
};

export { setInput, InputAction, InputType };
