// A clock for the BUSY Bar: large hour digits on the left, and the minutes on a scale that slides under a fixed
// marker, like the tuning dial of an old radio. Design by Roman Galeev.
//
// The whole 72×16 front screen is one XPM bitmap. The minute scale is drawn once, as a 60-minute loop of tape; each
// frame shows a window of it. The tape moves 3 px a minute, so a new frame is due only every 20 seconds.

const APP = "io.github.rnadyrshin.dialclock";
const W = 72;
const H = 16;

/** The minute marker's column, and the columns the scale is visible in. */
const MARKER_X = 51;
const DRUM_LEFT = 29;
const DRUM_RIGHT = 71;
/** 3 px a minute: the tape moves a pixel every 20 seconds. */
const PX_PER_MIN = 3;
const STEP_MS = 60000 / PX_PER_MIN;
const TAPE_W = 60 * PX_PER_MIN;

/** The accent colours offered in the settings (appmeta/settings.json), by their value there: bright colours of
 *  the displays clocks, scoreboards and radios have used. */
const ACCENTS = {
  amber: "#FFB000", // Amber
  orange: "#FF6A13", // Nixie orange
  red: "#FF2A1A", // LED red
  yellow: "#FFE100", // Yellow
  green: "#2BFF4A", // LED green
  cyan: "#2FF5D2", // VFD cyan
  blue: "#3FA9FF", // LCD blue
  white: "#FFFFFF", // White
  pink: "#FF4FB0", // Pink
  violet: "#A66BFF", // Violet
};

/** The status LEDs mix colours differently from the screen: where an accent comes out wrong on them, they get their
 *  own shade. A little of the third channel, which the screen needs for the right tint, washes a LED out to pastel or
 *  white, so these leave it out; the screen's violet glows pink on the LEDs. */
const LED_ACCENTS = {
  red: "#FF0000",
  green: "#00FF18",
  cyan: "#00FFD0",
  blue: "#0090FF",
  pink: "#FF0070",
  violet: "#2A00FF",
};

/** Defaults; both are settings. */
const DEFAULT_ACCENT = ACCENTS.amber;
const DEFAULT_FORMAT = "12";

// Glyphs, one string per row, "1" lit. The large 0 and 8, the small 0, 1 and 5, P and M are taken from the reference
// design; the rest are drawn in the same style.
const BIG = {
  0: ["0111111110", "1111111111", "1100000011", "1100000011", "1100000011", "1100000011", "1100000011", "1100000011", "1100000011", "1100000011", "1100000011", "1100000011", "1100000011", "1100000011", "1111111111", "0111111110"],
  1: ["0000000000", "0000000011", "0000000011", "0000000011", "0000000011", "0000000011", "0000000011", "0000000011", "0000000011", "0000000011", "0000000011", "0000000011", "0000000011", "0000000011", "0000000011", "0000000000"],
  2: ["0111111110", "0111111111", "0000000011", "0000000011", "0000000011", "0000000011", "0000000011", "0111111111", "1111111110", "1100000000", "1100000000", "1100000000", "1100000000", "1100000000", "1111111110", "0111111110"],
  3: ["0111111110", "0111111111", "0000000011", "0000000011", "0000000011", "0000000011", "0000000011", "0111111111", "0111111111", "0000000011", "0000000011", "0000000011", "0000000011", "0000000011", "0111111111", "0111111110"],
  4: ["0000000000", "1100000011", "1100000011", "1100000011", "1100000011", "1100000011", "1100000011", "1111111111", "0111111111", "0000000011", "0000000011", "0000000011", "0000000011", "0000000011", "0000000011", "0000000000"],
  5: ["0111111110", "1111111110", "1100000000", "1100000000", "1100000000", "1100000000", "1100000000", "1111111110", "0111111111", "0000000011", "0000000011", "0000000011", "0000000011", "0000000011", "0111111111", "0111111110"],
  6: ["0111111110", "1111111110", "1100000000", "1100000000", "1100000000", "1100000000", "1100000000", "1111111110", "1111111111", "1100000011", "1100000011", "1100000011", "1100000011", "1100000011", "1111111111", "0111111110"],
  7: ["0111111110", "0111111111", "0000000011", "0000000011", "0000000011", "0000000011", "0000000011", "0000000011", "0000000011", "0000000011", "0000000011", "0000000011", "0000000011", "0000000011", "0000000011", "0000000000"],
  8: ["0111111110", "1111111111", "1100000011", "1100000011", "1100000011", "1100000011", "0111111110", "0111111110", "1100000011", "1100000011", "1100000011", "1100000011", "1100000011", "1100000011", "1111111111", "0111111110"],
  9: ["0111111110", "1111111111", "1100000011", "1100000011", "1100000011", "1100000011", "1100000011", "1111111111", "0111111111", "0000000011", "0000000011", "0000000011", "0000000011", "0000000011", "0111111111", "0111111110"],
};
const SMALL = {
  0: ["0110", "1001", "1001", "1001", "1001", "0110"],
  1: ["01", "11", "01", "01", "01", "11"],
  2: ["1110", "0001", "0010", "0100", "1000", "1111"],
  3: ["1110", "0001", "0110", "0001", "0001", "1110"],
  4: ["1001", "1001", "1111", "0001", "0001", "0001"],
  5: ["1111", "1000", "1110", "0001", "1001", "0110"],
  6: ["0110", "1000", "1110", "1001", "1001", "0110"],
  7: ["1111", "0001", "0010", "0100", "0100", "0100"],
  8: ["0110", "1001", "0110", "1001", "1001", "0110"],
  9: ["0110", "1001", "1001", "0111", "0001", "0110"],
};
const AMPM = {
  A: ["01110", "10001", "11111", "10001"],
  P: ["11111", "10001", "11111", "10000"],
  M: ["11111", "10101", "10101", "10101"],
};

/** The scale fades out towards both of its ends over 15 grey levels, "a" darkest to "o" brightest. */
const FADE = "abcdefghijklmno";
const GREYS = ["#121212", "#191919", "#212121", "#2A2A2A", "#343434", "#3D3D3D", "#484848", "#525252", "#5D5D5D", "#676767", "#727272", "#7E7E7E", "#898989", "#949494", "#A0A0A0"];

const pad2 = (n) => (n < 10 ? "0" : "") + n;
const mod = (n, m) => ((n % m) + m) % m;

/** Lights the "1"s of `glyph` in `rows` (arrays of characters) with `ch`, at x, y; clipped to the array. */
function stamp(rows, glyph, x, y, ch) {
  for (let gy = 0; gy < glyph.length; gy++) {
    const row = rows[y + gy];
    if (!row) continue;
    const line = glyph[gy];
    for (let gx = 0; gx < line.length; gx++) {
      if (line[gx] === "1") row[mod(x + gx, row.length)] = ch;
    }
  }
}

function blank(width) {
  const rows = [];
  for (let y = 0; y < H; y++) rows.push(new Array(width).fill("."));
  return rows;
}

/**
 * The tape, one 60-minute loop, built once: a tick on the upper and lower rails every minute, a longer one every five
 * minutes with its label in between. Kept as one string per row, "1" lit.
 */
const TAPE = (() => {
  const rows = blank(TAPE_W);
  for (let minute = 0; minute < 60; minute++) {
    const x = minute * PX_PER_MIN;
    rows[5][x] = rows[14][x] = "1";
    if (minute % 5 !== 0) continue;
    rows[4][x] = rows[15][x] = "1";
    const label = pad2(minute);
    const a = SMALL[label[0]];
    const b = SMALL[label[1]];
    const start = x - Math.floor((a[0].length + 1 + b[0].length) / 2);
    stamp(rows, a, start, 7, "1");
    stamp(rows, b, start + a[0].length + 1, 7, "1");
  }
  return rows.map((r) => r.join(""));
})();

/** The fade level of each column of the scale, by its distance to the nearer end. */
const COLUMN_FADE = [];
for (let x = DRUM_LEFT; x <= DRUM_RIGHT; x++) COLUMN_FADE.push(FADE[Math.max(0, Math.min(14, Math.min(x - DRUM_LEFT, DRUM_RIGHT - x)))]);

/** The left part, columns 0..DRUM_LEFT-1: the hour and AM/PM, in the accent ("Y"). One string per row. */
function hourRows(hour24, format) {
  const rows = blank(DRUM_LEFT);
  const h = format === "24" ? hour24 : hour24 % 12 || 12;
  const text = pad2(h);
  stamp(rows, BIG[text[0]], 0, 0, "Y");
  stamp(rows, BIG[text[1]], 12, 0, "Y");
  if (format !== "24") {
    stamp(rows, AMPM[hour24 >= 12 ? "P" : "A"], 24, 0, "Y");
    // The M runs past the left part into the scale's columns; those are drawn in tapeRows.
  }
  return rows.map((r) => r.join(""));
}

/** The M of AM/PM sits at columns 31..35, inside the scale's area but left of where the scale is lit. */
const M_X = 31;

/** The right part, columns DRUM_LEFT..W-1: the window of the tape under the marker, faded, and the marker. */
function tapeRows(offset, showM) {
  const out = [];
  for (let y = 0; y < H; y++) {
    const tape = TAPE[y];
    let line = "";
    for (let x = DRUM_LEFT, i = 0; x <= DRUM_RIGHT; x++, i++) {
      let ch = ".";
      if (x === MARKER_X && (y <= 5 || y >= 14)) ch = "Y";
      else if (showM && y < 4 && x >= M_X && x < M_X + 5 && AMPM.M[y][x - M_X] === "1") ch = "Y";
      else if (tape[mod(x - MARKER_X + offset, TAPE_W)] === "1") ch = COLUMN_FADE[i];
      line += ch;
    }
    out.push(line);
  }
  return out;
}

function xpmHeader(accent) {
  const lines = ["! XPM2", `${W} ${H} ${2 + GREYS.length} 1`, ". c #000000", `Y c ${accent}`];
  for (let i = 0; i < GREYS.length; i++) lines.push(`${FADE[i]} c ${GREYS[i]}`);
  return lines.join("\n");
}

/** Where the tape is at `date`: whole pixels since midnight, 3 a minute. */
function tapeOffset(date) {
  const ms = ((date.getHours() * 60 + date.getMinutes()) * 60 + date.getSeconds()) * 1000 + date.getMilliseconds();
  return Math.floor(ms / STEP_MS);
}

/**
 * The status LEDs can't be set to glow: the only control an app has is led_notification_color on a draw request,
 * which flashes them once. Flashes 300 ms apart look like a steady glow (600 ms apart, they visibly blink), so the
 * app keeps sending them, with a tiny invisible element so the clock's bitmap isn't sent again.
 */
const LED_MS = 300;
/** The LEDs at full colour are much brighter than the screen: they glow at this share of the accent colour. */
const LED_LEVEL = 0.25;

/** "#FFB000" at 0.25 → "#402C00FF", the hue kept. */
function dim(hex, level) {
  let out = "#";
  for (let i = 1; i < 7; i += 2) out += pad2hex(Math.round(parseInt(hex.slice(i, i + 2), 16) * level));
  return out + "FF";
}
const pad2hex = (n) => (n < 16 ? "0" : "") + n.toString(16).toUpperCase();
const DRAW_URL = "http://localhost/api/display/draw";

const SETTINGS_URL = `http://localhost/api/apps/settings?app_id=${APP}`;
const ACCENT_KEYS = Object.keys(ACCENTS);

/** The app's settings, or the defaults when they can't be read: the key of the accent colour and the hour format. */
async function loadSettings() {
  const out = { accent: "amber", format: DEFAULT_FORMAT, led: true };
  try {
    const values = (await (await fetch(SETTINGS_URL)).json()).values || {};
    if (ACCENT_KEYS.indexOf(values.accent) >= 0) out.accent = values.accent;
    if (values.hour_format === "12" || values.hour_format === "24") out.format = values.hour_format;
    if (typeof values.led_glow === "boolean") out.led = values.led_glow;
  } catch {
    // Defaults.
  }
  return out;
}

function main() {
  let stopped = false;
  let timer;
  let accent = "amber";
  let header = xpmHeader(DEFAULT_ACCENT);
  let format = DEFAULT_FORMAT;
  /** The left part for the hour on screen, rebuilt when the hour or the format changes. */
  let left = null;
  let leftHour = -1;
  let lastOffset = -1;
  let lastHour = -1;
  /** One frame in flight at most; a change meanwhile is drawn right after it. */
  let drawing = false;
  let again = false;

  const frame = (date) => {
    const hour = date.getHours();
    if (hour !== leftHour) {
      left = hourRows(hour, format);
      leftHour = hour;
    }
    const right = tapeRows(tapeOffset(date), format !== "24");
    const rows = [];
    for (let y = 0; y < H; y++) rows.push(left[y] + right[y]);
    return header + "\n" + rows.join("\n");
  };

  /** Sleeps until the next 20-second step of the tape, a little past it so the clock has surely moved on. */
  const sleep = (now) => {
    clearTimeout(timer);
    if (stopped) return;
    const wait = STEP_MS - (((now.getMinutes() * 60 + now.getSeconds()) * 1000 + now.getMilliseconds()) % STEP_MS) + 30;
    timer = setTimeout(() => tick(false), wait);
  };

  /** Draws when the tape has moved, the hour has changed or `force` is set, then sleeps until the next step. */
  const tick = (force) => {
    if (stopped) return;
    if (drawing) {
      again = true;
      return;
    }
    const now = new Date();
    const offset = tapeOffset(now);
    const hour = now.getHours();
    if (!force && offset === lastOffset && hour === lastHour) return sleep(now);
    drawing = true;
    const body = JSON.stringify({ application_name: APP, priority: 50, elements: [{ id: "clock", type: "xpmbitmap", x: 0, y: 0, data: frame(now) }] });
    fetch(DRAW_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body })
      .then((res) => {
        // A frame the bar refused is drawn again at the next step.
        if (res.ok) {
          lastOffset = offset;
          lastHour = hour;
        }
      })
      .catch(() => undefined)
      .then(() => {
        drawing = false;
        if (again) {
          again = false;
          tick(true);
        } else sleep(new Date());
      });
  };

  /** The LED request for the current accent, built once per colour. */
  let ledBody = "";
  let ledTimer;
  const ledLoop = () => {
    if (stopped) return;
    const started = Date.now();
    fetch(DRAW_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: ledBody })
      .catch(() => undefined)
      .then(() => {
        if (!stopped) ledTimer = setTimeout(ledLoop, Math.max(0, LED_MS - (Date.now() - started)));
      });
  };

  const apply = (key, fmt) => {
    accent = key;
    header = xpmHeader(ACCENTS[key]);
    ledBody = JSON.stringify({
      application_name: APP,
      priority: 50,
      led_notification_color: dim(LED_ACCENTS[key] || ACCENTS[key], LED_LEVEL),
      elements: [{ id: "led", type: "rectangle", x: 0, y: 0, width: 1, height: 1, radius: 0, border_width: 0, fill: "solid", fill_colors: ["#00000000"], z_index: 0 }],
    });
    if (fmt !== format) {
      format = fmt;
      leftHour = -1;
    }
  };

  // The buttons change the colour and the format for as long as the app runs. They can't be kept: the bar refuses an
  // app's requests to write its own settings (403) or any file (400), so the next start takes the settings again.
  const unbind = listen("input", (event) => {
    if (stopped) return;
    if (event.key === "encoder") {
      // The wheel steps through the accent colours, round and round, either way.
      const i = ACCENT_KEYS.indexOf(accent);
      apply(ACCENT_KEYS[mod(i + event.delta, ACCENT_KEYS.length)], format);
      tick(true);
      return;
    }
    if (event.action !== "short") return;
    if (event.key === "start") {
      apply(accent, format === "24" ? "12" : "24");
      tick(true);
      return;
    }
    if (event.key === "back") {
      stopped = true;
      clearTimeout(timer);
      clearTimeout(ledTimer);
      setTimeout(unbind, 0);
    }
  });

  loadSettings().then((s) => {
    apply(s.accent, s.format);
    tick(true);
    if (s.led) ledLoop();
  });
}

main();
