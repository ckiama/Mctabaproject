import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import EffectPatterns from './components/EffectPatterns'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
    <EffectPatterns/>
    </>
  )
}

export default App
