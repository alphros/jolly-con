import { addEventListener, callable, removeEventListener } from "@decky/api";
import { Entity } from "./hook";

const LISTENER_PREFIX = "config_";
const setConfig = callable<[string, string], void>("set_config");
const getConfig = callable<[string], string>("get_config");

const logger = callable<[string], void>("log");

export default class Config implements Entity {
    private eventListenerList: ((value: string) => void)[] = [];
    private configKey = "";

    public defaultValue: any;
    public fetchedValue: Promise<any>;

    public set = (value: string) => {
        setConfig(this.configKey, value);
    };

    constructor(key: string, defaultValue: any = "") {
        this.configKey = key;
        this.defaultValue = defaultValue;

        this.fetchedValue = getConfig(key).then((val) => {
            if (val) {
                this.set(val);
            }
            return val ?? defaultValue;
        });

        addEventListener(LISTENER_PREFIX + key, this.broadcast);
    }

    private broadcast = (val: string) => {
        for (const key in this.eventListenerList) {
            const callback = this.eventListenerList[key];
            try {
                callback(val);
            } catch (error) {
                logger(`Callback failed in config - ${error}`);
            }
        }
    };

    public addEventListener(callback: (val: string) => any) {
        this.eventListenerList.push(
            addEventListener(LISTENER_PREFIX + this.configKey, callback),
        );
    }

    public cleanup = () => {
        for (const key in this.eventListenerList) {
            const callback = this.eventListenerList[key];
            removeEventListener(
                `${LISTENER_PREFIX}${this.configKey}`,
                callback,
            );
        }
    };
}
