import { lights, settings, thumbnails } from "virtual:site-content";
import { addLights } from "@/components/site/AmbientLight";
import PortfolioPage from "@/components/site/PortfolioPage";

addLights(lights);

export default function App() {
  return <PortfolioPage settings={settings} thumbnails={thumbnails} />;
}
