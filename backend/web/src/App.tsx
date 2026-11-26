import { createEffect, createSignal, onCleanup, onMount } from "solid-js";
import Analog from "./component/control/Analog";
import Button from "./component/control/Button";
import DPad from "./component/control/DPad";
import { cursorPos, setCursorPos } from "./util/touchHandler";
import { buttonAsBytes, buttonBytes } from "./util/buttonSchema";

function App() {
	const [isMouseDown, setIsMouseDown] = createSignal(false);

	const updateTouch = (ev: TouchEvent) => {
		ev.preventDefault();

		const { touches, changedTouches } = ev;

		if (ev.type == `touchstart`) {
			[...touches].forEach((item) => {
				setCursorPos(item.identifier, {
					x: item.pageX,
					y: item.pageY,
					startX: item.pageX,
					startY: item.pageY,
				});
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

	createEffect(() => {
		buttonAsBytes();
	});

	onMount(() => {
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
			{JSON.stringify(cursorPos)}
			<br />
			{buttonBytes[0]().toString(2).padStart(24, "0")} {buttonBytes[0]()}
			{/* <div class="button"> Hello world!</div> */}
			<DPad></DPad>
			<Analog stickType="stickL"></Analog>
			<Button buttonType="a"></Button>
			<Button buttonType="b"></Button>
			<Button buttonType="x"></Button>
			<Button buttonType="y"></Button>
		</div>
	);
}

export default App;
