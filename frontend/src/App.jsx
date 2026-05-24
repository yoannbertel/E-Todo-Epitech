import AuthGuard from './components/LoginSignup/AuthGuard';
import Dashboard from './components/dashboard/Dashboard';
import LoginSignup from './components/LoginSignup/LoginSignup';
import { BrowserRouter, Routes , Route} from 'react-router-dom';

function App() {
  return(
    
  <BrowserRouter>
    <Routes>
      <Route path='/' element = {<LoginSignup/>}/>
      <Route path='/dashboard' element={
        <AuthGuard>
          <div className="container-dashboard">
          <Dashboard />
          </div>
        </AuthGuard>
        } />
    </Routes> 
  </BrowserRouter>
  )
}
export default App;