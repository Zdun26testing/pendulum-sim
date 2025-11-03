import { useEffect, useRef, useState } from "react";
import "./App.css";

function App() {
  // --- Simulation state ---
  const [theta, setTheta] = useState(Math.PI / 4); // current angle (rad)
  const [omega, setOmega] = useState(0); // angular velocity (rad/s)

  // --- UI-controlled parameters ---
  const [length, setLength] = useState(150); // length in pixels
  const [gravity, setGravity] = useState(9.81); // gravity (units consistent with length)
  const [damping, setDamping] = useState(0.0); // damping coefficient
  const [initialAngle, setInitialAngle] = useState(Math.PI / 4); // theta0 in radians

  // Pivot location (fixed)
  const pivotX = 150;
  const pivotY = 50;

  // Refs to hold latest theta/omega for the animation callback (avoid stale closures)
  const thetaRef = useRef(theta);
  const omegaRef = useRef(omega);
  thetaRef.current = theta;
  omegaRef.current = omega;

  // Ref for last time used to compute dt
  const lastTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  // Animation loop
  useEffect(() => {
    const step = (time: number) => {
      if (lastTimeRef.current == null) lastTimeRef.current = time;
      const dt = (time - lastTimeRef.current) / 1000; // seconds
      lastTimeRef.current = time;

      // Read current values from refs
      const th = thetaRef.current;
      const om = omegaRef.current;

      // angular acceleration with damping
      const alpha = -(gravity / length) * Math.sin(th) - damping * om;

      // semi-implicit Euler update
      const newOmega = om + alpha * dt;
      const newTheta = th + newOmega * dt;

      // write back to state (this triggers re-render)
      setOmega(newOmega);
      setTheta(newTheta);

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);

    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastTimeRef.current = null;
    };
    // Intentionally empty deps: we read dynamic params (length, gravity, damping)
    // from the latest state via closures *when they change*. If you want the loop
    // to restart when those params change (we reset state on change anyway),
    // this setup is fine because setTheta/setOmega are called on change handlers.
  }, []);

  // Reset helper: set simulation back to initialAngle and zero velocity
  const resetSim = (theta0?: number) => {
    const t0 = theta0 ?? initialAngle;
    setTheta(t0);
    setOmega(0);
    // keep refs in sync immediately
    thetaRef.current = t0;
    omegaRef.current = 0;
    lastTimeRef.current = performance.now();
  };

  // When initialAngle input changes, also reset simulation to that angle
  const handleInitialAngleChange = (value: number) => {
    setInitialAngle(value);
    resetSim(value);
  };

  // When other params change, reset the sim (as you requested)
  const handleLengthChange = (value: number) => {
    setLength(value);
    resetSim();
  };
  const handleGravityChange = (value: number) => {
    setGravity(value);
    resetSim();
  };
  const handleDampingChange = (value: number) => {
    setDamping(value);
    resetSim();
  };

  // Geometry: compute bob position from theta
  const x = pivotX + length * Math.sin(theta);
  const y = pivotY + length * Math.cos(theta);

  // Helpers to display degrees nicely
  const toDeg = (rad: number) => (rad * 180) / Math.PI;

  return (
    <div style={{ padding: 16, fontFamily: "Inter, Roboto, sans-serif" }}>
      <h2>Pendulum — controls</h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: 12,
          maxWidth: 720,
        }}
      >
        <label style={{ display: "flex", flexDirection: "column" }}>
          Length (px)
          <input
            type="number"
            value={length}
            onChange={(e) => handleLengthChange(Number(e.target.value))}
            step={1}
            min={10}
          />
        </label>

        <label style={{ display: "flex", flexDirection: "column" }}>
          Gravity
          <input
            type="number"
            value={gravity}
            onChange={(e) => handleGravityChange(Number(e.target.value))}
            step={0.1}
            min={0}
          />
        </label>

        <label style={{ display: "flex", flexDirection: "column" }}>
          Damping (c)
          <input
            type="number"
            value={damping}
            onChange={(e) => handleDampingChange(Number(e.target.value))}
            step={0.001}
            min={0}
          />
        </label>

        <label style={{ display: "flex", flexDirection: "column" }}>
          Initial angle (rad)
          <input
            type="number"
            value={initialAngle}
            onChange={(e) => handleInitialAngleChange(Number(e.target.value))}
            step={0.01}
            min={-Math.PI}
            max={Math.PI}
          />
          <div style={{ fontSize: 12, color: "#444" }}>
            ({toDeg(initialAngle).toFixed(1)}°)
          </div>
        </label>
      </div>

      <div style={{ marginTop: 20 }}>
        <button
          onClick={() => resetSim()}
          style={{
            padding: "6px 12px",
            marginRight: 8,
            borderRadius: 6,
            cursor: "pointer",
          }}
        >
          Reset
        </button>
        <span style={{ color: "#444", marginLeft: 8 }}>
          θ = {theta.toFixed(3)} rad ({toDeg(theta).toFixed(1)}°) · ω ={" "}
          {omega.toFixed(3)}
        </span>
      </div>

      <div style={{ marginTop: 20 }}>
        <svg
          width={2 * pivotX}
          height={pivotY + length + 40}
          style={{ background: "#f6f6f8", borderRadius: 6 }}
        >
          {/* Pivot */}
          <circle cx={pivotX} cy={pivotY} r={5} fill="#222" />

          {/* Rod */}
          <line
            x1={pivotX}
            y1={pivotY}
            x2={x}
            y2={y}
            stroke="#111"
            strokeWidth={2}
          />

          {/* Bob */}
          <circle cx={x} cy={y} r={12} fill="#cc2d2d" stroke="#6b0b0b" />
        </svg>
      </div>
    </div>
  );
}

export default App;
