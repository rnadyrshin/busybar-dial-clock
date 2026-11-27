# Dial Clock

A clock for the BUSY Bar with the minutes on a sliding dial, like the tuning scale of an old radio.

Design by **Roman Galeev**.

The hour is on the left in large digits, with AM or PM next to it. On the right, a scale of minutes slides under a fixed marker, 3 pixels a minute, so it moves a pixel every 20 seconds. Every minute has a tick, every five minutes a label, and the scale fades out towards both ends.

## Settings

| Setting | Default | Description |
| --- | --- | --- |
| Accent colour | Amber | The hour digits, AM/PM and the minute marker: Amber, Nixie orange, LED red, Yellow, LED green, VFD cyan, LCD blue, White, Pink or Violet. |
| Hour format | 12-hour | 12-hour with AM/PM, or 24-hour. |
| Status LEDs glow | On | The status LEDs glow in the accent colour while the clock is on screen. |

## Controls

| Control | Action |
| --- | --- |
| Start | Switches between the 12- and 24-hour format. |
| Wheel | Steps through the accent colours, either way. |
| Back | Quits the app. |

What the buttons choose lasts until the app quits; the next start takes the settings again. The bar lets an app read its settings but not write them, nor any other file, so a choice made on the device can't be kept.

## How it works

The whole front screen is one 72×16 XPM bitmap. The minute scale is drawn once, as a 60-minute loop of tape, and each frame shows a window of it; the hour part is rebuilt only when the hour changes. The app wakes up only when the tape moves, every 20 seconds, and sends one frame.

## Status LEDs

An app can't set the status LEDs to glow: all it has is `led_notification_color` on a draw request, which flashes them once. Flashes 300 ms apart look like a steady glow (600 ms apart, they visibly blink), so while the clock runs it sends one every 300 ms, with a tiny invisible element so the clock's bitmap isn't sent again. Turn *Status LEDs glow* off to spare the bar those requests.

## Development

```sh
npm install
npm run check          # syntax check
npm run build          # dist/io.github.rnadyrshin.dialclock.tgz
npm run app:install    # install it on the BUSY Bar connected over USB
```

`dev/deploy.sh` installs and launches the built package with `curl` only. `dev/screen.py` prints the bar's front screen as text and saves a PNG. `dev/tools/make_icons.py` draws the two icons, with nothing but Python 3.

## License

MIT. Design by Roman Galeev.
