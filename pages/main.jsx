import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import "./fonts.css";
import "@/index.css";

const root = document.getElementById("root");
// The published page arrives already drawn (see build.mjs), so this only makes it interactive.
if (root.firstElementChild) hydrateRoot(root, <App />);
else createRoot(root).render(<App />);
