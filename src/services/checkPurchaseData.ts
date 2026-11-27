import { getDatabase } from "./database";

export async function checkPurchaseData() {
    const db = getDatabase();

    const purchases = await db.select<any[]>(
        "SELECT * FROM purchases ORDER BY id DESC"
    );

    const items = await db.select<any[]>(
        "SELECT * FROM purchase_items ORDER BY id DESC"
    );

    console.log("Purchase invoices:", purchases.length, purchases);
    console.log("Purchase items:", items.length, items);
}
