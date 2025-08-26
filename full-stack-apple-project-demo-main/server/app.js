// Import necessary modules
const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
require("dotenv").config();

// Create an instance of express
const app = express();

// Use the CORS middleware to enable Cross-Origin Resource Sharing (CORS)
app.use(cors());

// Middle ware to extract info from the html body name attribute
app.use(
  express.urlencoded({
    extended: true,
  })
);

// Middle ware to extract info from the frontend that are sent through json
app.use(express.json());

// Route to check if the server is running
app.get("/", (req, res) => {
  res.send("The server is running");
});

// // Create a MySQL connection
const connection = mysql.createConnection({
  user: process.env.DB_USER, // MySQL username
  password: process.env.DB_PASS, // MySQL password
  database: process.env.DB_NAME, // Database to use
  // socketPath: "/Applications/MAMP/tmp/mysql/mysql.sock", // Uncomment if using MAMP
});

// Connect to the MySQL database
connection.connect((err) => {
  if (err) {
    console.log(err); // Log error if connection fails
  } else {
    console.log("Database is connected"); // Log success message
  }
});

// //Install: Create the tables necessary
// app.get("/install", (req, res) => {
// 	let createProducts = `CREATE TABLE if not exists Products(
//       product_id int auto_increment,
//       product_url varchar(255) not null,
//       product_name varchar(255) not null,
//       PRIMARY KEY (product_id)
//   )`;
// 	let createProductDescription = `CREATE TABLE if not exists ProductDescription(
//     description_id int auto_increment,
//     product_id int(11) not null,
//     product_brief_description TEXT not null,
//     product_description TEXT not null,
//     product_img varchar(255) not null,
//     product_link varchar(255) not null,
//     PRIMARY KEY (description_id),
//     FOREIGN KEY (product_id) REFERENCES Products(product_id)
//   )`;
// 	let createProductPrice = `CREATE TABLE if not exists ProductPrice(
//     price_id int auto_increment,
//     product_id int(11) not null,
//     starting_price varchar(255) not null,
//     price_range varchar(255) not null,
//     PRIMARY KEY (price_id),
//     FOREIGN KEY (product_id) REFERENCES Products(product_id)
//   )`;

// 	connection.query(createProducts, (err, results, fields) => {
//     if (err) console.log(err);
//   });

// 	connection.query(createProductDescription, (err, results, fields) => {
//     if (err) console.log(err);
//   });

// 	connection.query(createProductPrice, (err, results, fields) => {
//     if (err) console.log(err);
//   });

// 	res.end("Tables Created");
// });

// // Insert a new iPhone
// app.post("/addiphones", (req, res) => {
// 	let {
// 		iphoneId: Id,
// 		imgPath: img,
// 		iphoneLink: Url,
// 		iphoneTitle: Title,
// 		briefDescription: Brief,
// 		StartPrice,
// 		priceRange: PriceRange,
// 		fullDescription: Description,
// 	} = req.body;

// 	// To use it as a foreign key
// 	let addedProductId = 0;

// 	let sqlAddToProducts = `INSERT INTO Products (product_url, product_name) VALUES ('${Id}', '${Title}')`;

// 	connection.query(sqlAddToProducts, function (err, result) {
// 		if (err) throw err;
// 		console.log("1 record inserted");
// 	});

// 	connection.query(
// 		`SELECT * FROM Products WHERE product_url = "${Id}"`,
// 		(err, rows, fields) => {
// 			addedProductId = rows[0].product_id;
// 			console.log(addedProductId);
// 			if (err) console.log(err);

// 			if (addedProductId != 0) {
// 				let sqlAddToProductDescription = `INSERT INTO ProductDescription (product_id,product_brief_description, product_description, product_img, product_link) VALUES ("${addedProductId}", "${Brief}", "${Description}", "${img}", "${Url}")`;

// 				let sqlAddToProductPrice = `INSERT INTO ProductPrice (product_id,starting_price, price_range) VALUES ("${addedProductId}", "${StartPrice}", "${PriceRange}")`;

// 				connection.query(
// 					sqlAddToProductDescription,
// 					function (err, result) {
// 						if (err) throw err;
// 						console.log("Product description inserted");
// 					}
// 				);

// 				connection.query(sqlAddToProductPrice, function (err, result) {
// 					if (err) throw err;
// 					console.log("Product price inserted");
// 				});
// 			}
// 		}
// 	);
// 	res.end("Product added");
// });

//Get all iphone products
app.get("/iphones", (req, res) => {
  connection.query(
    "SELECT * FROM Products JOIN ProductDescription JOIN ProductPrice ON Products.product_id = ProductDescription.product_id AND Products.product_id = ProductPrice.product_id",
    (err, rows, fields) => {
      console.log(rows);
      let iphones = { products: rows };
      // iphones.products = rows;
      console.log(iphones);
      var stringIphones = JSON.stringify(iphones);
      console.log(stringIphones);
      if (!err) res.end(stringIphones);
      else console.log(err);
    }
  );
});

// Single Iphone product
app.get("/iphones/:id", (req, res) => {
  const phoneId = req.params.id;
  const query = `
    SELECT * FROM Products
    JOIN ProductDescription ON Products.product_id = ProductDescription.product_id
    JOIN ProductPrice ON Products.product_id = ProductPrice.product_id
    WHERE Products.product_id = ?
  `;

  connection.query(query, [phoneId], (err, rows) => {
    if (err) {
      console.error("Database error:", err);
      res.status(500).send("Internal Server Error");
    } else if (rows.length === 0) {
      res.status(404).send("Product not found");
    } else {
      const phone = rows[0];
      res.json(phone);
    }
  });
});

// Start the server and listen on port 2025
app.listen(2025, () => {
  console.log("Server is running on http://localhost:2025"); // Log server start message
});
