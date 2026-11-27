import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { checkPurchaseData } from "./services/checkPurchaseData";
import "./styles.css";
import { initializeDatabase } from "./services/database";
import { seedSampleData } from "./services/sampleData";
import { seedBusinessData } from "./services/businessSampleData";

async function startApp() {
    try {
        await initializeDatabase();
        await seedSampleData();
        await seedBusinessData();
        await checkPurchaseData();

        ReactDOM.createRoot(document.getElementById("root")!).render(
            <React.StrictMode>
                <App />
            </React.StrictMode>
        );

        console.log("MediPOS database and sample data ready.");
    } catch (error) {
        console.error("MediPOS database initialization failed:", error);
        document.getElementById("root")!.innerText = String(error);
    }
}

startApp();