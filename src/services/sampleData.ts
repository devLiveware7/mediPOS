import { getDatabase } from "./database";

export async function seedSampleData() {
    const db = getDatabase();

    const categories = [
        "Antibiotics",
        "Pain Relief",
        "Vitamins",
        "Cold and Flu",
        "Diabetes Care",
        "Heart Care",
        "First Aid",
        "Medical Supplies"
    ];

    for (const name of categories) {
        await db.execute(
            "INSERT OR IGNORE INTO categories (name) VALUES ($1)",
            [name]
        );
    }

    const suppliers = [
        ["Medicare Distributors", "03001112222", "Peshawar"],
        ["Pakistan Pharma", "03002223333", "Islamabad"],
        ["Health Plus Traders", "03003334444", "Lahore"],
        ["National Medical Store", "03004445555", "Karachi"]
    ];

    for (const [name, phone, address] of suppliers) {
        await db.execute(
            `INSERT INTO suppliers (name, phone, address)
             SELECT $1, $2, $3
             WHERE NOT EXISTS (
                 SELECT 1 FROM suppliers WHERE name = $1
             )`,
            [name, phone, address]
        );
    }

    const medicines = [
        ["Amoxicillin 500mg", "Amoxicillin", "20000001", "Antibiotics"],
        ["Azithromycin 500mg", "Azithromycin", "20000002", "Antibiotics"],
        ["Cefixime 400mg", "Cefixime", "20000003", "Antibiotics"],
        ["Paracetamol 500mg", "Paracetamol", "20000004", "Pain Relief"],
        ["Ibuprofen 400mg", "Ibuprofen", "20000005", "Pain Relief"],
        ["Diclofenac 50mg", "Diclofenac", "20000006", "Pain Relief"],
        ["Vitamin C 500mg", "Ascorbic Acid", "20000007", "Vitamins"],
        ["Vitamin D3", "Cholecalciferol", "20000008", "Vitamins"],
        ["Multivitamin Tablets", "Multivitamins", "20000009", "Vitamins"],
        ["Cetirizine 10mg", "Cetirizine", "20000010", "Cold and Flu"],
        ["Loratadine 10mg", "Loratadine", "20000011", "Cold and Flu"],
        ["ORS Sachet", "Oral Rehydration Salts", "20000012", "First Aid"],
        ["Omeprazole 20mg", "Omeprazole", "20000013", "Heart Care"],
        ["Metformin 500mg", "Metformin", "20000014", "Diabetes Care"],
        ["Blood Glucose Strips", "Glucose Test Strips", "20000015", "Medical Supplies"],
        ["Antiseptic Solution", "Chlorhexidine", "20000016", "First Aid"],
        ["Medical Bandage", "Cotton Bandage", "20000017", "Medical Supplies"],
        ["Calcium Tablets", "Calcium Carbonate", "20000018", "Vitamins"],
        ["Cough Syrup", "Cough Preparation", "20000019", "Cold and Flu"],
        ["Saline Nasal Spray", "Sodium Chloride", "20000020", "Cold and Flu"]
    ];

    for (const [name, generic, barcode, category] of medicines) {
        await db.execute(
            `INSERT OR IGNORE INTO medicines
             (name, generic_name, barcode, category_id)
             VALUES (
                 $1, $2, $3,
                 (SELECT id FROM categories WHERE name = $4)
             )`,
            [name, generic, barcode, category]
        );
    }

    const batchData = [
        ["Amoxicillin 500mg", "Medicare Distributors", "AMX-001", "2027-12-31", 180, 240, 100],
        ["Azithromycin 500mg", "Pakistan Pharma", "AZI-001", "2028-03-31", 250, 320, 80],
        ["Cefixime 400mg", "Health Plus Traders", "CEF-001", "2027-11-30", 300, 380, 60],
        ["Paracetamol 500mg", "Medicare Distributors", "PAR-001", "2028-06-30", 80, 120, 200],
        ["Ibuprofen 400mg", "Pakistan Pharma", "IBU-001", "2028-02-28", 100, 150, 120],
        ["Diclofenac 50mg", "National Medical Store", "DIC-001", "2027-10-31", 90, 140, 90],
        ["Vitamin C 500mg", "Health Plus Traders", "VTC-001", "2028-08-31", 120, 180, 150],
        ["Vitamin D3", "Medicare Distributors", "VTD-001", "2028-09-30", 200, 280, 70],
        ["Multivitamin Tablets", "Pakistan Pharma", "MVT-001", "2028-04-30", 250, 350, 85],
        ["Cetirizine 10mg", "National Medical Store", "CET-001", "2028-01-31", 70, 110, 130],
        ["Loratadine 10mg", "Health Plus Traders", "LOR-001", "2028-05-31", 100, 150, 90],
        ["ORS Sachet", "Medicare Distributors", "ORS-001", "2027-12-31", 25, 40, 250],
        ["Omeprazole 20mg", "Pakistan Pharma", "OME-001", "2028-07-31", 130, 190, 100],
        ["Metformin 500mg", "National Medical Store", "MET-001", "2028-06-30", 90, 140, 110],
        ["Blood Glucose Strips", "Health Plus Traders", "BGS-001", "2028-03-31", 400, 550, 35],
        ["Antiseptic Solution", "Medicare Distributors", "ANT-001", "2028-05-31", 150, 220, 45],
        ["Medical Bandage", "Pakistan Pharma", "BAN-001", "2029-01-31", 40, 70, 75],
        ["Calcium Tablets", "National Medical Store", "CAL-001", "2028-10-31", 110, 170, 90],
        ["Cough Syrup", "Health Plus Traders", "COU-001", "2027-11-30", 100, 160, 65],
        ["Saline Nasal Spray", "Medicare Distributors", "SAL-001", "2028-02-29", 130, 190, 55]
    ];

    for (const batch of batchData) {
        await db.execute(
            `INSERT INTO batches
             (medicine_id, supplier_id, batch_number, expiry_date,
              purchase_price, sale_price, quantity)
             SELECT
                 (SELECT id FROM medicines WHERE name = $1),
                 (SELECT id FROM suppliers WHERE name = $2),
                 $3, $4, $5, $6, $7
             WHERE NOT EXISTS (
                 SELECT 1 FROM batches WHERE batch_number = $3
             )`,
            batch
        );
    }

    // Dynamic roles and permissions
    const roles = ["Admin", "Pharmacist", "Cashier", "Inventory Manager"];

    for (const name of roles) {
        await db.execute(
            "INSERT OR IGNORE INTO roles (name) VALUES ($1)",
            [name]
        );
    }

    const permissions = [
        "dashboard.view",
        "medicines.view",
        "medicines.create",
        "medicines.edit",
        "inventory.view",
        "inventory.manage",
        "sales.view",
        "sales.create",
        "sales.return",
        "purchases.manage",
        "suppliers.manage",
        "reports.view",
        "users.manage",
        "settings.manage"
    ];

    for (const name of permissions) {
        await db.execute(
            "INSERT OR IGNORE INTO permissions (name) VALUES ($1)",
            [name]
        );
    }

    // Give Admin all permissions
    await db.execute(
        `INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
         SELECT r.id, p.id
         FROM roles r CROSS JOIN permissions p
         WHERE r.name = 'Admin'`
    );

    // Sample expenses
    const expenses = [
        ["Shop Rent", 25000],
        ["Electricity Bill", 6500],
        ["Staff Salary", 30000],
        ["Internet Bill", 2500],
        ["Cleaning Supplies", 1200]
    ];

    for (const [title, amount] of expenses) {
        await db.execute(
            `INSERT INTO expenses (title, amount, expense_date)
             SELECT $1, $2, date('now')
             WHERE NOT EXISTS (
                 SELECT 1 FROM expenses
                 WHERE title = $1 AND expense_date = date('now')
             )`,
            [title, amount]
        );
    }

    // Sample sales
    const demoSales = [
        {
            invoice: "DEMO-INV-001",
            batch: "PAR-001",
            quantity: 2,
            price: 120
        },
        {
            invoice: "DEMO-INV-002",
            batch: "ORS-001",
            quantity: 3,
            price: 40
        },
        {
            invoice: "DEMO-INV-003",
            batch: "VTC-001",
            quantity: 1,
            price: 180
        }
    ];

    for (const sale of demoSales) {
        await db.execute(
            `INSERT OR IGNORE INTO sales
             (invoice_number, subtotal, discount, total, payment_method)
             VALUES ($1, $2, 0, $2, 'Cash')`,
            [sale.invoice, sale.quantity * sale.price]
        );

        const saleRows = await db.select(
            "SELECT id FROM sales WHERE invoice_number = $1",
            [sale.invoice]
        ) as { id: number }[];

        const batchRows = await db.select(
            "SELECT id FROM batches WHERE batch_number = $1",
            [sale.batch]
        ) as { id: number }[];

        if (saleRows.length && batchRows.length) {
            const existingItems = await db.select(
                "SELECT id FROM sale_items WHERE sale_id = $1 AND batch_id = $2",
                [saleRows[0].id, batchRows[0].id]
            ) as { id: number }[];

            if (!existingItems.length) {
                await db.execute(
                    `INSERT INTO sale_items
                     (sale_id, batch_id, quantity, unit_price)
                     VALUES ($1, $2, $3, $4)`,
                    [saleRows[0].id, batchRows[0].id, sale.quantity, sale.price]
                );

                await db.execute(
                    "UPDATE batches SET quantity = MAX(0, quantity - $1) WHERE id = $2",
                    [sale.quantity, batchRows[0].id]
                );
            }
        }
    }

    const medicineCount = await db.select(
        "SELECT COUNT(*) as total FROM medicines"
    ) as { total: number }[];

    const batchCount = await db.select(
        "SELECT COUNT(*) as total FROM batches"
    ) as { total: number }[];

    console.log("MediPOS sample data ready.");
    console.log("Medicines:", medicineCount[0]?.total);
    console.log("Inventory batches:", batchCount[0]?.total);
}
