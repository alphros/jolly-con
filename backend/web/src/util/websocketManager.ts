export default class WSManager {
    private ws = new WebSocket(`ws://${window.location.host}/ws`);
    public isReady = false;
    public deviceId = 0;

    constructor() {
        this.ws.onopen = () => {
            console.log("Connected");
            this.isReady = true;
            // this.ws.send(JSON.stringify({ type: "hello" }));
        };

        this.ws.onmessage = async (event) => {
            const data: Blob = event.data;
            console.log("Received:", (await data.bytes()).toString());
        };

        this.ws.onerror = (error) => {
            console.error("WebSocket error:", error);
        };

        this.ws.onclose = (event) => {
            console.log(`Closed: ${event.code} ${event.reason}`);
        };
    }

    public send(payload: Uint8Array) {
        this.ws.send(payload as BufferSource);
    }
}
