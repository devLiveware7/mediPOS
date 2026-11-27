import { useEffect, useState } from "react";
import { getDatabase } from "../../services/database";

type Batch = {
    id: number;
    medicine_name: string;
    batch_number: string;
    expiry_date: string;
    purchase_price: number;
    sale_price: number;
    quantity: number;
    supplier_name: string | null;
};

export default function Inventory() {
    const [items, setItems] = useState<Batch[]>([]);
    const [error, setError] = useState("");

    useEffect(() => {
        getDatabase().select<Batch[]>(`
            SELECT b.id, m.name AS medicine_name, b.batch_number,
                   b.expiry_date, b.purchase_price, b.sale_price,
                   b.quantity, s.name AS supplier_name
            FROM batches b
            JOIN medicines m ON m.id = b.medicine_id
            LEFT JOIN suppliers s ON s.id = b.supplier_id
            ORDER BY b.expiry_date ASC
        `).then(setItems).catch(e => setError(String(e)));
    }, []);

    const totalStock = items.reduce((sum, item) => sum + item.quantity, 0);

    return (
        <main style={{padding:28}}>
            <h1>Inventory Management</h1>
            <p>Batch-wise medicine stock</p>
            {error && <p style={{color:"red"}}>{error}</p>}
            <h3>Total Batches: {items.length} | Total Units: {totalStock}</h3>
            <div style={{background:"white",padding:20,borderRadius:12,overflowX:"auto"}}>
                <table style={{width:"100%",borderCollapse:"collapse"}}>
                    <thead><tr>
                        {["Medicine","Batch","Supplier","Expiry","Purchase Price","Sale Price","Quantity"].map(x =>
                            <th key={x} style={{padding:12,textAlign:"left"}}>{x}</th>
                        )}
                    </tr></thead>
                    <tbody>
                        {items.map(item => <tr key={item.id}>
                            <td style={{padding:12,borderTop:"1px solid #eee"}}>{item.medicine_name}</td>
                            <td style={{padding:12,borderTop:"1px solid #eee"}}>{item.batch_number}</td>
                            <td style={{padding:12,borderTop:"1px solid #eee"}}>{item.supplier_name || "-"}</td>
                            <td style={{padding:12,borderTop:"1px solid #eee"}}>{item.expiry_date}</td>
                            <td style={{padding:12,borderTop:"1px solid #eee"}}>Rs. {item.purchase_price}</td>
                            <td style={{padding:12,borderTop:"1px solid #eee"}}>Rs. {item.sale_price}</td>
                            <td style={{padding:12,borderTop:"1px solid #eee"}}>{item.quantity}</td>
                        </tr>)}
                    </tbody>
                </table>
                {items.length === 0 && <p>No inventory records found.</p>}
            </div>
        </main>
    );
}