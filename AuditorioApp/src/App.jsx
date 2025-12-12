import { useState } from 'react'
import lightOn from './assets/lightOn.svg' 
import lightOff from './assets/lightOff.svg'  

import './App.css'

function App() {
  const [count, setCount] = useState(0)
  const [isLightOn, setIsLightOn] = useState(lightOn);
  
  return (
    <main>
      <div>
        <button className="logo" onClick={() => setIsLightOn(isLightOn === lightOn ? lightOff : lightOn)}>
          <img src={isLightOn} className="lightOn" alt="lightOn" />
        </button>
        
      </div>
      <div className="card">
        {isLightOn === lightOn &&(
          <>
            <button className="cssbuttons-io"><span>1</span></button>
            <button className="cssbuttons-io"><span>2</span></button>
            <button className="cssbuttons-io"><span>3</span></button>
          </>
        )}
      </div>
    </main>
  )
}

export default App
