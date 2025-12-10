import csv
import random
from datetime import datetime, timedelta

# -------------------------------
# CONFIG: File Paths
# -------------------------------

CUSTOMERS_CSV = r"C:\Users\Ikshith Taalesra\OneDrive\Desktop\DBMS\customers.csv"
PRODUCTS_CSV = r"C:\Users\Ikshith Taalesra\OneDrive\Desktop\DBMS\sephora_website_dataset.csv"  # adjust if your product CSV has a different name
ORDERS_CSV = r"C:\Users\Ikshith Taalesra\OneDrive\Desktop\DBMS\orders.csv"
ORDER_ITEMS_CSV = r"C:\Users\Ikshith Taalesra\OneDrive\Desktop\DBMS\order_items.csv"

NUM_ORDERS = 300          # how many orders to generate
MIN_ITEMS_PER_ORDER = 1
MAX_ITEMS_PER_ORDER = 5

# payment + delivery options to match DB ENUMs
PAYMENT_MODES = ["COD", "CARD", "UPI", "WALLET"]
DELIVERY_TYPES = ["INSTANT", "STANDARD"]

# date range for synthetic orders
START_DATE = datetime(2025, 1, 1, 9, 0, 0)
END_DATE = datetime(2025, 3, 31, 23, 0, 0)

# -------------------------------
# LOAD CUSTOMERS (for user_id)
# -------------------------------

customers = []
with open(CUSTOMERS_CSV, newline="", encoding="utf-8") as f:
    reader = csv.DictReader(f)
    for idx, row in enumerate(reader, start=1):
        customers.append({
            "user_id": idx,
            "full_name": row.get("full_name", "").strip(),
            "phone_number": row.get("phone_number", "").strip(),
            "address": row.get("address", "").strip(),
            "pincode": row.get("pincode", "").strip(),
        })

if not customers:
    raise RuntimeError("No customers found in customers.csv")

print(f"Loaded {len(customers)} customers")

# -------------------------------
# LOAD PRODUCTS
# -------------------------------

products = []

with open(PRODUCTS_CSV, newline="", encoding="utf-8") as f:
    reader = csv.DictReader(f)
    for row in reader:
        pid = row.get("product_id") or row.get("id") or row.get("product_id_")
        name = row.get("name") or row.get("product_name") or row.get("display_name")
        brand = row.get("brand") or ""
        category = row.get("category") or row.get("category_name") or ""

        price_raw = row.get("price") or row.get("list_price") or row.get("current_price")
        try:
            price = float(price_raw)
        except (TypeError, ValueError):
            continue

        if not pid or not name:
            continue

        products.append({
            "product_id": pid,
            "product_name": name,
            "brand": brand,
            "category": category,
            "price": price,
        })

if not products:
    raise RuntimeError("No products with valid price found in product CSV")

print(f"Loaded {len(products)} products")

# -------------------------------
# HELPER: random datetime in range
# -------------------------------

def random_datetime(start: datetime, end: datetime) -> datetime:
    delta = end - start
    seconds = random.randint(0, int(delta.total_seconds()))
    return start + timedelta(seconds=seconds)

# -------------------------------
# GENERATE ORDERS + ORDER_ITEMS
# -------------------------------

orders_rows = []
order_items_rows = []

next_order_id = 1001
next_order_item_id = 1

for _ in range(NUM_ORDERS):
    customer = random.choice(customers)
    user_id = customer["user_id"]

    order_id = next_order_id
    next_order_id += 1

    order_date = random_datetime(START_DATE, END_DATE)

    status = random.choices(
        population=["Completed", "Processing", "Pending", "Shipped", "Cancelled", "Returned"],
        weights=[0.55, 0.15, 0.1, 0.1, 0.05, 0.05],
        k=1
    )[0]

    payment_mode = random.choice(PAYMENT_MODES)
    delivery_type = random.choices(
        population=DELIVERY_TYPES,
        weights=[0.4, 0.6],
        k=1
    )[0]

    num_items = random.randint(MIN_ITEMS_PER_ORDER, MAX_ITEMS_PER_ORDER)
    chosen_products = random.sample(products, k=num_items)

    order_total = 0.0

    for p in chosen_products:
        quantity = random.randint(1, 3)
        unit_price = p["price"]
        line_total = unit_price * quantity
        order_total += line_total

        order_items_rows.append({
            "order_item_id": next_order_item_id,
            "order_id": order_id,
            "product_id": p["product_id"],
            "product_name": p["product_name"],
            "quantity": quantity,
            "unit_price": f"{unit_price:.2f}",
            "total_line_price": f"{line_total:.2f}",
        })
        next_order_item_id += 1

    order_total = round(order_total, 2)

    orders_rows.append({
        "order_id": order_id,
        "user_id": user_id,
        "order_date": order_date.strftime("%Y-%m-%d %H:%M:%S"),
        "status": status,
        "total_amount": f"{order_total:.2f}",
        "payment_mode": payment_mode,
        "delivery_type": delivery_type,
    })

print(f"Generated {len(orders_rows)} orders and {len(order_items_rows)} order items")

# -------------------------------
# WRITE orders.csv
# -------------------------------

with open(ORDERS_CSV, "w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f)
    writer.writerow(["order_id", "user_id", "order_date", "status", "total_amount", "payment_mode", "delivery_type"])
    for row in orders_rows:
        writer.writerow([
            row["order_id"],
            row["user_id"],
            row["order_date"],
            row["status"],
            row["total_amount"],
            row["payment_mode"],
            row["delivery_type"],
        ])

print(f"Wrote {ORDERS_CSV}")

# -------------------------------
# WRITE order_items.csv
# -------------------------------

with open(ORDER_ITEMS_CSV, "w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f)
    writer.writerow(["order_item_id", "order_id", "product_id", "product_name", "quantity", "unit_price", "total_line_price"])
    for row in order_items_rows:
        writer.writerow([
            row["order_item_id"],
            row["order_id"],
            row["product_id"],
            row["product_name"],
            row["quantity"],
            row["unit_price"],
            row["total_line_price"],
        ])

print(f"Wrote {ORDER_ITEMS_CSV}")
