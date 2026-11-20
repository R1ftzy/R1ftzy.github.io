import { Outlet } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

// Layout around every page. The routes themselves are in main.tsx: they must be
// in the data router (not in a <Routes> block here), or links lose `viewTransition`.
function App() {
  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
    </>
  );
}

export default App;
