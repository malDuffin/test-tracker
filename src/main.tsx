import { installPlanetTheme } from "./lib/planet-background";
import { createRoot } from "react-dom/client";
import App from "./App";
import { NotFoundRoute } from "./components/NotFoundRoute";
import { isKnownPath } from "./lib/route";
import "./index.css";

const known = isKnownPath(window.location.pathname, import.meta.env.BASE_URL);
createRoot(document.getElementById("root")!).render(known ? <App /> : <NotFoundRoute />);

installPlanetTheme();
