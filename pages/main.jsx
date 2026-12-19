import { createRoot } from "react-dom/client";
import PortfolioPage from "@/components/site/PortfolioPage";
import { settings, thumbnails } from "./content";
import "@/index.css";

createRoot(document.getElementById("root")).render(
  <PortfolioPage settings={settings} thumbnails={thumbnails} />
);
