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
    MODE: 14,
    STICK_LX: 15,
    STICK_LY: 16,
    STICK_RX: 17,
    STICK_RY: 18,
    TRIGGER_L: 19,
    TRIGGER_R: 20,
};

type InputType = (typeof InputType)[keyof typeof InputType];

const InputAction = {
    NEUTRAL: 0,
    PRESSED: 1,
    RELEASED: 2,
};

type InputAction = (typeof InputAction)[keyof typeof InputAction];

const setInput = (
    type: InputType,
    action: InputAction,
    value: number = 0,
): Uint8Array => {
    // const header = ((type & 0x3f) | ((action & 0x03) << 6)) & 0xff;
    const header = type;
    const out = new Uint8Array(2);
    out[0] = header;

    if (type < InputType.STICK_LX) {
        out[1] = action === InputAction.PRESSED ? 1 : 2;
        return out;
    }

    const clamped = Math.max(-128, Math.min(127, Math.trunc(value)));
    const view = new DataView(out.buffer, out.byteOffset, out.byteLength);
    view.setInt8(1, clamped);

    return out;
};

export { setInput, InputAction, InputType };
