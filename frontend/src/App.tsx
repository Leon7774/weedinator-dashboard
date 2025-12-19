import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import FieldDetails from "./pages/FieldDetails";

import Layout from "./components/Layout";
import { ThemeToggle } from "./components/ThemeToggle";

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Auth />} />
                <Route element={<Layout />}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/field-details" element={<FieldDetails />} />
                </Route>
            </Routes>
            <ThemeToggle />
        </Router>
    );
}

export default App;
