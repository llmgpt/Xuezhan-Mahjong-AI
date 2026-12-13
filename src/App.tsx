import { GuidedReplayStage } from "./components/GuidedReplayStage";
import { MahjongFace } from "./components/MahjongTile";
import { boboGame3Replay } from "./replay/cases/boboGame3";
import "./style.css";

export function App() {
  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand">
          <span className="brandTile">
            <MahjongFace tile={0} />
          </span>
          <div>
            <h1>血战到底 · 实战打谱</h1>
            <span>真局逐手先想后看 · 精准算账对照主播思路</span>
          </div>
        </div>
        <div className="topbarTools">
          <span className="roomTag">
            <i />
            互动复盘 · 1 局
          </span>
        </div>
      </header>

      <GuidedReplayStage replay={boboGame3Replay} />
    </main>
  );
}

export default App;
