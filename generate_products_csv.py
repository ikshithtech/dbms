import pandas as pd

# -------------------------------
# CONFIG
# -------------------------------

# Absolute path to your Sephora dataset
INPUT_FILE = "C:/Users/Ikshith Taalesra/OneDrive/Desktop/DBMS/sephora_website_dataset.csv"
OUTPUT_FILE = "C:/Users/Ikshith Taalesra/OneDrive/Desktop/DBMS/products.csv"

print("Reading dataset...")
df = pd.read_csv(INPUT_FILE)

# Flexible column mapping in case the CSV headers vary
def get_col(df, possible_cols):
    for c in possible_cols:
        if c in df.columns:
            return df[c]
    return None

# Create clean output dataframe
clean = pd.DataFrame({
    "product_id": get_col(df, ["product_id", "id", "productCode"]),
    "brand": get_col(df, ["brand", "brand_name"]),
    "category_name": get_col(df, ["category", "product_category", "category_name"]),
    "product_name": get_col(df, ["display_name", "name", "product_name", "title"]),
    "price": get_col(df, ["price", "list_price", "sale_price", "current_price"]),
    "rating": get_col(df, ["rating", "average_rating", "star_rating"]),
    "reviews_count": get_col(df, ["reviews", "number_of_reviews", "reviews_count"]),
    "love_count": get_col(df, ["loves_count", "love", "love_count"]),
    "ingredients": get_col(df, ["ingredients", "ingredient_list"]),
    "options": get_col(df, ["options", "variant_options"])
})

print("Standardizing dataset...")

# Drop products missing ID or name
clean = clean.dropna(subset=["product_id", "product_name"], how="any")

# Remove duplicates
clean.drop_duplicates(subset=["product_id"], inplace=True)

# Clean price field
clean["price"] = (
    clean["price"]
    .astype(str)
    .str.replace("$", "", regex=False)
    .str.replace("₹", "", regex=False)
    .str.replace(",", "", regex=False)
)

clean["price"] = pd.to_numeric(clean["price"], errors="coerce")
clean = clean[clean["price"] > 0]  # keep valid prices

# Fill empty ratings, reviews, love counts
clean["rating"].fillna(0, inplace=True)
clean["reviews_count"].fillna(0, inplace=True)
clean["love_count"].fillna(0, inplace=True)

# Fill empty category with default
clean["category_name"].fillna("Beauty", inplace=True)

# Default stock for all products
clean["current_stock"] = 100

# Reorder columns to match DB schema
clean = clean[
    [
        "product_id", 
        "brand", 
        "category_name", 
        "product_name",
        "price",
        "rating",
        "reviews_count",
        "love_count",
        "ingredients",
        "options",
        "current_stock"
    ]
]

print("Saving cleaned CSV...")
clean.to_csv(OUTPUT_FILE, index=False)

print("\n✨ DONE Successfully!")
print("👉 Generated:", OUTPUT_FILE)
print("👉 Total Valid Products:", len(clean))
