import Database from "@tauri-apps/plugin-sql";

let database: Database | null = null;

export async function initializeDatabase() {
    if (database) return database;

    database = await Database.load("sqlite:medipos.db");

    const tables = [
        `CREATE TABLE IF NOT EXISTS categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE
        )`,
        `CREATE TABLE IF NOT EXISTS suppliers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            phone TEXT,
            address TEXT
        )`,
        `CREATE TABLE IF NOT EXISTS medicines (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            generic_name TEXT,
            barcode TEXT UNIQUE,
            category_id INTEGER,
            unit TEXT NOT NULL DEFAULT 'Pack',
            minimum_stock INTEGER NOT NULL DEFAULT 10,
            FOREIGN KEY(category_id) REFERENCES categories(id)
        )`,
        `CREATE TABLE IF NOT EXISTS batches (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            medicine_id INTEGER NOT NULL,
            supplier_id INTEGER,
            batch_number TEXT NOT NULL,
            expiry_date TEXT NOT NULL,
            purchase_price REAL NOT NULL,
            sale_price REAL NOT NULL,
            quantity INTEGER NOT NULL DEFAULT 0,
            FOREIGN KEY(medicine_id) REFERENCES medicines(id),
            FOREIGN KEY(supplier_id) REFERENCES suppliers(id)
        )`,
        `CREATE TABLE IF NOT EXISTS roles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE
        )`,
        `CREATE TABLE IF NOT EXISTS permissions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE
        )`,
        `CREATE TABLE IF NOT EXISTS role_permissions (
            role_id INTEGER NOT NULL,
            permission_id INTEGER NOT NULL,
            PRIMARY KEY(role_id, permission_id)
        )`,
        `CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            username TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            role_id INTEGER,
            FOREIGN KEY(role_id) REFERENCES roles(id)
        )`,
        `CREATE TABLE IF NOT EXISTS sales (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            invoice_number TEXT NOT NULL UNIQUE,
            subtotal REAL NOT NULL DEFAULT 0,
            discount REAL NOT NULL DEFAULT 0,
            total REAL NOT NULL DEFAULT 0,
            payment_method TEXT NOT NULL DEFAULT 'Cash',
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        )`,
        `CREATE TABLE IF NOT EXISTS sale_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            sale_id INTEGER NOT NULL,
            batch_id INTEGER NOT NULL,
            quantity INTEGER NOT NULL,
            unit_price REAL NOT NULL,
            FOREIGN KEY(sale_id) REFERENCES sales(id),
            FOREIGN KEY(batch_id) REFERENCES batches(id)
        )`,
        `CREATE TABLE IF NOT EXISTS expenses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            amount REAL NOT NULL,
            expense_date TEXT NOT NULL
        )`
    ];

    for (const table of tables) {
        await database.execute(table);
    }

    // Sample categories
    for (const name of ["Tablets", "Syrups", "Injections", "Medical Supplies"]) {
        await database.execute(
            "INSERT OR IGNORE INTO categories (name) VALUES ($1)",
            [name]
        );
    }

    // Sample suppliers
    const suppliers = [
        ["ABC Pharma", "03001234567", "Peshawar"],
        ["Health Distributors", "03111234567", "Peshawar"],
        ["National Medicines", "03211234567", "Islamabad"]
    ];

    for (const supplier of suppliers) {
        await database.execute(
            "INSERT INTO suppliers (name, phone, address) SELECT $1, $2, $3 WHERE NOT EXISTS (SELECT 1 FROM suppliers WHERE name = $1)",
            supplier
        );
    }

    // Sample medicines
    const medicines = [
        ["Panadol 500mg", "Paracetamol", "10000001", "Tablets"],
        ["Augmentin 625mg", "Amoxicillin + Clavulanic Acid", "10000002", "Tablets"],
        ["Brufen 400mg", "Ibuprofen", "10000003", "Tablets"],
        ["Syrup Calpol", "Paracetamol", "10000004", "Syrups"],
        ["Vitamin C", "Ascorbic Acid", "10000005", "Tablets"]
    ];

    for (const medicine of medicines) {
        await database.execute(
            `INSERT OR IGNORE INTO medicines
            (name, generic_name, barcode, category_id)
            VALUES (
                $1, $2, $3,
                (SELECT id FROM categories WHERE name = $4)
            )`,
            medicine
        );
    }

    // Sample inventory batches
    const batches = [
        ["Panadol 500mg", "ABC Pharma", "PAN-2026-01", "2027-12-31", 100, 130, 150],
        ["Augmentin 625mg", "Health Distributors", "AUG-2026-01", "2027-08-31", 450, 520, 80],
        ["Brufen 400mg", "National Medicines", "BRU-2026-01", "2027-10-31", 80, 110, 120],
        ["Syrup Calpol", "ABC Pharma", "CAL-2026-01", "2027-06-30", 120, 160, 60],
        ["Vitamin C", "Health Distributors", "VIT-2026-01", "2028-01-31", 150, 200, 90]
    ];

    for (const batch of batches) {
        await database.execute(
            `INSERT INTO batches
            (medicine_id, supplier_id, batch_number, expiry_date, purchase_price, sale_price, quantity)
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

    console.log("MediPOS database initialized with sample data.");
    return database;
}

export function getDatabase() {
    if (!database) {
        throw new Error("Database is not initialized.");
    }
    return database;
}
