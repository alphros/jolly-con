use bytes::Bytes;
use evdev::{
    AbsInfo, AbsoluteAxisCode, AttributeSet, BusType, EventType, InputEvent, InputId, KeyCode,
    UinputAbsSetup, uinput::VirtualDevice,
};
use std::error::Error;

use crate::websocket::device;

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
    X = 6,
    Y = 7,
    L1 = 8,
    R1 = 9,
    L3 = 10,
    R3 = 11,
    Select = 12,
    Start = 13,
    Mode = 14,
    StickLx = 15,
    StickLy = 16,
    StickRx = 17,
    StickRy = 18,
    TriggerL = 19,
    TriggerR = 20,
}

impl TryFrom<u8> for InputType {
    type Error = ();

    fn try_from(v: u8) -> Result<Self, Self::Error> {
        match v {
            0 => Ok(Self::DpadU),
            1 => Ok(Self::DpadD),
            2 => Ok(Self::DpadL),
            3 => Ok(Self::DpadR),
            4 => Ok(Self::A),
            5 => Ok(Self::B),
            6 => Ok(Self::X),
            7 => Ok(Self::Y),
            8 => Ok(Self::L1),
            9 => Ok(Self::R1),
            10 => Ok(Self::L3),
            11 => Ok(Self::R3),
            12 => Ok(Self::Select),
            13 => Ok(Self::Start),
            14 => Ok(Self::Mode),
            15 => Ok(Self::StickLx),
            16 => Ok(Self::StickLy),
            17 => Ok(Self::StickRx),
            18 => Ok(Self::StickRy),
            19 => Ok(Self::TriggerL),
            20 => Ok(Self::TriggerR),
            _ => Err(()),
        }
    }
}

pub const INPUT_TYPE_TO_KEYCODE: [Option<KeyCode>; 21] = [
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
    Some(KeyCode::BTN_MODE),       // 14
    None,                          // 15: StickLx
    None,                          // 16: StickLy
    None,                          // 17: StickRx
    None,                          // 18: StickRy
    None,                          // 19: TriggerL
    None,                          // 20: TriggerR
];

pub const STICK_AXES: [(InputType, AbsoluteAxisCode); 6] = [
    (InputType::StickLx, AbsoluteAxisCode::ABS_X),
    (InputType::StickLy, AbsoluteAxisCode::ABS_Y),
    (InputType::StickRx, AbsoluteAxisCode::ABS_RX),
    (InputType::StickRy, AbsoluteAxisCode::ABS_RY),
    (InputType::TriggerL, AbsoluteAxisCode::ABS_Z),
    (InputType::TriggerR, AbsoluteAxisCode::ABS_RZ),
];

pub struct Device {
    device: VirtualDevice,
    pub name: String,
}

pub trait DeviceTrait {
    fn new(name: &str) -> Result<Self, Box<dyn Error>>
    where
        Self: Sized;
    fn scale_stick_i8_to_evdev(raw: i8, min: i32, max: i32) -> i32;
    fn parse_bytes(&mut self, bytes: Bytes) -> Result<(), Box<dyn Error>>;
}

// fn read_signed_i32(tail: &[u8]) -> Option<i32> {
//     match tail.len() {
//         1 => Some(tail[0] as i8 as i32),
//         2 => Some(i16::from_le_bytes(tail.try_into().ok()?) as i32),
//         4 => Some(i32::from_le_bytes(tail.try_into().ok()?)),
//         _ => None,
//     }
// }

impl DeviceTrait for Device {
    fn new(name: &str) -> Result<Self, Box<dyn Error>> {
        let mut keys = AttributeSet::new();
        for key in INPUT_TYPE_TO_KEYCODE.into_iter().flatten() {
            keys.insert(key);
        }

        let abs_info = AbsInfo::new(0, i8::MIN as i32, i8::MAX as i32, 0, 4, 0);
        let mut builder = VirtualDevice::builder()?
            .name(name)
            .input_id(InputId::new(BusType::BUS_VIRTUAL, 0x1207, 0xCADE, 1))
            .with_keys(&keys)?;

        for (_, axis) in STICK_AXES {
            builder = builder.with_absolute_axis(&UinputAbsSetup::new(axis, abs_info))?;
        }

        Ok(Self {
            device: builder.build()?,
            name: name.to_string(),
        })
    }

    fn scale_stick_i8_to_evdev(raw: i8, min: i32, max: i32) -> i32 {
        let clamped = (raw as i32).clamp(-127, 127);
        let mid = (min + max) / 2;
        let half_span = (max - min) / 2;
        mid + (clamped * half_span) / 127
    }

    fn parse_bytes(&mut self, bytes: Bytes) -> Result<(), Box<dyn Error>> {
        let mut events_to_emit = Vec::new();

        for chunk in bytes.chunks_exact(2) {
            let header = chunk[0];
            let payload = chunk[1];
            // let action = (header >> 6) & 0b11;
            let action = chunk[1];

            let Ok(input) = InputType::try_from(header) else {
                continue;
            };

            if let Some((_, axis)) = STICK_AXES.iter().find(|(t, _)| *t == input) {
                let raw_val = payload as i8;
                // Replace min/max with your virtual device's ABS axis range
                let val = device::Device::scale_stick_i8_to_evdev(raw_val, -128, 127);
                // println!("{:#?} {:#?}", axis.0, raw_val);

                events_to_emit.push(InputEvent::new(EventType::ABSOLUTE.0, axis.0, val));
            } else if let Some(Some(key)) = INPUT_TYPE_TO_KEYCODE.get(input as usize) {
                // println!("{:#?}", key);
                let val = match action {
                    ACTION_PRESSED => Some(1),
                    ACTION_RELEASED => Some(0),
                    _ => None,
                };
                if let Some(v) = val {
                    events_to_emit.push(InputEvent::new(EventType::KEY.0, key.0, v));
                }
            }
        }

        if !events_to_emit.is_empty() {
            self.device.emit(&events_to_emit)?;
        }

        Ok(())
    }
}
