import { getDatabase } from "./database";

export async function seedBusinessData() {
    const db = getDatabase();

    const tables = [
        `CREATE TABLE IF NOT EXISTS customers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            phone TEXT,
            email TEXT,
            address TEXT
        )`,
        `CREATE TABLE IF NOT EXISTS purchases (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            supplier_id INTEGER NOT NULL,
            invoice_number TEXT NOT NULL UNIQUE,
            purchase_date TEXT NOT NULL,
            subtotal REAL NOT NULL DEFAULT 0,
            discount REAL NOT NULL DEFAULT 0,
            total REAL NOT NULL DEFAULT 0,
            payment_status TEXT NOT NULL DEFAULT 'Paid',
            FOREIGN KEY(supplier_id) REFERENCES suppliers(id)
        )`,
        `CREATE TABLE IF NOT EXISTS purchase_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            purchase_id INTEGER NOT NULL,
            medicine_id INTEGER NOT NULL,
            batch_id INTEGER NOT NULL,
            quantity INTEGER NOT NULL,
            purchase_price REAL NOT NULL,
            sale_price REAL NOT NULL,
            FOREIGN KEY(purchase_id) REFERENCES purchases(id),
            FOREIGN KEY(medicine_id) REFERENCES medicines(id),
            FOREIGN KEY(batch_id) REFERENCES batches(id)
        )`,
        `CREATE TABLE IF NOT EXISTS sale_returns (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            sale_id INTEGER NOT NULL,
            return_number TEXT NOT NULL UNIQUE,
            return_date TEXT NOT NULL,
            amount REAL NOT NULL DEFAULT 0,
            reason TEXT,
            FOREIGN KEY(sale_id) REFERENCES sales(id)
        )`,
        `CREATE TABLE IF NOT EXISTS sale_return_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            return_id INTEGER NOT NULL,
            sale_item_id INTEGER,
            batch_id INTEGER NOT NULL,
            quantity INTEGER NOT NULL,
            refund_amount REAL NOT NULL,
            FOREIGN KEY(return_id) REFERENCES sale_returns(id),
            FOREIGN KEY(batch_id) REFERENCES batches(id)
        )`,
        `CREATE TABLE IF NOT EXISTS stock_adjustments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            batch_id INTEGER NOT NULL,
            adjustment_type TEXT NOT NULL,
            quantity INTEGER NOT NULL,
            reason TEXT,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(batch_id) REFERENCES batches(id)
        )`
    ];

    for (const sql of tables) await db.execute(sql);

    const suppliers = [
        ["Medicare Distributors", "03001234567", "Peshawar"],
        ["Pakistan Pharma", "03011234567", "Islamabad"],
        ["Health Plus Traders", "03021234567", "Lahore"],
        ["National Medical Store", "03031234567", "Karachi"],
        ["Al-Shifa Pharmaceuticals", "03041234567", "Peshawar"]
    ];

    for (const [name, phone, address] of suppliers) {
        const found = await db.select<any[]>(
            "SELECT id FROM suppliers WHERE name = ? LIMIT 1", [name]
        );
        if (!found.length) {
            await db.execute(
                "INSERT INTO suppliers (name, phone, address) VALUES (?, ?, ?)",
                [name, phone, address]
            );
        }
    }

    const customers = [
        ["Walk-in Customer", "03000000001", "walkin@medipos.local", "Peshawar"],
        ["Ahmed Khan", "03001234501", "ahmed@example.com", "Peshawar"],
        ["Ali Medical", "03001234502", "ali@example.com", "Peshawar"],
        ["Usman Pharmacy", "03001234503", "usman@example.com", "Islamabad"],
        ["Sara Ahmed", "03001234504", "sara@example.com", "Peshawar"],
        ["Hassan Medical Store", "03001234505", "hassan@example.com", "Mardan"],
        ["Fatima Clinic", "03001234506", "fatima@example.com", "Peshawar"],
        ["Bilal Khan", "03001234507", "bilal@example.com", "Nowshera"]
    ];

    for (const [name, phone, email, address] of customers) {
        const found = await db.select<any[]>(
            "SELECT id FROM customers WHERE phone = ? LIMIT 1", [phone]
        );
        if (!found.length) {
            await db.execute(
                "INSERT INTO customers (name, phone, email, address) VALUES (?, ?, ?, ?)",
                [name, phone, email, address]
            );
        }
    }

    const supplierRows = await db.select<any[]>(
        "SELECT id, name FROM suppliers ORDER BY id"
    );

    const batches = await db.select<any[]>(`
        SELECT b.id AS batch_id, b.medicine_id, b.batch_number,
               b.purchase_price, b.sale_price, b.quantity
        FROM batches b
        ORDER BY b.id
        LIMIT 20
    `);

    if (!supplierRows.length || !batches.length) {
        throw new Error("Suppliers or medicine batches missing. Seed medicines first.");
    }

    // Historical demo purchases. These do not change existing stock.
    for (let i = 0; i < 6; i++) {
        const invoice = `DEMO-PUR-${String(i + 1).padStart(3, "0")}`;

        const existing = await db.select<any[]>(
            "SELECT id FROM purchases WHERE invoice_number = ?", [invoice]
        );

        if (existing.length) continue;

        const supplier = supplierRows[i % supplierRows.length];
        const batch = batches[i % batches.length];
        const quantity = 50 + (i * 10);
        const price = Number(batch.purchase_price);
        const total = quantity * price;

        const result = await db.execute(`
            INSERT INTO purchases
            (supplier_id, invoice_number, purchase_date, subtotal, discount, total, payment_status)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [
            supplier.id,
            invoice,
            `2026-11-${String(10 + i).padStart(2, "0")}`,
            total,
            0,
            total,
            i % 3 === 0 ? "Partial" : "Paid"
        ]);

        await db.execute(`
            INSERT INTO purchase_items
            (purchase_id, medicine_id, batch_id, quantity, purchase_price, sale_price)
            VALUES (?, ?, ?, ?, ?, ?)
        `, [
            result.lastInsertId,
            batch.medicine_id,
            batch.batch_id,
            quantity,
            price,
            Number(batch.sale_price)
        ]);
    }

    // Demo return history linked to an existing sale.
    const sales = await db.select<any[]>(
        "SELECT id FROM sales ORDER BY id LIMIT 1"
    );

    if (sales.length) {
        const returnExists = await db.select<any[]>(
            "SELECT id FROM sale_returns WHERE return_number = 'DEMO-RET-001'"
        );

        if (!returnExists.length) {
            const saleItems = await db.select<any[]>(`
                SELECT id, batch_id, quantity, unit_price
                FROM sale_items
                WHERE sale_id = ?
                LIMIT 1
            `, [sales[0].id]);

            if (saleItems.length) {
                const item = saleItems[0];
                const result = await db.execute(`
                    INSERT INTO sale_returns
                    (sale_id, return_number, return_date, amount, reason)
                    VALUES (?, ?, ?, ?, ?)
                `, [
                    sales[0].id,
                    "DEMO-RET-001",
                    "2026-11-25",
                    Number(item.unit_price),
                    "Demo customer return"
                ]);

                await db.execute(`
                    INSERT INTO sale_return_items
                    (return_id, sale_item_id, batch_id, quantity, refund_amount)
                    VALUES (?, ?, ?, ?, ?)
                `, [
                    result.lastInsertId,
                    item.id,
                    item.batch_id,
                    1,
                    Number(item.unit_price)
                ]);
            }
        }
    }

    console.log("MediPOS business sample data created successfully.");
}