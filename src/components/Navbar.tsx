import { Link } from "react-router";
import { markPageSwitch } from "../utils/interruptibleTransitions";

export default function Navbar() {
  return (
    <nav className="navbar">
      <h2>R1ftzy</h2>
      <ul>
        <Link to="/" viewTransition onClick={markPageSwitch}>
          Home
        </Link>
        <Link to="/projects" viewTransition onClick={markPageSwitch}>
          Projects
        </Link>
        <Link to="/contacts" viewTransition onClick={markPageSwitch}>
          Contact
        </Link>
      </ul>
    </nav>
  );
}
