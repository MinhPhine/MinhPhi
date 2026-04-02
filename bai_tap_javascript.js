// Câu 1: Khai báo constructor function Product để tạo đối tượng sản phẩm.
function Product(id, name, price, quantity, category, isAvailable) {
    this.id = id;
    this.name = name;
    this.price = price;
    this.quantity = quantity;
    this.category = category;
    this.isAvailable = isAvailable;
}

// Câu 2: Khởi tạo mảng products gồm ít nhất 6 sản phẩm, thuộc tối thiểu 2 danh mục khác nhau.
const products = [
    new Product(1, "Laptop Dell XPS", 35000000, 10, "Electronics", true),
    new Product(2, "MacBook Pro M3", 40000000, 5, "Electronics", true),
    new Product(3, "Chuột không dây Logitech", 500000, 50, "Accessories", true),
    new Product(4, "Bàn phím cơ Fuhlen", 1500000, 0, "Accessories", false),
    new Product(5, "Tai nghe Bluetooth Sony", 3000000, 20, "Accessories", true),
    new Product(6, "Màn hình LG 27inch", 8000000, 15, "Electronics", true)
];
console.log("--- Câu 2: Khởi tạo mảng products ---");
console.log(products);

// Câu 3: Tạo mảng mới chỉ chứa name, price của mỗi sản phẩm.
const productNamesAndPrices = products.map(product => ({
    name: product.name,
    price: product.price
}));
console.log("\n--- Câu 3: Mảng chỉ chứa name và price ---");
console.log(productNamesAndPrices);

// Câu 4: Lọc ra các sản phẩm còn hàng trong kho (quantity > 0).
const inStockProducts = products.filter(product => product.quantity > 0);
console.log("\n--- Câu 4: Các sản phẩm còn hàng trong kho ---");
console.log(inStockProducts);

// Câu 5: Kiểm tra xem có ít nhất một sản phẩm có giá trên 30.000.000 hay không.
const hasExpensiveProduct = products.some(product => product.price > 30000000);
console.log("\n--- Câu 5: Có sản phẩm giá trên 30.000.000 hay không? ---");
console.log(hasExpensiveProduct); 

// Câu 6: Kiểm tra xem tất cả sản phẩm thuộc danh mục "Accessories" có đang được bán (isAvailable = true) hay không.
// Lấy ra các sản phẩm nằm trong danh mục Accessories, sau đó dùng every check isAvailable
const accessoriesProducts = products.filter(product => product.category === "Accessories");
const areAllAccessoriesAvailable = accessoriesProducts.every(product => product.isAvailable === true);
console.log("\n--- Câu 6: Tất cả Accessories có đang được bán không? ---");
console.log(areAllAccessoriesAvailable);

// Câu 7: Tính tổng giá trị kho hàng. Giá trị kho = price x quantity
const totalDetailedInventoryValue = products.reduce((total, product) => {
    return total + (product.price * product.quantity);
}, 0);
console.log("\n--- Câu 7: Tổng giá trị kho hàng ---");
console.log(totalDetailedInventoryValue);

// Câu 8: Dùng for...of Duyệt mảng products và in ra: Tên sản phẩm - Danh mục - Trạng thái
console.log("\n--- Câu 8: Dùng for...of in thông tin thiết kế ---");
for (const product of products) {
    const status = product.isAvailable ? "Đang bán" : "Ngừng bán";
    console.log(`${product.name} - ${product.category} - ${status}`);
}

// Câu 9: Dùng for...in để In ra tên thuộc tính và In ra giá trị tương ứng (VD ở đây lấy sản phẩm đầu tiên)
console.log("\n--- Câu 9: Dùng for...in duyệt thuộc tính của 1 đối tượng ---");
const sampleProduct = products[0];
for (const key in sampleProduct) {
    console.log(`Thuộc tính: ${key} | Giá trị: ${sampleProduct[key]}`);
}

// Câu 10: Lấy danh sách tên các sản phẩm đang bán và còn hàng
const availableAndInStockNames = products
    .filter(product => product.isAvailable === true && product.quantity > 0)
    .map(product => product.name);
console.log("\n--- Câu 10: Danh sách tên sản phẩm đang bán và còn hàng ---");
console.log(availableAndInStockNames);
