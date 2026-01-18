import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { FMPTestPage } from "@/pages/FMPTestPage";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<FMPTestPage />} />
      </Routes>
    </Router>
  );
}

export default App;
