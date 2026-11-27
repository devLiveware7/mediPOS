import { useEffect, useState } from "react";
import { getDatabase } from "../../services/database";

type ExpiryItem = {
    id: number;
    medicine_name: string;
    batch_number: string;
    expiry_date: string;
    quantity: number;
    status: string;
};

export default function Expiry() {
    const [items, setItems] = useState<ExpiryItem[]>([]);
    const [error, setError] = useState("");

    useEffect(() => {
        getDatabase().select<ExpiryItem[]>(`
            SELECT b.id, m.name AS medicine_name, b.batch_number,
                   b.expiry_date, b.quantity,
                   CASE
                     WHEN date(b.expiry_date) < date('now') THEN 'Expired'
                     WHEN date(b.expiry_date) <= date('now', '+30 days') THEN 'Expiring Soon'
                     ELSE 'Upcoming'
                   END AS status
            FROM batches b
            JOIN medicines m ON m.id = b.medicine_id
            WHERE b.quantity > 0
              AND date(b.expiry_date) <= date('now', '+90 days')
            ORDER BY b.expiry_date ASC
        `).then(setItems).catch(e => setError(String(e)));
    }, []);

    const expired = items.filter(x => x.status === "Expired").length;
    const soon = items.filter(x => x.status === "Expiring Soon").length;

    return (
        <main style={{padding:28}}>
            <h1>Expiry Management</h1>
            <p>Monitor expired and upcoming medicine batches</p>
            {error && <p style={{color:"red"}}>{error}</p>}
            <div style={{display:"flex",gap:20,flexWrap:"wrap",margin:"20px 0"}}>
                <div style={{background:"white",padding:20,borderRadius:10}}>Expired: <strong>{expired}</strong></div>
                <div style={{background:"white",padding:20,borderRadius:10}}>Expiring within 30 days: <strong>{soon}</strong></div>
                <div style={{background:"white",padding:20,borderRadius:10}}>Total alerts: <strong>{items.length}</strong></div>
            </div>
            <div style={{background:"white",padding:20,borderRadius:12,overflowX:"auto"}}>
                <table style={{width:"100%",borderCollapse:"collapse"}}>
                    <thead><tr>
                        {["Medicine","Batch","Expiry Date","Quantity","Status"].map(x =>
                            <th key={x} style={{padding:12,textAlign:"left"}}>{x}</th>
                        )}
                    </tr></thead>
                    <tbody>
                        {items.map(item => <tr key={item.id}>
                            <td style={{padding:12,borderTop:"1px solid #eee"}}>{item.medicine_name}</td>
                            <td style={{padding:12,borderTop:"1px solid #eee"}}>{item.batch_number}</td>
                            <td style={{padding:12,borderTop:"1px solid #eee"}}>{item.expiry_date}</td>
                            <td style={{padding:12,borderTop:"1px solid #eee"}}>{item.quantity}</td>
                            <td style={{padding:12,borderTop:"1px solid #eee",fontWeight:600,color:item.status === "Expired" ? "#dc2626" : item.status === "Expiring Soon" ? "#d97706" : "#2563eb"}}>{item.status}</td>
                        </tr>)}
                    </tbody>
                </table>
                {items.length === 0 && <p>No expiry alerts found within 90 days.</p>}
            </div>
        </main>
    );
}