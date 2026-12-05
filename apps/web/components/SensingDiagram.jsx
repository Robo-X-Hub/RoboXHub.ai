import './sensing-diagram.css';

const diagrams = {
  stereo: {
    title: 'Stereo depth',
    steps: ['Capture left and right views', 'Match points across views', 'Use disparity to estimate depth'],
  },
  itof: {
    title: 'Indirect time of flight',
    steps: ['Emit modulated infrared light', 'Measure the return phase shift', 'Convert the phase shift to distance'],
  },
  lidar: {
    title: 'LiDAR point cloud',
    steps: ['Emit light in a known direction', 'Measure return time', 'Place the sample in 3D space'],
  },
  fusion: {
    title: 'Complementary sensor streams',
    steps: ['LiDAR samples distance', 'RGB records appearance', 'The IMU reports motion'],
  },
  comparison: {
    title: 'Three kinds of sensor output',
    steps: ['RGB camera: color pixels', 'Depth camera: depth per pixel', '3D LiDAR: spatial samples'],
  },
  power: {
    title: 'Bring up one subsystem at a time',
    steps: ['Power and compute', 'Perception and feedback', 'Control and actuation'],
  },
  ros: {
    title: 'Bring LiDAR data into ROS 2',
    steps: ['Driver publishes points', 'TF connects sensor and robot frames', 'RViz shows the point cloud'],
  },
  python: {
    title: 'Verify a first Python capture',
    steps: ['Discover the camera', 'Select a stream profile', 'Read and inspect a frame'],
  },
  opencv: {
    title: 'Pass camera frames to OpenCV',
    steps: ['Capture through the SDK', 'Convert the frame format', 'Process color or depth'],
  },
};

export default function SensingDiagram({ kind }) {
  const { title, steps } = diagrams[kind];
  return (
    <figure className="rx-sensing-diagram">
      <figcaption>
        <strong>{title}</strong>
        <small>Concept diagram</small>
      </figcaption>
      <ol>
        {steps.map(step => <li key={step}>{step}</li>)}
      </ol>
    </figure>
  );
}
