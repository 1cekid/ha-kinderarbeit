import type { Translate } from "./i18n";
import type { Hass } from "./ha";

export const KID_COLORS = ["#10645f", "#24479f", "#8a3b1f", "#6a2f7d", "#7a2741", "#3d5a1e"];

/** The same text always gets the same color. */
export function colorOf(text: string, colors: string[]): string {
  let hash = 0;
  for (const char of text) hash = (hash * 31 + char.codePointAt(0)!) >>> 0;
  return colors[hash % colors.length]!;
}

export function kidColor(child: { id: string; color: string | null }): string {
  return child.color || colorOf(child.id, KID_COLORS);
}

export function initial(name: string): string | undefined {
  return [...name][0]?.toUpperCase();
}

/** A date or time as the user is used to, in the time zone of the home. */
export function format(
  { language, config }: Hass,
  value: string | Date,
  options: Intl.DateTimeFormatOptions,
): string {
  return new Date(value).toLocaleString(language, {
    ...options,
    timeZone: config.time_zone,
  });
}

export function isSameDay(hass: Hass, a: string | Date, b: string | Date): boolean {
  const day: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "numeric",
    year: "numeric",
  };
  return format(hass, a, day) === format(hass, b, day);
}

/** The day, as people say it. */
export function dayText(hass: Hass, t: Translate, at: string): string {
  const now = Date.now();
  if (isSameDay(hass, at, new Date(now))) return t("today");
  if (isSameDay(hass, at, new Date(now - 864e5))) return t("yesterday");
  return format(hass, at, { weekday: "long", day: "numeric", month: "long" });
}

export function timeOfDay(hass: Hass, value: string | Date): string {
  return format(hass, value, { hour: "numeric", minute: "2-digit" });
}

/** The time of day, with the date unless it's today. */
export function timeText(hass: Hass, value: string | Date): string {
  const time = timeOfDay(hass, value);
  if (isSameDay(hass, value, new Date())) return time;
  return `${format(hass, value, { day: "numeric", month: "numeric" })} ${time}`;
}

export function number(points: number): string {
  return points < 0 ? `−${-points}` : String(points);
}

export function signed(points: number): string {
  return points > 0 ? `+${points}` : number(points);
}

/** Points the way they are said: "1 coin", "−3 coins"; `show` may add a sign. */
export function amount(
  points: number,
  { name, singular }: { name: string; singular: string },
  show: (points: number) => string = number,
): string {
  return `${show(points)} ${Math.abs(points) === 1 ? singular : name}`;
}
