import { useEffect, useState } from "react";
import { getDatabase } from "../../services/database";

type Medicine = {
    id: number;
    name: string;
    generic_name: string | null;
    barcode: string | null;
    category_name: string | null;
    unit: string;
    stock: number;
};

export default function Medicines() {
    const [items, setItems] = useState<Medicine[]>([]);
    const [error, setError] = useState("");

    useEffect(() => {
        getDatabase()
            .select<Medicine[]>(`
                SELECT
                    m.id,
                    m.name,
                    m.generic_name,
                    m.barcode,
                    m.unit,
                    c.name AS category_name,
                    COALESCE(SUM(b.quantity), 0) AS stock
                FROM medicines m
                LEFT JOIN categories c ON c.id = m.category_id
                LEFT JOIN batches b ON b.medicine_id = m.id
                GROUP BY m.id
                ORDER BY m.name
            `)
            .then(setItems)
            .catch((e) => setError(String(e)));
    }, []);

    return (
        <main style={{ padding: 28 }}>
            <h1>Medicines</h1>
            <p>Medicines loaded from SQLite database</p>
            {error && <p style={{ color: "red" }}>{error}</p>}
            <h3>Total Medicines: {items.length}</h3>
            <div style={{ background: "white", borderRadius: 10, padding: 20, overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                        <tr>
                            {["Medicine", "Generic Name", "Category", "Barcode", "Unit", "Stock"].map(x =>
                                <th key={x} style={{ textAlign: "left", padding: 12 }}>{x}</th>
                            )}
                        </tr>
                    </thead>
                    <tbody>
                        {items.map(item => (
                            <tr key={item.id}>
                                <td style={{ padding: 12, borderTop: "1px solid #eee" }}>{item.name}</td>
                                <td style={{ padding: 12, borderTop: "1px solid #eee" }}>{item.generic_name || "-"}</td>
                                <td style={{ padding: 12, borderTop: "1px solid #eee" }}>{item.category_name || "-"}</td>
                                <td style={{ padding: 12, borderTop: "1px solid #eee" }}>{item.barcode || "-"}</td>
                                <td style={{ padding: 12, borderTop: "1px solid #eee" }}>{item.unit}</td>
                                <td style={{ padding: 12, borderTop: "1px solid #eee" }}>{item.stock}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {items.length === 0 && <p>No medicines found in database.</p>}
            </div>
        </main>
    );
}