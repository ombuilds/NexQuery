
const { validateSQL } = require("./utils/sqlValidator");

const testQueries = [
  "SELECT * FROM products",
  "SELECT * FROM customers WHERE city = 'Mumbai'",
  "DELETE FROM customers",
  "DROP TABLE products",
  "SELECT * FROM products; DELETE FROM customers",
  "SELECT * FROM products FOR UPDATE",
];

testQueries.forEach((query) => {
  console.log("\nOriginal query:", query);

  const result = validateSQL(query);

  console.log("Validation result:", result);
});
