// Dev tool: logs every Mixamo clip's duration and hip-height range ("CLIPINFO" in the render log).
import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";

const FILES = ["idle", "jog", "running", "stumble", "jump_a", "jump_b", "jump_down", "laying", "look_around", "stand_up"];

export const ClipInfo: React.FC = () => {
  const [h] = useState(() => delayRender("clipinfo", { timeoutInMilliseconds: 180000 }));
  const [txt, setTxt] = useState("loading");
  useEffect(() => {
    (async () => {
      const out: Record<string, unknown> = {};
      for (const f of FILES) {
        const g = await new FBXLoader().loadAsync(staticFile(`models/remy_${f}.fbx`));
        const clip = g.animations.find((a) => a.duration > 0 && a.tracks.length > 0)!;
        const hip = clip.tracks.find((t) => t.name.endsWith("Hips.position")) as THREE.VectorKeyframeTrack | undefined;
        let yMin = Infinity, yMax = -Infinity, z0 = 0, z1 = 0;
        if (hip) {
          for (let i = 0; i < hip.values.length; i += 3) { yMin = Math.min(yMin, hip.values[i + 1]); yMax = Math.max(yMax, hip.values[i + 1]); }
          z0 = hip.values[2]; z1 = hip.values[hip.values.length - 1];
        }
        const curve: string[] = [];
        if (hip && f.startsWith("jump")) for (let i = 0; i < hip.times.length; i += 2) curve.push(`${hip.times[i].toFixed(2)}:${hip.values[i * 3 + 1].toFixed(0)}`);
        out[f] = { dur: +clip.duration.toFixed(2), hipY: [+yMin.toFixed(1), +yMax.toFixed(1)], hipZtravel: +(z1 - z0).toFixed(1), curve: curve.join(" ") };
      }
      console.log("CLIPINFO " + JSON.stringify(out));
      setTxt(JSON.stringify(out));
      continueRender(h);
    })();
  }, [h]);
  return <AbsoluteFill style={{ background: "#000", color: "#fff", fontSize: 18, padding: 40 }}>{txt}</AbsoluteFill>;
};
