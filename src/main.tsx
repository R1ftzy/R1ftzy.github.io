import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import "./index.css";
import App from "./App.tsx";

import Hero from "./pages/Hero";
import HeroArt from "./components/HeroArt";
import Featured from "./components/Featured";
import GithubGraph from "./components/GitHubCalendar";
import Projects from "./pages/Projects";
import ProjectPage from "./pages/ProjectPage";
import Contacts from "./pages/Contacts";
import { installInterruptibleTransitions } from "./utils/interruptibleTransitions";
import { loadActivity } from "./utils/githubActivity";
import { EXPERIENCE_LIVE } from "./utils/experienceLayout";
import { ExperiencePage, HomeExperience } from "./components/Experience";

installInterruptibleTransitions();
// start fetching the GitHub calendar now, so it is ready when Home shows it
loadActivity().catch(() => {});

// --page-w: the page's width without the scrollbar (index.css: .featured-shadow)
const html = document.documentElement;
new ResizeObserver(() => html.style.setProperty("--page-w", `${html.clientWidth}px`)).observe(html);

const router = createBrowserRouter([
  {
    element: <App />,
    children: [
      {
        path: "/",
        element: (
          <main>
            <div className="home-top">
              <div className="home-top-text">
                <Hero />
                {EXPERIENCE_LIVE && <HomeExperience />}
              </div>
              <HeroArt />
            </div>
            <Featured />
            <GithubGraph />
          </main>
        ),
      },
      { path: "/projects", element: <Projects /> },
      { path: "/projects/:slug/:page?", element: <ProjectPage /> },
      { path: "/contacts", element: <Contacts /> },
      ...(EXPERIENCE_LIVE ? [{ path: "/experience", element: <ExperiencePage /> }] : []),
      {
        path: "*",
        element: (
          <main>
            <h1>Page not found</h1>
          </main>
        ),
      },
    ],
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
