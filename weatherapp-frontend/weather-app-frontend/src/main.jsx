import { BrowserRouter as Router } from "react-router-dom";
import AppContextProvider from "./Context/applicationContext";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { CookiesProvider } from "react-cookie";
import { Toaster } from "react-hot-toast";

createRoot(document.getElementById("root")).render(
  <CookiesProvider>
    <AppContextProvider>
      <Router>
        <App />
      </Router>
      <Toaster
        toastOptions={{
          duration: 5000,
          style: {
            background: "#7e0bdb",
            color: "#fff",
          },
        }}
      />
    </AppContextProvider>
  </CookiesProvider>,
);
