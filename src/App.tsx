import { useApp } from './context/AppContext';
import { Login } from './components/Login';
import { Signup } from './components/Signup';
import { Dashboard } from './components/Dashboard';
import { Canvas } from './components/Canvas';

function App() {
  const { currentPage } = useApp();

  return (
    <>
      {currentPage === 'login' && <Login />}
      {currentPage === 'signup' && <Signup />}
      {currentPage === 'dashboard' && <Dashboard />}
      {currentPage === 'canvas' && <Canvas />}
    </>
  );
}

export default App;
