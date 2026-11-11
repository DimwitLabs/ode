import { useEffect, useState, useRef, useSyncExternalStore } from "react";

import lampOnSound from "../../assets/sfx/lamp-on.mp3";
import lampOffSound from "../../assets/sfx/lamp-off.mp3";
import { loadConfig } from "../../utils/loadConfig";
import { getColorScheme, subscribe, toggleColorScheme } from "../../utils/colorScheme";

import "./LampToggle.scss";

function LampToggle() {
  const dark = useSyncExternalStore(subscribe, () => getColorScheme() === "dark");
  const [swing, setSwing] = useState(false);
  const [config, setConfig] = useState(null);
  const audioOnRef = useRef(null);
  const audioOffRef = useRef(null);

  useEffect(() => {
    loadConfig().then(setConfig).catch(e => console.error('[lamp]:', e));
  }, []);

  useEffect(() => {
    audioOnRef.current = new Audio(lampOnSound);
    audioOffRef.current = new Audio(lampOffSound);
  }, []);

  useEffect(() => {
    if (!swing) return;
    const timeout = setTimeout(() => setSwing(false), 500);
    return () => clearTimeout(timeout);
  }, [swing]);

  const handleLampClick = () => {
    const wasLight = !dark;
    toggleColorScheme();
    setSwing(false);
    setTimeout(() => setSwing(true), 0);

    if (wasLight) {
      audioOnRef.current?.play().catch(() => {});
    } else {
      audioOffRef.current?.play().catch(() => {});
    }
  };

  const labels = config?.ui?.labels;

  return (
    <button type="button" className="lamp-toggle" onClick={handleLampClick}>
      <span className="lamp-cord" />
      <span className={`lamp-bulb${dark ? " dark" : ""}${swing ? " swing" : ""}`}>
        {dark ? (labels?.dusk || "Dusk") : (labels?.dawn || "Dawn")}
      </span>
      <span className="visually-hidden">
        {dark ? (labels?.lightMode || "Switch to light mode") : (labels?.darkMode || "Switch to dark mode")}
      </span>
    </button>
  );
}

export default LampToggle;
