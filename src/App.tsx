
import './App.css';
import { AppContent } from './components/AppContent/AppContent';
import { Text } from './components/Text/Text';

function App() {
  return (
    <div id='main_app_content'>
      <div id='name-icon'>
       <i
          className="bi bi-cloud-moon-fill"
          style={{ fontSize: "100px", paddingLeft: "10px" }}
        ></i>

      <Text variant="h1">Weather Live</Text>
      </div>
      <AppContent />
    </div>
  );
}

export default App;
