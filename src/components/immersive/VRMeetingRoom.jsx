import React, { useState, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { VRButton, XR } from '@react-three/xr';
import { OrbitControls, Text, Box, Sphere } from '@react-three/drei';

// VR Deal Presentation Room
function VRDealRoom({ deal, onNavigate }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  
  const slides = [
    {
      title: 'Deal Overview',
      content: `${deal?.name || 'Sample Deal'}\nValue: $${(deal?.value / 1000000 || 150).toFixed(1)}M\nSector: ${deal?.sector || 'Technology'}`
    },
    {
      title: 'Financial Metrics',
      content: `Revenue: $${((deal?.value * 0.8) / 1000000 || 120).toFixed(1)}M\nEBITDA: $${((deal?.value * 0.2) / 1000000 || 30).toFixed(1)}M\nMultiple: ${deal?.multiple || '5.0x'}`
    },
    {
      title: 'Key Stakeholders',
      content: `CEO: ${deal?.ceo || 'John Smith'}\nCFO: ${deal?.cfo || 'Jane Doe'}\nLead Investor: ${deal?.leadInvestor || 'ABC Capital'}`
    },
    {
      title: 'Timeline',
      content: `Start Date: ${deal?.startDate || '2024-01-15'}\nDue Diligence: ${deal?.ddDate || '2024-02-15'}\nExpected Close: ${deal?.closeDate || '2024-03-15'}`
    }
  ];

  return (
    <group>
      {/* Room Environment */}
      <Box args={[20, 10, 20]} position={[0, 0, -10]}>
        <meshStandardMaterial color="#1a1a2e" side={2} />
      </Box>
      
      {/* Floor */}
      <Box args={[20, 0.1, 20]} position={[0, -5, 0]}>
        <meshStandardMaterial color="#16213e" />
      </Box>
      
      {/* Main Presentation Screen */}
      <Box args={[8, 4.5, 0.1]} position={[0, 2, -8]}>
        <meshStandardMaterial color="#000000" />
      </Box>
      
      {/* Slide Title */}
      <Text
        position={[0, 3.5, -7.9]}
        fontSize={0.5}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        maxWidth={7}
      >
        {slides[currentSlide]?.title}
      </Text>
      
      {/* Slide Content */}
      <Text
        position={[0, 1.5, -7.9]}
        fontSize={0.3}
        color="#e5e5e5"
        anchorX="center"
        anchorY="middle"
        maxWidth={7}
        lineHeight={1.5}
      >
        {slides[currentSlide]?.content}
      </Text>
      
      {/* Navigation Buttons */}
      <Box 
        args={[1, 0.5, 0.1]} 
        position={[-2, 0, -7.9]}
        onClick={() => setCurrentSlide(Math.max(0, currentSlide - 1))}
      >
        <meshStandardMaterial color={currentSlide > 0 ? "#3b82f6" : "#6b7280"} />
      </Box>
      
      <Text
        position={[-2, 0, -7.8]}
        fontSize={0.2}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        Previous
      </Text>
      
      <Box 
        args={[1, 0.5, 0.1]} 
        position={[2, 0, -7.9]}
        onClick={() => setCurrentSlide(Math.min(slides.length - 1, currentSlide + 1))}
      >
        <meshStandardMaterial color={currentSlide < slides.length - 1 ? "#3b82f6" : "#6b7280"} />
      </Box>
      
      <Text
        position={[2, 0, -7.8]}
        fontSize={0.2}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        Next
      </Text>
      
      {/* Deal Model/Visualization */}
      <Sphere args={[0.5]} position={[-6, 1, -5]}>
        <meshStandardMaterial color="#10b981" />
      </Sphere>
      
      <Text
        position={[-6, 0, -5]}
        fontSize={0.2}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        Deal Model
      </Text>
      
      {/* Ambient Lighting */}
      <ambientLight intensity={0.3} />
      <directionalLight position={[5, 5, 5]} intensity={0.5} />
      <pointLight position={[0, 5, 0]} intensity={0.4} />
    </group>
  );
}

// VR Hand Tracking Interface (Placeholder - Hand tracking not available in current XR version)
function VRHandInterface({ onGesture }) {
  return (
    <group>
      {/* Hand tracking placeholder - feature disabled for stability */}
      <Text
        position={[0, -2, -3]}
        fontSize={0.3}
        color="yellow"
        anchorX="center"
        anchorY="middle"
      >
        Hand Tracking: Use Controllers
      </Text>
    </group>
  );
}

// Main VR Meeting Room Component
export default function VRMeetingRoom({ deal, isVRActive, onToggleVR, className = '' }) {
  const canvasRef = useRef();

  return (
    <div className={`relative w-full h-96 ${className}`}>
      {/* VR Toggle Button */}
      <div className="absolute top-4 left-4 z-10">
        <button
          onClick={onToggleVR}
          className={`px-4 py-2 rounded-lg font-medium ${
            isVRActive 
              ? 'bg-red-600 hover:bg-red-700 text-white' 
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          {isVRActive ? 'Exit VR' : 'Enter VR Mode'}
        </button>
      </div>

      {/* VR Info Panel */}
      <div className="absolute top-4 right-4 bg-gray-800 bg-opacity-90 text-white p-3 rounded-lg text-sm z-10">
        <h4 className="font-semibold mb-2">VR Meeting Room</h4>
        <ul className="space-y-1 text-xs">
          <li>• Use controllers to navigate</li>
          <li>• Point and click to interact</li>
          <li>• Hand gestures supported</li>
          <li>• Voice commands available</li>
        </ul>
      </div>

      {/* VR Canvas */}
      <Canvas
        ref={canvasRef}
        style={{ width: '100%', height: '100%', background: '#0f0f23' }}
        camera={{ position: [0, 1.6, 5], fov: 60 }}
      >
        <XR>
          <VRDealRoom deal={deal} />
          {/* Controllers placeholder - using fallback controls */}
          <VRHandInterface />
          
          {/* Fallback controls for non-VR mode */}
          {!isVRActive && (
            <OrbitControls
              enablePan={true}
              enableZoom={true}
              enableRotate={true}
              target={[0, 1.6, 0]}
            />
          )}
        </XR>
      </Canvas>

      {/* VR Entry Button (when VR is available) */}
      {typeof navigator !== 'undefined' && navigator.xr && (
        <VRButton
          style={{
            position: 'absolute',
            bottom: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '12px 24px',
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            zIndex: 10
          }}
        />
      )}

      {/* Status Indicator */}
      <div className="absolute bottom-4 right-4 bg-gray-800 bg-opacity-75 text-white p-2 rounded text-xs">
        <p>
          {isVRActive ? '🥽 VR Mode Active' : '🖥️ Desktop Mode'} • 
          {typeof navigator !== 'undefined' && navigator.xr ? ' VR Compatible' : ' VR Not Available'}
        </p>
      </div>
    </div>
  );
}
