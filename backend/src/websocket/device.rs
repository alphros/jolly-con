use bytes::Bytes;
use evdev::{
    AbsInfo, AbsoluteAxisCode, AttributeSet, BusType, InputEvent, InputId, KeyCode, UinputAbsSetup,
    uinput::VirtualDevice,
};
use std::error::Error;

const ACTION_PRESSED: u8 = 1;
const ACTION_RELEASED: u8 = 2;

#[repr(u8)]
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum InputType {
    DpadU = 0,
    DpadD = 1,
    DpadL = 2,
    DpadR = 3,
    A = 4,
    B = 5,
    Y = 6,
    X = 7,
    L1 = 8,
    R1 = 9,
    L3 = 10,
    R3 = 11,
    Select = 12,
    Start = 13,
    StickLx = 14,
    StickLy = 15,
    StickRx = 16,
    StickRy = 17,
}

impl TryFrom<u8> for InputType {
    type Error = ();

    fn try_from(v: u8) -> Result<Self, ()> {
        if v <= Self::StickRy as u8 {
            // SAFETY: every discriminant in 0..=17 is a valid variant of `InputType`.
            Ok(unsafe { std::mem::transmute::<u8, Self>(v) })
        } else {
            Err(())
        }
    }
}

pub const INPUT_TYPE_TO_KEYCODE: [Option<KeyCode>; 18] = [
    Some(KeyCode::BTN_DPAD_UP),    // 0
    Some(KeyCode::BTN_DPAD_DOWN),  // 1
    Some(KeyCode::BTN_DPAD_LEFT),  // 2
    Some(KeyCode::BTN_DPAD_RIGHT), // 3
    Some(KeyCode::BTN_SOUTH),      // 4
    Some(KeyCode::BTN_EAST),       // 5
    Some(KeyCode::BTN_NORTH),      // 6
    Some(KeyCode::BTN_WEST),       // 7
    Some(KeyCode::BTN_TL),         // 8
    Some(KeyCode::BTN_TR),         // 9
    Some(KeyCode::BTN_THUMBL),     // 10
    Some(KeyCode::BTN_THUMBR),     // 11
    Some(KeyCode::BTN_SELECT),     // 12
    Some(KeyCode::BTN_START),      // 13
    None,                          // 14: StickLx
    None,                          // 15: StickLy
    None,                          // 16: StickRx
    None,                          // 17: StickRy
];

pub const STICK_AXES: [(InputType, AbsoluteAxisCode); 4] = [
    (InputType::StickLx, AbsoluteAxisCode::ABS_X),
    (InputType::StickLy, AbsoluteAxisCode::ABS_Y),
    (InputType::StickRx, AbsoluteAxisCode::ABS_RX),
    (InputType::StickRy, AbsoluteAxisCode::ABS_RY),
];

pub struct Device {
    device: VirtualDevice,
    pub name: String,
}

pub trait DeviceTrait {
    fn new(name: &str) -> Result<Self, Box<dyn Error>>
    where
        Self: Sized;
    fn parse_bytes(&mut self, bytes: Bytes) -> Result<(), Box<dyn Error>>;
}

fn read_signed_i32(tail: &[u8]) -> Option<i32> {
    match tail.len() {
        1 => Some(tail[0] as i8 as i32),
        2 => Some(i16::from_le_bytes(tail.try_into().ok()?) as i32),
        4 => Some(i32::from_le_bytes(tail.try_into().ok()?)),
        _ => None,
    }
}

impl DeviceTrait for Device {
    fn new(name: &str) -> Result<Self, Box<dyn Error>> {
        let mut keys = AttributeSet::new();
        for key in INPUT_TYPE_TO_KEYCODE.into_iter().flatten() {
            keys.insert(key);
        }

        let abs_info = AbsInfo::new(0, i8::MIN as i32, i8::MAX as i32, 0, 4, 0);
        let mut builder = VirtualDevice::builder()?
            .name(name)
            .input_id(InputId::new(BusType::BUS_VIRTUAL, 0x1209, 0xCADE, 1))
            .with_keys(&keys)?;

        for (_, axis) in STICK_AXES {
            builder = builder.with_absolute_axis(&UinputAbsSetup::new(axis, abs_info))?;
        }

        Ok(Self {
            device: builder.build()?,
            name: name.to_string(),
        })
    }

    fn parse_bytes(&mut self, bytes: Bytes) -> Result<(), Box<dyn Error>> {
        let Some(&header) = bytes.first() else {
            return Ok(());
        };

        let Ok(input) = InputType::try_from(header & 0b0011_1111) else {
            return Ok(());
        };
        let action = (header >> 6) & 0b11;

        if let Some((_, axis)) = STICK_AXES.iter().find(|(t, _)| *t == input) {
            if let Some(val) = read_signed_i32(&bytes[1..]) {
                // print!("Axis {val}");
                self.device.emit(&[InputEvent::new(3, axis.0, val)])?;
            }
        } else if let Some(key) = INPUT_TYPE_TO_KEYCODE[input as usize] {
            let val = match action {
                ACTION_PRESSED => Some(1),
                ACTION_RELEASED => Some(0),
                _ => None,
            };
            if let Some(v) = val {
                self.device.emit(&[InputEvent::new(1, key.0, v)])?;
            }
        }

        Ok(())
    }
}
