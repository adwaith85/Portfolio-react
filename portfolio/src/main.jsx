import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./theme/theme.js";
import "./styles/global.css";
import App from "./App.jsx";

Promise.race([
  Promise.all([
    document.fonts.load('1em "Notche"'),
  ]),
  new Promise((resolve) => setTimeout(resolve, 2500)),
])
  .catch(() => {})
  .then(() => {
    createRoot(document.getElementById("root")).render(
      <StrictMode>
        <App />
      </StrictMode>
    );
  });