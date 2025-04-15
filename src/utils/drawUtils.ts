// import { Keypoint } from '@tensorflow-models/pose-detection';

// export function drawKeypoints(keypoints: Keypoint[], ctx: CanvasRenderingContext2D) {
//   const radius = 5;
//   for (const keypoint of keypoints) {
//     if (keypoint.score && keypoint.score > 0.4) {
//       const { x, y } = keypoint;
//       ctx.beginPath();
//       ctx.arc(x, y, radius, 0, 2 * Math.PI);
//       ctx.fillStyle = 'rgb(0, 255, 0)';
//       ctx.fill();
//     }
//   }
// }

// export function drawSkeleton(keypoints: Keypoint[], ctx: CanvasRenderingContext2D) {
//   const adjacentPairs: [string, string][] = [
//     ['left_shoulder', 'right_shoulder'],
//     ['left_shoulder', 'left_elbow'],
//     ['left_elbow', 'left_wrist'],
//     ['right_shoulder', 'right_elbow'],
//     ['right_elbow', 'right_wrist'],
//     ['left_hip', 'right_hip'],
//     ['left_shoulder', 'left_hip'],
//     ['right_shoulder', 'right_hip'],
//     ['left_hip', 'left_knee'],
//     ['left_knee', 'left_ankle'],
//     ['right_hip', 'right_knee'],
//     ['right_knee', 'right_ankle']
//   ];

//   const findPoint = (name: string) => keypoints.find(p => p.name === name && p.score && p.score > 0.4);

  

//   ctx.strokeStyle = 'rgb(255, 255, 255)';
//   ctx.lineWidth = 2;

//   for (const [a, b] of adjacentPairs) {
//     const kp1 = findPoint(a);
//     const kp2 = findPoint(b);
//     if (kp1 && kp2) {
//       ctx.beginPath();
//       ctx.moveTo(kp1.x, kp1.y);
//       ctx.lineTo(kp2.x, kp2.y);
//       ctx.stroke();
//     }
//   }
// }
