// GitHub contributions for the "github activity." section on Home.
//
// Fetched once, as soon as the site starts (main.tsx), and kept for the visit,
// so Home can draw the calendar at once (no squashed loading placeholder) and
// coming back to Home does not fetch again. Same API and data as the
// react-github-calendar package used before.

export type Activity = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };

const USER = "R1ftzy";
const URL = `https://github-contributions-api.jogruber.de/v4/${USER}?y=last`;

let data: Activity[] | null = null;
let request: Promise<Activity[]> | null = null;

export function loadActivity(): Promise<Activity[]> {
  request ??= fetch(URL)
    .then(async (res) => {
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error ?? `HTTP ${res.status}`);
      data = json.contributions as Activity[];
      return data;
    })
    .catch((err) => {
      request = null; // let a later visit to Home try again
      throw err;
    });
  return request;
}

/** The data if it has already arrived, else null. */
export const cachedActivity = () => data;
