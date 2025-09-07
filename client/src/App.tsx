import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import { Home } from './pages/Home'
import { Marketplace } from './pages/Marketplace'
import { CreateCourse } from './pages/CreateCourse'
import { Profile } from './pages/Profile'
import { TokenExchange } from './pages/TokenExchange'
import Toast from './components/Toast'
import GlobalLoading from './components/GlobalLoading'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/create-course" element={<CreateCourse />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/token-exchange" element={<TokenExchange />} />
        </Routes>
        
        {/* Global Components */}
        <Toast />
        <GlobalLoading />
      </div>
    </Router>
  )
}

export default App
