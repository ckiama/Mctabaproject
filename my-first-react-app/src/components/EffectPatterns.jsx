// src/EffectPatterns.jsx
import { useState, useEffect } from 'react';

function EffectPatterns() {
  const [count, setCount] = useState(0);
  const [name, setName] = useState('');

  // Pattern 1: Run once on mount
  useEffect(() => {
    console.log('Component mounted');
  }, []);

  // Pattern 2: Run when count changes
  useEffect(() => {
    document.title = `Count: ${count}`;
    console.log('Count changed to:', count);
  }, [count]);

  // Pattern 3: Run when name changes
  useEffect(() => {
    if (name) {
      console.log('Name updated to:', name);
    }
  }, [name]);

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h2>Effect Patterns</h2>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>Increment</button>
      <div style={{ marginTop: '16px' }}>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Type your name"
          style={{ padding: '8px', fontSize: '16px' }}
        />
        {name && <p>Habari, {name}!</p>}
      </div>
    </div>
  );
}

export default EffectPatterns;