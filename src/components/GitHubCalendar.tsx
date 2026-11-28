import { useEffect, useState } from "react";
import { ActivityCalendar } from "react-activity-calendar";
import { cachedActivity, loadActivity, type Activity } from "../utils/githubActivity";

// GitHub's own colours, as react-github-calendar used
const GITHUB_THEME = {
  light: ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"],
  dark: ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"],
};

// The area keeps the calendar's full height from the start (index.css:
// .github-graph-body), and the calendar only appears once its data is in,
// sweeping in from left to right. Nothing is drawn squashed and then resized.
export default function GithubGraph() {
  const [data, setData] = useState<Activity[] | null>(cachedActivity);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (data) return;
    let live = true;
    loadActivity()
      .then((d) => live && setData(d))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [data]);

  return (
    <section className="github-graph">
      <h1>github activity.</h1>

      <div className="github-graph-body">
        {data ? (
          <div className="github-graph-sweep">
            <ActivityCalendar
              data={data}
              theme={GITHUB_THEME}
              colorScheme="dark"
              maxLevel={4}
              blockSize={19}
              blockMargin={4}
              fontSize={16}
              labels={{ totalCount: "{{count}} contributions in the last year" }}
            />
          </div>
        ) : failed ? (
          <p className="github-graph-error">Couldn’t load GitHub activity right now.</p>
        ) : null}
      </div>
    </section>
  );
}
