import { createStore } from "solid-js/store";

export interface ICursorPos {
    x: number;
    y: number;
    startX: number;
    startY: number;
}

export const [cursorPos, setCursorPos] = createStore<{
    [key: string]: ICursorPos;
}>({});
