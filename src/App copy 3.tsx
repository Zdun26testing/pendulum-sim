import React, { useRef, useState, useEffect } from "react";

export default function Pendulum() {
  const canvasRef = useRef(null);

  // Physical constants (in meters, seconds)
  const [length, setLength] = useState(1); // meters
  const [angle, setAngle] = useState(Math.PI / 4); // radians
  const [angularVelocity, setAngularVelocity] = useState(0);
  const [gravity, setGravity] = useState(9.81); // m/s²
  const [damping, setDamping] = useState(0.02); // friction coefficient (default)

  // Interaction states
  const [isDragging, setIsDragging] = useState(false);
  const [paused, setPaused] = useState(false);

  // Simulation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    let animationFrameId;
    const origin = { x: canvas.width / 2, y: 50 };
    const pxPerMeter = 200; // scale for visualizing meters

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Physics simulation
      const dt = 0.016; // ~60 FPS
      const angularAcceleration = (-gravity / length) * Math.sin(angle) - damping * angularVelocity;
      setAngularVelocity((v) => v + angularAcceleration * dt);
      setAngle((a) => a + angularVelocity * dt);

      // Compute bob position
      const x = origin.x + length * pxPerMeter * Math.sin(angle);
      const y = origin.y + length * pxPerMeter * Math.cos(angle);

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

      if (!paused && !isDragging) {
        animationFrameId = requestAnimationFrame(draw);
      }
    };

    if (!paused && !isDragging) {
      animationFrameId = requestAnimationFrame(draw);
    }

    return () => cancelAnimationFrame(animationFrameId);
  }, [angle, angularVelocity, gravity, length, paused, damping, isDragging]);

  // Mouse interaction — drag to set angle
  const handleMouseDown = (e) => {
    setIsDragging(true);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const origin = { x: rect.width / 2, y: 50 };
    const dx = e.clientX - rect.left - origin.x;
    const dy = e.clientY - rect.top - origin.y;
    setAngle(Math.atan2(dx, dy));
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setAngularVelocity(0);
  };

  const handleReset = () => {
    setAngle(Math.PI / 4);
    setAngularVelocity(0);
  };

  return (
    <div className="flex flex-col items-center gap-4 p-4">
      <canvas
        ref={canvasRef}
        width={600}
        height={600}
        className="bg-white rounded shadow"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      />
      <div className="flex flex-col gap-2 w-full max-w-md">
        <label className="flex justify-between">
          <span>Length (m):</span>
          <input
            type="range"
            min="0.5"
            max="2"
            step="0.01"
            value={length}
            onChange={(e) => setLength(parseFloat(e.target.value))}
          />
          <span>{length.toFixed(2)}</span>
        </label>
        <label className="flex justify-between">
          <span>Gravity (m/s²):</span>
          <input
            type="range"
            min="1"
            max="20"
            step="0.1"
            value={gravity}
            onChange={(e) => setGravity(parseFloat(e.target.value))}
          />
          <span>{gravity.toFixed(2)}</span>
        </label>
        <label className="flex justify-between">
          <span>Damping:</span>
          <input
            type="range"
            min="0"
            max="0.1"
            step="0.001"
            value={damping}
            onChange={(e) => setDamping(parseFloat(e.target.value))}
          />
          <span>{damping.toFixed(3)}</span>
        </label>
        <div className="flex justify-center gap-4 mt-4">
          <button
            onClick={() => setPaused((p) => !p)}
            className="px-4 py-2 bg-blue-500 text-white rounded"
          >
            {paused ? "Resume" : "Pause"}
          </button>
          <button
            onClick={handleReset}
            className="px-4 py-2 bg-gray-500 text-white rounded"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
