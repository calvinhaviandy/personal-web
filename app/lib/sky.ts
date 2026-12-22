// Works out which stars are above Jember, East Java, and where they belong on the screen.

export const jember = { latitude: -8.17, longitude: 113.7, timeZone: "Asia/Jakarta" };

const RADIANS = Math.PI / 180;
const sin = (degrees: number) => Math.sin(degrees * RADIANS);
const cos = (degrees: number) => Math.cos(degrees * RADIANS);

// Days since noon on 1 January 2000 (UTC), the zero point of the formulas below.
const daysSince2000 = (date: Date) => date.getTime() / 86_400_000 - 10_957.5;

// Where a star stands for someone in Jember. Each value runs from -1 to 1; `up` is 0 at the horizon.
function direction(ascension: number, declination: number, date: Date) {
  const overhead = 280.46062 + 360.98564736629 * daysSince2000(date) + jember.longitude;
  const past = overhead - ascension;
  const { latitude } = jember;

  return {
    east: -cos(declination) * sin(past),
    north: sin(declination) * cos(latitude) - cos(declination) * cos(past) * sin(latitude),
    up: sin(declination) * sin(latitude) + cos(declination) * cos(past) * cos(latitude),
  };
}

// The view of someone lying on their back with their feet to the south: straight up is the middle
// of the screen, north is the top, and east is on the left. The horizon runs through the corners.
// This projection (stereographic) keeps the shape of constellations near the edges.
export function skyMap(date: Date, width: number, height: number) {
  const horizon = Math.hypot(width, height) / 2;

  return (ascension: number, declination: number) => {
    const { east, north, up } = direction(ascension, declination, date);
    const scale = horizon / (1 + up);
    return { x: width / 2 - east * scale, y: height / 2 - north * scale, up };
  };
}

export type Light = "day" | "twilight" | "night";

export function lightOver(date: Date): Light {
  const days = daysSince2000(date);
  const anomaly = 357.529 + 0.98560028 * days;
  const longitude = 280.459 + 0.98564736 * days + 1.915 * sin(anomaly) + 0.02 * sin(2 * anomaly);
  const ascension = Math.atan2(cos(23.436) * sin(longitude), cos(longitude)) / RADIANS;
  const declination = Math.asin(sin(23.436) * sin(longitude)) / RADIANS;
  const height = Math.asin(direction(ascension, declination, date).up) / RADIANS;

  // The sun's edge clears the horizon at -0.8 degrees. Below -12 the sky looks fully dark.
  if (height > -0.8) return "day";
  return height > -12 ? "twilight" : "night";
}
