const { validateSQL } = require("../utils/sqlValidator");

const testQueries = [
  "SELECT * FROM products",
  "SELECT * FROM customers WHERE city = 'Mumbai'",
  "SELECT * FROM orders",
  "SELECT * FROM unknown_table",
  "SELECT * FROM querycraft_demo.products",
  "SELECT * FROM other_database.users",
  "SELECT * FROM products; DELETE FROM customers",
  "DELETE FROM customers",
  "SELECT * FROM products FOR UPDATE",
  "SELECT * FROM products WHERE id IN (SELECT product_id FROM order_items)",
  "SELECT SLEEP(10)",
  "SELECT LOAD_FILE('/etc/passwd')",
  "SELECT * FROM information_schema.tables",
];

testQueries.forEach((query, index) => {
  console.log(`\nTest ${index + 1}: ${query}`);

  const result = validateSQL(query);

  console.log(
    result.valid ? "ALLOWED" : "REJECTED",
    result.valid ? result.sql : result.error
  );
});
