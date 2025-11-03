import React, { useRef, useState, useEffect } from "react";

export default function Pendulum() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Physical constants
  const [length, setLength] = useState(1); // meters
  const [angle, setAngle] = useState(Math.PI / 4);
  const [angularVelocity, setAngularVelocity] = useState(0);
  const [gravity, setGravity] = useState(9.81);
  const [damping, setDamping] = useState(0.02);

  // Interaction
  const [isDragging, setIsDragging] = useState(false);
  const [paused, setPaused] = useState(false);

  // Refs for physics state to avoid async issues
  const angleRef = useRef(angle);
  const angularVelocityRef = useRef(angularVelocity);
  angleRef.current = angle;
  angularVelocityRef.current = angularVelocity;

  // Animation loop
  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const pxPerMeter = 200;

    let animationFrameId: number;
    const origin = { x: canvas.width / 2, y: 100 };

    const draw = () => {
      // Clear and fill white background
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Physics update
      if (!paused && !isDragging) {
        const dt = 0.016; // ~60 FPS
        const alpha = (-gravity / length) * Math.sin(angleRef.current) - damping * angularVelocityRef.current;
        angularVelocityRef.current += alpha * dt;
        angleRef.current += angularVelocityRef.current * dt;

        setAngularVelocity(angularVelocityRef.current);
        setAngle(angleRef.current);
      }

      // Compute bob position
      const x = origin.x + length * pxPerMeter * Math.sin(angleRef.current);
      const y = origin.y + length * pxPerMeter * Math.cos(angleRef.current);

      // Draw rod
      ctx.beginPath();
      ctx.moveTo(origin.x, origin.y);
      ctx.lineTo(x, y);
      ctx.strokeStyle = "black";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw bob
      ctx.beginPath();
      ctx.arc(x, y, 20, 0, 2 * Math.PI);
      ctx.fillStyle = "red";
      ctx.fill();
      ctx.stroke();

      animationFrameId = requestAnimationFrame(draw);
    };

    animationFrameId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animationFrameId);
  }, [paused, isDragging, gravity, length, damping]);

  // Mouse drag
  const handleMouseDown = () => setIsDragging(true);
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;
    const rect = canvasRef.current!.getBoundingClientRect();
    const origin = { x: rect.width / 2, y: 100 };
    const dx = e.clientX - rect.left - origin.x;
    const dy = e.clientY - rect.top - origin.y;
    const newAngle = Math.atan2(dx, dy);
    setAngle(newAngle);
    angleRef.current = newAngle;
    setAngularVelocity(0);
    angularVelocityRef.current = 0;
  };
  const handleMouseUp = () => setIsDragging(false);
  const handleReset = () => {
    const initialAngle = Math.PI / 4;
    setAngle(initialAngle);
    angleRef.current = initialAngle;
    setAngularVelocity(0);
    angularVelocityRef.current = 0;
  };

  // Derived physics
  const period = 2 * Math.PI * Math.sqrt(length / gravity);
  const energy =
    gravity * length * (1 - Math.cos(angle)) +
    0.5 * length * length * angularVelocity * angularVelocity;

  return (
    <div
      style={{
        width: "100vw",
        minHeight: "100vh",
        background: "white",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        boxSizing: "border-box",
      }}
    >
      <canvas
        ref={canvasRef}
        width={Math.min(window.innerWidth * 0.9, 800)}
        height={Math.min(window.innerHeight * 0.6, 600)}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="rounded shadow"
        style={{ background: "#ffffff" }}
      />

      {/* Controls */}
      <div
        style={{
          marginTop: 20,
          display: "flex",
          flexDirection: "column",
          gap: 10,
          width: "90%",
          maxWidth: 600,
          color: "#222",
        }}
      >
        <label style={{ display: "flex", justifyContent: "space-between" }}>
          <span>Length (m): {length.toFixed(2)}</span>
          <input
            type="range"
            min="0.5"
            max="2"
            step="0.01"
            value={length}
            onChange={(e) => setLength(parseFloat(e.target.value))}
          />
        </label>

        <label style={{ display: "flex", justifyContent: "space-between" }}>
          <span>Gravity (m/s²): {gravity.toFixed(2)}</span>
          <input
            type="range"
            min="1"
            max="20"
            step="0.1"
            value={gravity}
            onChange={(e) => setGravity(parseFloat(e.target.value))}
          />
        </label>

        <label style={{ display: "flex", justifyContent: "space-between" }}>
          <span>Damping: {damping.toFixed(3)}</span>
          <input
            type="range"
            min="0"
            max="0.1"
            step="0.001"
            value={damping}
            onChange={(e) => setDamping(parseFloat(e.target.value))}
          />
        </label>

        <div style={{ display: "flex", justifyContent: "center", gap: 10 }}>
          <button onClick={() => setPaused((p) => !p)}>
            {paused ? "Resume" : "Pause"}
          </button>
          <button onClick={handleReset}>Reset</button>
        </div>

        {/* Derived values */}
        <div>Period (small angle): {period.toFixed(2)} s</div>
        <div>Energy: {energy.toFixed(4)}</div>
      </div>
    </div>
  );
}
