import { useState, useEffect } from "react";

export interface Entity {
    set: (value: any) => void;
    addEventListener: (callback: (val: string) => any) => void;
    cleanup: () => void;
    defaultValue: any;
    fetchedValue: Promise<any>;
}

type HookState = (obj: Entity) => [any, (val: any) => void, Promise<any>];

export const useHookState: HookState = (obj: Entity) => {
    const [state, setState] = useState(obj.defaultValue);

    useEffect(() => {
        obj.addEventListener(setState);

        return () => {
            obj.cleanup();
        };
    }, []);

    return [state, obj.set, obj.fetchedValue];
};
