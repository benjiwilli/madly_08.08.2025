import React, { useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Sphere, Line } from '@react-three/drei';
import { Vector3 } from 'three';


// Immersive Data Point Component
function DataPoint({ data, position, color, size = 0.2 }) {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y += Math.sin(state.clock.elapsedTime + position[0]) * 0.01;
      if (hovered) {
        meshRef.current.scale.setScalar(1.5);
      } else {
        meshRef.current.scale.setScalar(1);
      }
    }
  });

  return (
    <group position={position}>
      <Sphere
        ref={meshRef}
        args={[size, 16, 16]}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <meshStandardMaterial
          color={color}
          transparent
          opacity={hovered ? 0.9 : 0.7}
          emissive={color}
          emissiveIntensity={hovered ? 0.3 : 0.1}
        />
      </Sphere>
      
      {hovered && (
        <Text
          position={[0, size + 0.5, 0]}
          fontSize={0.15}
          color="white"
          anchorX="center"
          anchorY="bottom"
          backgroundColor="#000000"
          backgroundOpacity={0.8}
          padding={0.1}
        >
          {data.label}: {data.value}
        </Text>
      )}
    </group>
  );
}

// Data Flow Lines
function DataFlowLines({ dataPoints }) {
  const lines = [];
  
  for (let i = 0; i < dataPoints.length - 1; i++) {
    const start = new Vector3(...dataPoints[i].position);
    const end = new Vector3(...dataPoints[i + 1].position);
    lines.push({ start, end, intensity: dataPoints[i].value });
  }

  return (
    <>
      {lines.map((line, index) => (
        <Line
          key={index}
          points={[line.start, line.end]}
          color={`hsl(${(line.intensity * 120) % 360}, 70%, 50%)`}
          lineWidth={2}
          transparent
          opacity={0.6}
        />
      ))}
    </>
  );
}

// Interactive 3D Chart
function Interactive3DChart({ data, chartType }) {
  const groupRef = useRef();

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.005;
    }
  });

  const processedData = data.map((item, index) => ({
    ...item,
    position: [
      Math.cos((index / data.length) * Math.PI * 2) * 3,
      item.value * 0.05, // Scale value to reasonable height
      Math.sin((index / data.length) * Math.PI * 2) * 3
    ],
    color: `hsl(${(item.value * 120) % 360}, 70%, 50%)`
  }));

  return (
    <group ref={groupRef}>
      {/* Data Points */}
      {processedData.map((point, index) => (
        <DataPoint
          key={index}
          data={point}
          position={point.position}
          color={point.color}
          size={Math.max(0.1, point.value * 0.01)}
        />
      ))}

      {/* Data Flow Lines */}
      <DataFlowLines dataPoints={processedData} />

      {/* Central Hub */}
      <Sphere args={[0.5, 32, 32]} position={[0, 0, 0]}>
        <meshStandardMaterial
          color="#4f46e5"
          transparent
          opacity={0.3}
          emissive="#4f46e5"
          emissiveIntensity={0.2}
        />
      </Sphere>

      {/* Chart Title */}
      <Text
        position={[0, 4, 0]}
        fontSize={0.4}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {chartType} - 3D Visualization
      </Text>
    </group>
  );
}

// Immersive Environment
function ImmersiveEnvironment({ children }) {
  return (
    <group>
      {/* Ambient Particles */}
      {Array.from({ length: 50 }).map((_, i) => (
        <Sphere
          key={i}
          args={[0.02, 8, 8]}
          position={[
            (Math.random() - 0.5) * 20,
            (Math.random() - 0.5) * 10,
            (Math.random() - 0.5) * 20
          ]}
        >
          <meshStandardMaterial
            color="#ffffff"
            transparent
            opacity={0.1}
          />
        </Sphere>
      ))}

      {/* Grid Floor */}
      <gridHelper args={[20, 20, '#333333', '#333333']} position={[0, -5, 0]} />

      {/* Lighting */}
      <ambientLight intensity={0.3} />
      <directionalLight position={[10, 10, 5]} intensity={0.8} />
      <pointLight position={[-10, 5, -5]} intensity={0.5} color="#4f46e5" />
      <pointLight position={[10, 5, 5]} intensity={0.5} color="#10b981" />

      {children}
    </group>
  );
}

// Main Immersive Analytics Component
export default function ImmersiveAnalytics({ 
  data = [], 
  chartType = 'Performance Metrics',
  className = '' 
}) {
  const [viewMode, setViewMode] = useState('3d'); // '3d', 'vr', 'ar'


  // Sample data if none provided
  const sampleData = data.length > 0 ? data : [
    { label: 'Revenue', value: 150, category: 'financial' },
    { label: 'EBITDA', value: 45, category: 'financial' },
    { label: 'Growth Rate', value: 25, category: 'performance' },
    { label: 'Market Share', value: 12, category: 'market' },
    { label: 'Customer Satisfaction', value: 85, category: 'quality' },
    { label: 'Employee Retention', value: 92, category: 'hr' },
    { label: 'Innovation Index', value: 78, category: 'innovation' },
    { label: 'Operational Efficiency', value: 67, category: 'operations' }
  ];

  return (
    <div className={`relative w-full h-96 bg-gray-900 rounded-lg ${className}`}>
      {/* View Mode Controls */}
      <div className="absolute top-4 left-4 z-10 flex space-x-2">
        {['3d', 'vr', 'ar'].map(mode => (
          <button
            key={mode}
            onClick={() => setViewMode(mode)}
            className={`px-3 py-1 rounded text-sm font-medium ${
              viewMode === mode
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {mode.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Analytics Info Panel */}
      <div className="absolute top-4 right-4 bg-gray-800 bg-opacity-90 text-white p-3 rounded-lg text-sm z-10 max-w-xs">
        <h4 className="font-semibold mb-2">Immersive Analytics</h4>
        <p className="text-xs text-gray-300 mb-2">
          Explore data in 3D space. Hover over data points for details.
        </p>
        <div className="text-xs">
          <p>Data Points: {sampleData.length}</p>
          <p>Mode: {viewMode.toUpperCase()}</p>
          <p>Interactive: Yes</p>
        </div>
      </div>

      {/* 3D Canvas */}
      <Canvas
        style={{ width: '100%', height: '100%' }}
        camera={{ position: [8, 5, 8], fov: 60 }}
      >
        <ImmersiveEnvironment>
          <Interactive3DChart 
            data={sampleData} 
            chartType={chartType}
          />
        </ImmersiveEnvironment>
        
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={3}
          maxDistance={20}
          autoRotate={viewMode === '3d'}
          autoRotateSpeed={0.5}
        />
      </Canvas>

      {/* Data Legend */}
      <div className="absolute bottom-4 left-4 bg-gray-800 bg-opacity-90 text-white p-3 rounded-lg text-xs z-10">
        <h5 className="font-semibold mb-2">Data Categories</h5>
        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span>Financial</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span>Performance</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
            <span>Market</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
            <span>Quality</span>
          </div>
        </div>
      </div>

      {/* Controls Help */}
      <div className="absolute bottom-4 right-4 bg-gray-800 bg-opacity-75 text-white p-2 rounded text-xs">
        <p>🖱️ Drag to rotate • 🔍 Scroll to zoom • Hover for data details</p>
      </div>
    </div>
  );
}
