import { useEffect, useState } from "react";
import { getDatabase } from "../../services/database";
import { Search, ShoppingCart, Plus, Minus, Trash2 } from "lucide-react";

type Product = {
    id: number;
    name: string;
    generic_name: string;
    barcode: string;
    sale_price: number;
    stock: number;
};

type CartItem = Product & {
    quantity: number;
};

export default function POS() {
    const [products, setProducts] = useState<Product[]>([]);
    const [search, setSearch] = useState("");
    const [cart, setCart] = useState<CartItem[]>([]);

    async function loadProducts() {
        const db = getDatabase();

        const result = await db.select(
            `SELECT
                m.id,
                m.name,
                m.generic_name,
                m.barcode,
                COALESCE(MIN(b.sale_price), 0) AS sale_price,
                COALESCE(SUM(b.quantity), 0) AS stock
             FROM medicines m
             LEFT JOIN batches b ON b.medicine_id = m.id
             GROUP BY m.id
             ORDER BY m.name`
        );

        setProducts(result as Product[]);
    }

    useEffect(() => {
        loadProducts();
    }, []);

    const filtered = products.filter((product) =>
        `${product.name} ${product.generic_name} ${product.barcode}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    function addToCart(product: Product) {
        if (product.stock <= 0) return;

        setCart((current) => {
            const existing = current.find((item) => item.id === product.id);

            if (existing) {
                if (existing.quantity >= product.stock) return current;

                return current.map((item) =>
                    item.id === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }

            return [...current, { ...product, quantity: 1 }];
        });
    }

    function updateQuantity(id: number, amount: number) {
        setCart((current) =>
            current
                .map((item) => {
                    if (item.id !== id) return item;

                    return {
                        ...item,
                        quantity: Math.min(item.stock, item.quantity + amount)
                    };
                })
                .filter((item) => item.quantity > 0)
        );
    }

    const total = cart.reduce(
        (sum, item) => sum + item.sale_price * item.quantity,
        0
    );

    function formatPrice(price: number) {
        return `Rs. ${price.toLocaleString("en-PK")}`;
    }

    return (
        <div style={{ padding: 24, color: "var(--text-primary)" }}>
            <div style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: 26, fontWeight: 700 }}>Point of Sale</h1>
                <p style={{ color: "var(--text-secondary)" }}>
                    Search medicines and create customer orders.
                </p>
            </div>

            <div style={{
                display: "grid",
                gridTemplateColumns: "minmax(0, 1fr) 360px",
                gap: 20
            }}>
                <section>
                    <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        padding: 12,
                        border: "1px solid var(--border)",
                        borderRadius: 10,
                        marginBottom: 18
                    }}>
                        <Search size={20} />
                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search medicine name or scan barcode..."
                            style={{
                                border: 0,
                                outline: 0,
                                background: "transparent",
                                color: "inherit",
                                width: "100%",
                                fontSize: 15
                            }}
                        />
                    </div>

                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))",
                        gap: 14
                    }}>
                        {filtered.map((product) => (
                            <div key={product.id} style={{
                                border: "1px solid var(--border)",
                                borderRadius: 12,
                                padding: 16,
                                background: "var(--surface)"
                            }}>
                                <h3 style={{ fontWeight: 600, marginBottom: 5 }}>
                                    {product.name}
                                </h3>

                                <p style={{
                                    fontSize: 12,
                                    color: "var(--text-secondary)"
                                }}>
                                    {product.generic_name}
                                </p>

                                <p style={{
                                    fontSize: 12,
                                    color: "var(--text-secondary)",
                                    marginTop: 8
                                }}>
                                    Barcode: {product.barcode}
                                </p>

                                <p style={{ fontWeight: 700, marginTop: 12 }}>
                                    {formatPrice(product.sale_price)}
                                </p>

                                <p style={{
                                    fontSize: 12,
                                    color: product.stock > 0 ? "green" : "red",
                                    margin: "5px 0 12px"
                                }}>
                                    Stock: {product.stock}
                                </p>

                                <button
                                    disabled={product.stock <= 0}
                                    onClick={() => addToCart(product)}
                                    style={{
                                        width: "100%",
                                        padding: 10,
                                        borderRadius: 8,
                                        border: 0,
                                        background: product.stock > 0
                                            ? "#2563eb"
                                            : "#999",
                                        color: "white",
                                        cursor: product.stock > 0 ? "pointer" : "not-allowed"
                                    }}
                                >
                                    <Plus size={15} style={{
                                        display: "inline",
                                        verticalAlign: "middle"
                                    }} /> Add to Cart
                                </button>
                            </div>
                        ))}
                    </div>

                    {filtered.length === 0 && (
                        <p style={{ padding: 25, color: "var(--text-secondary)" }}>
                            No medicines found.
                        </p>
                    )}
                </section>

                <aside style={{
                    border: "1px solid var(--border)",
                    borderRadius: 12,
                    padding: 18,
                    background: "var(--surface)",
                    height: "fit-content"
                }}>
                    <h2 style={{
                        fontSize: 19,
                        fontWeight: 700,
                        display: "flex",
                        gap: 10,
                        alignItems: "center"
                    }}>
                        <ShoppingCart size={21} /> Current Cart ({cart.length})
                    </h2>

                    <div style={{ marginTop: 20 }}>
                        {cart.map((item) => (
                            <div key={item.id} style={{
                                padding: "14px 0",
                                borderBottom: "1px solid var(--border)"
                            }}>
                                <div style={{ fontWeight: 600 }}>{item.name}</div>

                                <div style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    marginTop: 10
                                }}>
                                    <span>{formatPrice(item.sale_price * item.quantity)}</span>

                                    <div style={{
                                        display: "flex",
                                        gap: 10,
                                        alignItems: "center"
                                    }}>
                                        <button onClick={() => updateQuantity(item.id, -1)}>
                                            <Minus size={15} />
                                        </button>

                                        {item.quantity}

                                        <button onClick={() => updateQuantity(item.id, 1)}>
                                            <Plus size={15} />
                                        </button>

                                        <button onClick={() =>
                                            setCart((current) =>
                                                current.filter((x) => x.id !== item.id)
                                            )
                                        }>
                                            <Trash2 size={15} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {cart.length === 0 && (
                            <p style={{
                                padding: 20,
                                textAlign: "center",
                                color: "var(--text-secondary)"
                            }}>
                                Cart is empty. Add medicines to continue.
                            </p>
                        )}
                    </div>

                    <div style={{
                        borderTop: "1px solid var(--border)",
                        marginTop: 18,
                        paddingTop: 18
                    }}>
                        <div style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontSize: 19,
                            fontWeight: 700
                        }}>
                            <span>Total</span>
                            <span>{formatPrice(total)}</span>
                        </div>

                        <button
                            disabled={cart.length === 0}
                            onClick={() => alert("Checkout will be implemented in the next step.")}
                            style={{
                                width: "100%",
                                padding: 13,
                                marginTop: 18,
                                background: "#2563eb",
                                color: "white",
                                border: 0,
                                borderRadius: 8,
                                cursor: "pointer"
                            }}
                        >
                            Proceed to Checkout
                        </button>
                    </div>
                </aside>
            </div>
        </div>
    );
}
