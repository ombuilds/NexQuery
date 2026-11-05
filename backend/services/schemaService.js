
const schema = `
Database: querycraft_demo

Table: customers
- id
- name
- email
- city
- created_at

Table: categories
- id
- name

Table: products
- id
- name
- category_id
- price
- stock

Table: orders
- id
- customer_id
- order_date
- total_amount
- status

Table: order_items
- id
- order_id
- product_id
- quantity
- unit_price

Relationships:

- products.category_id references categories.id
- orders.customer_id references customers.id
- order_items.order_id references orders.id
- order_items.product_id references products.id
`;

const getDatabaseSchema = () => schema;

module.exports = { getDatabaseSchema };
