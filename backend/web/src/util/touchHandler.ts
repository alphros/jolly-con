import { createStore } from "solid-js/store";

export const SCREEN_HEIGHT = 640;

export interface ICursorPos {
    x: number;
    y: number;
    startX: number;
    startY: number;
}

export const [cursorPos, setCursorPos] = createStore<{
    [key: string]: ICursorPos;
}>({});
