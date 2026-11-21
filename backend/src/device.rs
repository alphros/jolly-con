use evdev::{AttributeSet, EventType, InputEvent, KeyCode, uinput::VirtualDevice};
use std::error::Error;

// Struct matching the JSON format sent by the web client
// #[derive(Deserialize, Debug)]
// struct GamepadInput {
//     x: f32,       // Joystick X axis (-1.0 to 1.0)
//     y: f32,       // Joystick Y axis (-1.0 to 1.0)
//     buttons: u32, // Bitmask representing active buttons
// }

pub struct Device {
    device: VirtualDevice,
}

pub trait DeviceTrait {
    fn press_south(&mut self) -> Result<(), Box<dyn Error>>;
}

impl Device {
    pub fn new(name: &str) -> Result<Self, Box<dyn Error>> {
        let mut keys = AttributeSet::new();
        keys.insert(KeyCode::BTN_SOUTH); // Usually 'A' / Cross
        keys.insert(KeyCode::BTN_EAST);  // Usually 'B' / Circle

        let device = VirtualDevice::builder()?
            .name(name)
            .with_keys(&keys)?
            .build()?;

        Ok(Self { device })
    }
}
