import { useEffect, useRef, useState } from "react";
import "./App.css";

function App() {
  // --- Simulation state ---
  const [theta, setTheta] = useState(Math.PI / 4);
  const [omega, setOmega] = useState(0);

  // --- UI-controlled parameters ---
  const [length, setLength] = useState(150); // length in pixels
  const [gravity, setGravity] = useState(9.81);
  const [damping, setDamping] = useState(0.0);
  const [initialAngle, setInitialAngle] = useState(Math.PI / 4);

  // --- Interaction flags ---
  const [isDragging, setIsDragging] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const pivotX = 150;
  const pivotY = 50;

  const thetaRef = useRef(theta);
  const omegaRef = useRef(omega);
  thetaRef.current = theta;
  omegaRef.current = omega;

  const lastTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  // --- Animation loop ---
  useEffect(() => {
    const step = (time: number) => {
      if (isPaused || isDragging) {
        rafRef.current = requestAnimationFrame(step);
        return;
      }

      if (lastTimeRef.current == null) lastTimeRef.current = time;
      const dt = (time - lastTimeRef.current) / 1000;
      lastTimeRef.current = time;

      const th = thetaRef.current;
      const om = omegaRef.current;

      const alpha = -(gravity / length) * Math.sin(th) - damping * om;

      const newOmega = om + alpha * dt;
      const newTheta = th + newOmega * dt;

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
  }, [isPaused, isDragging, gravity, length, damping]);

  // --- Reset function ---
  const resetSim = (theta0?: number) => {
    const t0 = theta0 ?? initialAngle;
    setTheta(t0);
    setOmega(0);
    thetaRef.current = t0;
    omegaRef.current = 0;
    lastTimeRef.current = performance.now();
  };

  // --- Handlers for inputs ---
  const handleInitialAngleChange = (value: number) => {
    setInitialAngle(value);
    resetSim(value);
  };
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

  // --- Pendulum geometry ---
  const x = pivotX + length * Math.sin(theta);
  const y = pivotY + length * Math.cos(theta);
  const toDeg = (rad: number) => (rad * 180) / Math.PI;

  // --- Derived physics quantities ---
  const period = 2 * Math.PI * Math.sqrt(length / gravity);
  const energy =
    gravity * length * (1 - Math.cos(theta)) +
    0.5 * length * length * omega * omega;

  // --- Mouse drag handlers ---
  const handleMouseDown = (e: React.MouseEvent<SVGCircleElement>) => {
    setIsDragging(true);
    setIsPaused(true);
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!isDragging) return;
    const rect = (e.target as SVGElement).getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const dx = mx - pivotX;
    const dy = my - pivotY;
    const newTheta = Math.atan2(dx, dy); // atan2(x, y)
    setTheta(newTheta);
    thetaRef.current = newTheta;
  };

  const handleMouseUp = () => {
    if (isDragging) {
      setIsDragging(false);
      setOmega(0);
      omegaRef.current = 0;
      setIsPaused(false);
    }
  };

  return (
    <div style={{ padding: 16, fontFamily: "Inter, Roboto, sans-serif" }}>
      <h2>Pendulum — controls</h2>

      {/* === Control inputs === */}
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

      {/* === Buttons === */}
      <div style={{ marginTop: 20 }}>
        <button
          onClick={() => setIsPaused((p) => !p)}
          style={{
            padding: "6px 12px",
            marginRight: 8,
            borderRadius: 6,
            cursor: "pointer",
          }}
        >
          {isPaused ? "Resume" : "Pause"}
        </button>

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

      {/* === Derived values === */}
      <div style={{ marginTop: 12, color: "#333" }}>
        <div>Period (small angle): {period.toFixed(2)} s</div>
        <div>Energy: {energy.toFixed(4)} (arbitrary units)</div>
      </div>

      {/* === Pendulum SVG === */}
      <div style={{ marginTop: 20 }}>
        <svg
          width={2 * pivotX}
          height={pivotY + length + 40}
          style={{ background: "#f6f6f8", borderRadius: 6 }}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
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

          {/* Bob (draggable) */}
          <circle
            cx={x}
            cy={y}
            r={12}
            fill={isDragging ? "#f36" : "#cc2d2d"}
            stroke="#6b0b0b"
            onMouseDown={handleMouseDown}
          />
        </svg>
      </div>
    </div>
  );
}

export default App;
