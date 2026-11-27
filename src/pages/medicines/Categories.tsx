import { useEffect, useState } from "react";
import { getDatabase } from "../../services/database";

type Category = {
    id: number;
    name: string;
};

export default function Categories() {
    const [items, setItems] = useState<Category[]>([]);
    const [error, setError] = useState("");

    useEffect(() => {
        getDatabase()
            .select<Category[]>("SELECT id, name FROM categories ORDER BY name")
            .then(setItems)
            .catch((e) => setError(String(e)));
    }, []);

    return (
        <main style={{ padding: 28 }}>
            <h1>Medicine Categories</h1>
            <p>Categories stored in SQLite database</p>
            {error && <p style={{ color: "red" }}>{error}</p>}
            <h3>Total Categories: {items.length}</h3>
            <div style={{ background: "white", borderRadius: 10, padding: 20 }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                        <tr>
                            <th style={{ textAlign: "left", padding: 12 }}>ID</th>
                            <th style={{ textAlign: "left", padding: 12 }}>Category Name</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map(item => (
                            <tr key={item.id}>
                                <td style={{ padding: 12, borderTop: "1px solid #eee" }}>{item.id}</td>
                                <td style={{ padding: 12, borderTop: "1px solid #eee" }}>{item.name}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {items.length === 0 && <p>No categories found in database.</p>}
            </div>
        </main>
    );
}