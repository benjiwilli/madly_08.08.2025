# Patch Instructions: Fix 3D Immersive Dashboard, Stabilize R3F Canvas, Throttle AI 401 Spam, and A11y Quick Wins

Owner: Implementation Agent
Scope: Surgical changes only. Do not introduce heavy deps.

Summary of issues

- R3F error: "Div is not part of the THREE namespace" — DOM nodes rendered inside <Canvas> tree.
- R3F init error: addEventListener on null — Canvas events connecting to a missing/unstable node due to remounts.
- WebGL context lost — cascade from repeated mount/unmount and errors above.
- AI 401 flood — excessive retries/logs causing noise and potential re-renders.
- Axe a11y violations — missing h1, unlabeled buttons/inputs, focus for scrollable areas.

Deliverables

1) Stable R3F Canvas with scene-only children, proper events.connect.
2) Keep 3D component mounted; avoid Suspense/ErrorBoundary that remounts Canvas.
3) Throttle OpenRouter 401 and short-circuit further AI calls.
4) Minimal a11y fixes to address logged violations.

Files to modify

1) src/components/immersive/ThreeDealPipeline.jsx
Goal: Scene isolation, proper event connection, remove DOM from Canvas children.

Replace the component body with the following structure. Keep your existing 3D objects, but ensure only THREE/R3F/drei elements are children of <Canvas>. Move any DOM to <Html> or sibling overlay.

```jsx
import React, { useRef } from 'react'
import { Canvas, extend } from '@react-three/fiber'
import { OrbitControls, Html } from '@react-three/drei'

// ...existing imports...
// If using 3rd-party postprocessing, register once at module scope
// import { EffectComposer, Bloom } from '@react-three/postprocessing'
// extend({ EffectComposer, Bloom })

function PipelineScene({ data }) {
  // Only THREE primitives, drei helpers, and <Html> for DOM overlays
  // ...existing code...
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 10, 5]} intensity={0.8} />

      {/* 3D content */}
      {/* ...existing 3D meshes/lines/instancing... */}

      {/* Example Html overlay if you previously had <div> in scene */}
      {/* <Html position={[0, 1.2, 0]} center><div className="label">Deal A</div></Html> */}

      <OrbitControls enableDamping dampingFactor={0.08} />
    </>
  )
}

export default function ThreeDealPipeline({ data, className }) {
  const containerRef = useRef(null)
  const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 2) : 1

  return (
    <div ref={containerRef} className={className} style={{ position: 'relative' }}>
      <Canvas
        dpr={dpr}
        gl={{ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false }}
        camera={{ position: [4, 3, 6], fov: 55 }}
        frameloop="demand"
        onCreated={({ gl, events }) => {
          const canvas = gl?.domElement
          const container = containerRef.current
          if (canvas && events && container) {
            events.connect(container)
          }
        }}
      >
        <PipelineScene data={data} />
      </Canvas>

      {/* Move any UI that was inside Canvas to an overlay sibling */}
      {/* <div className="overlay" style={{ position: 'absolute', top: 8, right: 8, zIndex: 1 }}>...UI...</div> */}
    </div>
  )
}
```

Notes:

- Remove any <div>/<span> that were direct children of Canvas. Use <Html> for in-scene DOM only.
- If using custom 3D elements, ensure they’re registered via extend, or render primitives only.

2) src/pages/dashboard/index.jsx
Goal: Ensure Canvas isn’t remounted by Suspense/ErrorBoundary or tab toggles; keep DOM out of Canvas tree.

Edit where `ThreeDealPipeline` is used:

```jsx
// ...existing imports...
import ThreeDealPipeline from '@/components/immersive/ThreeDealPipeline'
// ...existing code...

<Card>
  {/* ...existing header... */}
  <CardContent>
    {/* Keep 3D mounted; do not wrap this node in Suspense/ErrorBoundary that remounts on data refresh */}
    <ThreeDealPipeline data={pipelineData} className="h-[420px] w-full" />
  </CardContent>
</Card>
```

If tabs unmount this content, prefer CSS-based hiding over conditional rendering for this specific card.

3) src/services/openRouterService.js
Goal: Throttle 401 spam and disable further AI calls for this session.

Add a module-level guard and catch 401 to disable further calls. Do not spam console.

```js
// ...existing imports...
let AI_DISABLED_FOR_SESSION = false

export class OpenRouterService {
  // ...existing code...
  async chatCompletion(payload) {
    if (AI_DISABLED_FOR_SESSION) {
      throw new Error('AI disabled: unauthorized')
    }
    try {
      // ...existing HTTP call...
    } catch (err) {
      if (err && (err.status === 401 || /401/.test(String(err.message)))) {
        AI_DISABLED_FOR_SESSION = true
        if (typeof window !== 'undefined' && !window.__AI_401_NOTIFIED__) {
          window.__AI_401_NOTIFIED__ = true
          // Replace with your toast/notifications if available
          console.warn('OpenRouter unauthorized. Disabling AI features for this session.')
        }
      }
      throw err
    }
  }
}
```

4) src/ai/ai-ml.js (or wherever detectPatterns/generateRecommendations live)
Goal: Respect disabled flag and avoid log floods.

```js
export async function detectPatterns(input) {
  try {
    // ...existing call...
  } catch (err) {
    if (err && (/AI disabled: unauthorized/.test(String(err.message)) || err.status === 401)) {
      return { patterns: [], fallback: true, reason: 'unauthorized' }
    }
    return { patterns: [], fallback: true }
  }
}

export async function generateRecommendations(context) {
  try {
    // ...existing call...
  } catch (err) {
    if (err && (/AI disabled: unauthorized/.test(String(err.message)) || err.status === 401)) {
      return { recommendations: [], fallback: true, reason: 'unauthorized' }
    }
    return { recommendations: [], fallback: true }
  }
}
```

5) src/components/layout/PageScaffold.jsx
Goal: Provide single h1 landmark to satisfy axe rule.

```jsx
export default function PageScaffold({ title, children }) {
  return (
    <div role="main" className="page-scaffold">
      <h1 className="sr-only">{title || 'Dashboard'}</h1>
      {/* ...existing code... */}
      {children}
    </div>
  )
}
```

6) src/components/ui/IconButton.jsx (or equivalent)
Goal: Buttons have discernible text.

```jsx
export default function IconButton({ icon: Icon, label, ...props }) {
  const ariaLabel = props['aria-label'] || label
  return (
    <button type="button" aria-label={ariaLabel} title={ariaLabel} {...props}>
      <Icon aria-hidden="true" focusable="false" />
    </button>
  )
}
```

7) src/components/common/ScrollablePanel.jsx (or equivalent)
Goal: Scrollable regions are keyboard focusable.

```jsx
export default function ScrollablePanel({ children, ...props }) {
  return (
    <div className="overflow-auto" tabIndex={0} aria-label={props['aria-label'] || 'Scrollable content'}>
      {children}
    </div>
  )
}
```

8) src/components/forms/FormField.jsx (shared wrapper)
Goal: Inputs/selects have accessible labels.

```jsx
import React from 'react'

export function FormField({ id, label, children, required }) {
  const inputId = id || `field_${Math.random().toString(36).slice(2)}`
  return (
    <div className="form-field">
      <label htmlFor={inputId} className="form-label">
        {label}{required ? ' *' : ''}
      </label>
      {React.cloneElement(children, { id: inputId, 'aria-required': required || undefined })}
    </div>
  )
}
```

Testing checklist

- Load dashboard: No R3F errors (no "Div is not part of the THREE namespace"), no addEventListener null.
- Orbit controls respond; no WebGL context lost logs on navigation.
- AI 401 emits once; subsequent AI calls short-circuit.
- Axe: critical items fixed (button-name, label/select-name). h1 present. Scrollable regions focusable.

Notes

- Keep ThreeDealPipeline mounted if possible; prefer visibility toggles over conditional unmounts.
- If postprocessing is unstable, temporarily comment out until base scene is verified stable.
