import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import './App.css';

const exerciseList = [
  'bicep_curl',
  'pushup',
  'pullups',
  'squats',
  'leg_press',
  'bench_press'
];

const exerciseNames: Record<string, string> = {
  bicep_curl: 'Bicep Curl',
  pushup: 'Pushup',
  pullups: 'Pullups',
  squats: 'Squats',
  leg_press: 'Leg Press',
  bench_press: 'Bench Press'
};

function App() {
  const [currentExercise, setCurrentExercise] = useState('bicep_curl');
  const [count, setCount] = useState(0);
  const ws = useRef<WebSocket | null>(null);

  // ✅ Set up WebSocket only ONCE on mount
  useEffect(() => {
    ws.current = new WebSocket(`ws://localhost:8000/ws`);
    ws.current.onopen = () => console.log('WebSocket connected');

    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setCount(data[currentExercise]?.count || 0);
    };

    ws.current.onerror = (err) => {
      console.error('WebSocket error:', err);
    };

    return () => {
      ws.current?.close();
    };
  }, []);

  const waitForSocketReady = (): Promise<void> => {
    return new Promise((resolve, reject) => {
      const maxWait = 3000;
      const interval = 50;
      let waited = 0;
      const check = () => {
        if (ws.current?.readyState === WebSocket.OPEN) {
          resolve();
        } else if (waited >= maxWait) {
          reject(new Error("WebSocket connection timed out"));
        } else {
          waited += interval;
          setTimeout(check, interval);
        }
      };
      check();
    });
  };

  const handleExerciseChange = async (exercise: string) => {
    setCurrentExercise(exercise);
    setCount(0);
    try {
      await waitForSocketReady();
      ws.current?.send(JSON.stringify({ exercise }));
      await axios.post(`http://localhost:8000/select/${exercise}`);
    } catch (err) {
      console.error('Failed to send WebSocket message:', err);
      alert('WebSocket not ready. Please wait a moment and try again!');
    }
  };

  const handleStop = async () => {
    try {
      const res = await axios.post(`http://localhost:8000/stop`);
      alert(`Stopped! Final count: ${count} | Server says: ${res.data.message}`);
    } catch (err) {
      alert('Failed to stop tracking.');
    }
  };

  return (
    <div className="app">
      <h1>🏋️ Exercise Tracker</h1>
      <div className="controls">
        {exerciseList.map((ex) => (
          <button
            key={ex}
            className={`btn ${currentExercise === ex ? 'active' : ''}`}
            onClick={() => handleExerciseChange(ex)}
          >
            {exerciseNames[ex]}
          </button>
        ))}
        <button className="btn stop" onClick={handleStop}>
          Stop
        </button>
      </div>
      <h2>{exerciseNames[currentExercise]}</h2>
      <div className="counter">{count}</div>
    </div>
  );
}

export default App;
