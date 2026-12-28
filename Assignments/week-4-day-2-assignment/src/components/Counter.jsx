import { useState } from "react";

// Enhanced Counter with custom step, conditional color, 5-item history, and undo
function Counter() {
  const [count, setCount] = useState(0);
  const [step, setStep] = useState(1);
  const [history, setHistory] = useState([]);

  const updateCount = (nextCount) => {
    setHistory((prev) => [...prev, count].slice(-5));
    setCount(nextCount);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setCount(previous);
  };

  const handleReset = () => {
    if (count === 0) return;
    updateCount(0);
  };

  const countColor =
    count > 0 ? "count-positive" : count < 0 ? "count-negative" : "count-zero";

  const recentTrail = [...history, count].slice(-5);

  return (
    <div className="card counter-card">
      <div className={`counter-display ${countColor}`}>{count}</div>

      <div className="step-control">
        <label htmlFor="step-input">Step:</label>
        <input
          id="step-input"
          type="number"
          min="1"
          value={step}
          onChange={(e) => setStep(Math.max(1, Number(e.target.value) || 1))}
        />
      </div>

      <div className="button-row">
        <button className="btn btn-primary" onClick={() => updateCount(count + step)}>
          +{step}
        </button>
        <button className="btn btn-primary" onClick={() => updateCount(count - step)}>
          -{step}
        </button>
        <button className="btn btn-outline" onClick={handleUndo} disabled={history.length === 0}>
          Undo
        </button>
        <button className="btn btn-ghost" onClick={handleReset}>
          Reset
        </button>
      </div>

      <div className="history-trail">
        <strong>History:</strong> {recentTrail.join(" → ")}
      </div>
    </div>
  );
}

export default Counter;
