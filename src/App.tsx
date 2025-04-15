import { useEffect, useRef, useState } from 'react';
import './App.css';
import { Pose, POSE_CONNECTIONS, POSE_LANDMARKS, Results } from '@mediapipe/pose';
import { drawConnectors, drawLandmarks } from '@mediapipe/drawing_utils';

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
  const [stage, setStage] = useState<'up' | 'down' | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const poseRef = useRef<Pose | null>(null);


  useEffect(() => {
    const pose = new Pose({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`
    });
    pose.setOptions({
      modelComplexity: 1,
      smoothLandmarks: true,
      enableSegmentation: false,
      smoothSegmentation: false,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5
    });
    pose.onResults(onResults);
    poseRef.current = pose;
    startCamera();
  }, []);

  const startCamera = async () => {
    const video = videoRef.current;
    if (!video) return;
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    video.srcObject = stream;
    await video.play();

    const process = async () => {
      if (poseRef.current && video.videoWidth > 0) {
        await poseRef.current.send({ image: video });
      }
      requestAnimationFrame(process);
    };
    requestAnimationFrame(process);
  };

  const onResults = (results: Results) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const video = videoRef.current;
    if (!ctx || !canvas || !video) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    if (results.poseLandmarks) {
      drawConnectors(ctx, results.poseLandmarks, POSE_CONNECTIONS, { color: '#00FF00', lineWidth: 2 });
      drawLandmarks(ctx, results.poseLandmarks, { color: '#FF0000', lineWidth: 1 });
      handleExerciseLogic(currentExercise, results.poseLandmarks);
    }
  };

  const getAngle = (a: any, b: any, c: any): number => {
    const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
    let angle = Math.abs((radians * 180) / Math.PI);
    if (angle > 180) angle = 360 - angle;
    return angle;
  };

  const handleExerciseLogic = (exercise: string, keypoints: any[]) => {
    const get = (index: number) => keypoints[index];
    let angle = 0;
    switch (exercise) {
      case 'bicep_curl': {
        const shoulder = get(POSE_LANDMARKS.RIGHT_SHOULDER);
        const elbow = get(POSE_LANDMARKS.RIGHT_ELBOW);
        const wrist = get(POSE_LANDMARKS.RIGHT_WRIST);
        angle = getAngle(shoulder, elbow, wrist);
        if (angle > 150) setStage('down');
        if (angle < 40 && stage === 'down') {
          setStage('up');
          setCount((prev) => prev + 1);
        }
        break;
      }
      // case 'squats': {
      //   const hip = get(POSE_LANDMARKS.RIGHT_HIP);
      //   const knee = get(POSE_LANDMARKS.RIGHT_KNEE);
      //   const ankle = get(POSE_LANDMARKS.RIGHT_ANKLE);
      //   angle = getAngle(hip, knee, ankle);
      //   if (angle < 90) setStage('down');
      //   if (angle > 160 && stage === 'down') {
      //     setStage('up');
      //     setCount((prev) => prev + 1);
      //   }
      //   break;
      // }
      case 'pullups': {
        const shoulder = get(POSE_LANDMARKS.RIGHT_SHOULDER);
        const elbow = get(POSE_LANDMARKS.RIGHT_ELBOW);
        const wrist = get(POSE_LANDMARKS.RIGHT_WRIST);
        angle = getAngle(shoulder, elbow, wrist);
        if (angle > 160) setStage('down');
        if (angle < 40 && stage === 'down') {
          setStage('up');
          setCount((prev) => prev + 1);
        }
        break;
      }
      // case 'leg_press': {
      //   const hip = get(POSE_LANDMARKS.RIGHT_HIP);
      //   const knee = get(POSE_LANDMARKS.RIGHT_KNEE);
      //   const ankle = get(POSE_LANDMARKS.RIGHT_ANKLE);
      //   angle = getAngle(hip, knee, ankle);
      //   if (angle < 90) setStage('down');
      //   if (angle > 160 && stage === 'down') {
      //     setStage('up');
      //     setCount((prev) => prev + 1);
      //   }
      //   break;
      // }
      case 'bench_press': {
        const shoulder = get(POSE_LANDMARKS.RIGHT_SHOULDER);
        const elbow = get(POSE_LANDMARKS.RIGHT_ELBOW);
        const wrist = get(POSE_LANDMARKS.RIGHT_WRIST);
        angle = getAngle(shoulder, elbow, wrist);
        if (angle > 160) setStage('down');
        if (angle < 30 && stage === 'down') {
          setStage('up');
          setCount((prev) => prev + 1);
        }
        break;
      }
    }
  };

  const handleExerciseChange = (exercise: string) => {
    setCurrentExercise(exercise);
    setCount(0);
    setStage(null);
  };

  return (
    <div className="app">
      <h1>🏋️ Pose Tracker (Frontend Only with MediaPipe)</h1>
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
      </div>
      <h2>{exerciseNames[currentExercise]}</h2>
      <div className="counter">Reps: {count}</div>
      <video ref={videoRef} className="video" hidden muted></video>
      <canvas ref={canvasRef} className="canvas" />
    </div>
  );
}

export default App;
