import ReactDOM from "react-dom/client";
import "./i18n";
import { BrowserRouter } from "react-router";
import App from "./App";
import { AuthProvider } from "./features/auth/AuthContext";
import "./index.css";

ReactDOM.createRoot(
    document.getElementById("root")!
).render(
    <BrowserRouter>
        <AuthProvider>
            <App />
        </AuthProvider>
    </BrowserRouter>
);