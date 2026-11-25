
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Home from './pages/public/Home'
import Bikes from './pages/public/Bikes'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/bikes" element={<Bikes />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
