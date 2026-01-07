import { Link, Route, Routes } from "react-router-dom";
import Home from "./Home";
import About from "./About";
import Docs from "./Docs";
import Score from "./Score";

function Nav() {
  return (
    <div className="w-full flex items-center justify-between py-6 px-6 max-w-6xl mx-auto">
      <Link to="/" className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-white/10 border border-white/15 shadow-sm grid place-items-center">
          <span className="text-sm font-extrabold tracking-wide">BSI</span>
        </div>
        <div className="font-semibold">Bags Skill Index</div>
      </Link>

      <div className="flex items-center gap-5 text-sm">
        <Link className="opacity-80 hover:opacity-100" to="/about">About</Link>
        <Link className="opacity-80 hover:opacity-100" to="/docs">Docs</Link>
        <a
          className="px-4 py-2 rounded-full bg-white/10 border border-white/15 hover:bg-white/15 transition"
          href="https://github.com/SimonWicki/Bags-Skill-Index"
          target="_blank"
          rel="noreferrer"
        >
          GitHub
        </a>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-bsiBgStart to-bsiBgEnd">
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/docs" element={<Docs />} />
        <Route path="/score/:wallet" element={<Score />} />
      </Routes>
    </div>
  );
}
