import { createSignal, onCleanup, onMount } from "solid-js";
import { cursorPos, setCursorPos } from "./util/touchHandler";
import Layout from "./component/Layout";

function App() {
	const [isMouseDown, setIsMouseDown] = createSignal(false);

	const updateTouch = (ev: TouchEvent) => {
		ev.preventDefault();

		const { touches, changedTouches } = ev;

		if (ev.type == `touchstart`) {
			[...touches].forEach((item) => {
				if (!cursorPos[item.identifier]) {
					setCursorPos(item.identifier, {
						x: item.pageX,
						y: item.pageY,
						startX: item.pageX,
						startY: item.pageY,
					});
				}
			});
		}
		if (ev.type == `touchmove`) {
			[...touches].forEach((item) => {
				setCursorPos(item.identifier, { x: item.pageX, y: item.pageY });
			});
		} else if (ev.type == `touchend`) {
			[...changedTouches]
				.map((val) => val.identifier)
				.forEach((id) => {
					setCursorPos(id, undefined!);
				});
		}
	};

	const updateMouse = (ev: MouseEvent) => {
		ev.preventDefault();

		if (ev.type == `mousedown`) {
			setCursorPos("mouse", {
				x: ev.clientX,
				y: ev.clientY,
				startX: ev.clientX,
				startY: ev.clientY,
			});
			setIsMouseDown(true);
		} else if (ev.type == `mousemove` && isMouseDown()) {
			setCursorPos("mouse", { x: ev.clientX, y: ev.clientY });
		} else if (ev.type == `mouseup`) {
			setCursorPos("mouse", undefined!);
			setIsMouseDown(false);
		}
	};

	// createEffect(() => {
	// 	packControllerBytes();
	// });

	// const send = (bytes: Uint8Array) => {
	// 	if (websocket && websocket.isReady) {
	// 		websocket.send(bytes);
	// 	}
	// };

	// createEffect(
	// 	on([buttonBytes[0]], () => {
	// 		// if (websocket() && websocket().readyState == websocket().OPEN) {
	// 		// 	websocket().send(buttonBytes[0]() as BufferSource);
	// 		// }

	// 		if (websocket && websocket.isReady) {
	// 			websocket.send(buttonBytes[0]());
	// 		}

	// 		// websocket().send("test");
	// 	}),
	// );

	onMount(() => {
		// websocket().binaryType = "arraybuffer";

		["touchstart", "touchmove", "touchend"].forEach((eventName) => {
			const name = eventName as "touchstart" | "touchmove" | "touchend";
			window.addEventListener(name, updateTouch, { passive: false });
		});

		["mousedown", "mousemove", "mouseup"].forEach((eventName) => {
			const name = eventName as "mousedown" | "mousemove" | "mouseup";
			window.addEventListener(name, updateMouse, { passive: false });
		});
	});

	onCleanup(() => {
		["touchstart", "touchmove", "touchend"].forEach((eventName) => {
			const name = eventName as "touchstart" | "touchmove" | "touchend";
			window.removeEventListener(name, updateTouch);
		});

		["mousedown", "mousemove", "mouseup"].forEach((eventName) => {
			const name = eventName as "mousedown" | "mousemove" | "mouseup";
			window.removeEventListener(name, updateMouse);
		});
	});

	return (
		<div>
			{/* {JSON.stringify(cursorPos)} */}
			<Layout></Layout>
		</div>
	);
}

export default App;
