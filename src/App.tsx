import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import Home from "./pages/Home";
import Admin from "./pages/Admin";
import ApartmentDetails from "./pages/ApartmentDetails";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/admin"
          element={<Admin />}
        />

        <Route
          path="/apartment/:id"
          element={<ApartmentDetails />}
        />

      </Routes>
    </BrowserRouter>
  );
}