import { useLayoutEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

// The project a path belongs to ("/projects/r1ytm/changelog" -> "r1ytm"), if any.
const projectOf = (path: string) => path.match(/^\/projects\/([^/]+)/)?.[1];

// Layout around every page. The routes themselves are in main.tsx: they must be
// in the data router (not in a <Routes> block here), or links lose `viewTransition`.
function App() {
  const { pathname } = useLocation();
  const prev = useRef(pathname);

  // A new page starts at the top (otherwise it opened at the old page's scroll
  // position, e.g. Home scrolled past its hero). Runs before the browser paints,
  // so the page transition captures the new page already at the top.
  // Pages of the same project are left alone: ProjectPage handles that scroll.
  useLayoutEffect(() => {
    const from = prev.current;
    prev.current = pathname;
    if (from === pathname) return;
    const project = projectOf(pathname);
    if (project && project === projectOf(from)) return;
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
    </>
  );
}

export default App;
