// ==========================================
// ZUMO ENTERPRICES BILLING SYSTEM
// ==========================================


// PRODUCTS
let products = JSON.parse(
    localStorage.getItem("zumoProducts")
) || [

    {
        id: 1,
        name: "Product A",
        price: 100,
        stock: 20
    },

    {
        id: 2,
        name: "Product B",
        price: 200,
        stock: 15
    },

    {
        id: 3,
        name: "Product C",
        price: 300,
        stock: 10
    }

];


// SELECTED BILL ITEMS
let selectedItems = [];


// EDIT PRODUCT ID
let editingProductId = null;


// ==========================================
// PAGE LOAD
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    setTodayDate();

    generateInvoiceNumber();

    displayProducts();

    displaySalesHistory();


    // SEARCH
    document
        .getElementById("productSearch")
        .addEventListener("input", function () {

            displayProducts(this.value);

        });


    // ADD PRODUCT BUTTON
    document
        .getElementById("addProductButton")
        .addEventListener("click", function () {

            openAddProductModal();

        });


    // PRODUCT MODAL CONFIRM
    document
        .getElementById("confirmProductButton")
        .addEventListener("click", function () {

            saveProduct();

        });


    // CANCEL MODAL
    document
        .getElementById("cancelProductButton")
        .addEventListener("click", function () {

            closeProductModal();

        });


    // GST
    document
        .getElementById("gstRate")
        .addEventListener("input", calculateBill);


    // SAVE BILL
    document
        .getElementById("saveBillButton")
        .addEventListener("click", saveBill);


    // PRINT
    document
        .getElementById("printBillButton")
        .addEventListener("click", printBill);


    // NEW BILL
    document
        .getElementById("newBillButton")
        .addEventListener("click", newBill);


    // CLEAR HISTORY
    document
        .getElementById("clearHistoryButton")
        .addEventListener("click", clearHistory);

});


// ==========================================
// TODAY'S DATE
// ==========================================

function setTodayDate() {

    const today = new Date();

    const date =
        today.getFullYear() +
        "-" +
        String(today.getMonth() + 1).padStart(2, "0") +
        "-" +
        String(today.getDate()).padStart(2, "0");

    document.getElementById("billDate").value = date;
}


// ==========================================
// INVOICE NUMBER
// ==========================================

function generateInvoiceNumber() {

    const number =
        Math.floor(100000 + Math.random() * 900000);

    document.getElementById("invoiceNumber").value =
        "ZUMO-" + number;
}


// ==========================================
// DISPLAY PRODUCTS
// ==========================================

function displayProducts(searchText = "") {

    const productList =
        document.getElementById("productList");

    productList.innerHTML = "";

    const search =
        searchText.toLowerCase().trim();

    const filteredProducts =
        products.filter(function (product) {

            return product.name
                .toLowerCase()
                .includes(search);

        });


    if (filteredProducts.length === 0) {

        productList.innerHTML =
            "<p>No products found.</p>";

        return;
    }


    filteredProducts.forEach(function (product) {

        const card =
            document.createElement("div");

        card.className = "product-card";


        const title =
            document.createElement("h3");

        title.textContent = product.name;


        const price =
            document.createElement("p");

        price.textContent =
            "Price: ₹" +
            product.price.toFixed(2);


        const stock =
            document.createElement("p");

        stock.className = "stock";

        stock.textContent =
            "Stock: " + product.stock;


        const actions =
            document.createElement("div");

        actions.className = "product-actions";


        // ADD BUTTON
        const addButton =
            document.createElement("button");

        addButton.className = "add-btn";

        addButton.textContent = "Add to Bill";

        addButton.addEventListener(
            "click",
            function () {

                addToBill(product.id);

            }
        );


        // EDIT BUTTON
        const editButton =
            document.createElement("button");

        editButton.className = "edit-btn";

        editButton.textContent = "Edit";

        editButton.addEventListener(
            "click",
            function () {

                openEditProductModal(product.id);

            }
        );


        // DELETE BUTTON
        const deleteButton =
            document.createElement("button");

        deleteButton.className = "delete-btn";

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener(
            "click",
            function () {

                deleteProduct(product.id);

            }
        );


        actions.appendChild(addButton);
        actions.appendChild(editButton);
        actions.appendChild(deleteButton);


        card.appendChild(title);
        card.appendChild(price);
        card.appendChild(stock);
        card.appendChild(actions);


        productList.appendChild(card);

    });

}


// ==========================================
// ADD PRODUCT TO BILL
// ==========================================

function addToBill(productId) {

    const product =
        products.find(function (p) {

            return p.id === productId;

        });


    if (!product) {
        return;
    }


    if (product.stock <= 0) {

        alert("This product is out of stock.");

        return;
    }


    const existing =
        selectedItems.find(function (item) {

            return item.id === productId;

        });


    if (existing) {

        if (existing.quantity < product.stock) {

            existing.quantity++;

        } else {

            alert("Not enough stock available.");

        }

    } else {

        selectedItems.push({

            id: product.id,

            name: product.name,

            price: product.price,

            quantity: 1,

            discount: 0

        });

    }


    displayBillItems();

}


// ==========================================
// DISPLAY BILL ITEMS
// ==========================================

function displayBillItems() {

    const billItems =
        document.getElementById("billItems");

    billItems.innerHTML = "";


    selectedItems.forEach(function (item, index) {

        const row =
            document.createElement("tr");


        // PRODUCT NAME
        const nameCell =
            document.createElement("td");

        nameCell.textContent = item.name;


        // PRICE
        const priceCell =
            document.createElement("td");

        priceCell.textContent =
            "₹" + item.price.toFixed(2);


        // QUANTITY
        const quantityCell =
            document.createElement("td");

        const quantityInput =
            document.createElement("input");

        quantityInput.type = "number";

        quantityInput.min = "1";

        quantityInput.className = "qty-input";

        quantityInput.value = item.quantity;


        quantityInput.addEventListener(
            "change",
            function () {

                changeQuantity(
                    index,
                    this.value
                );

            }
        );


        quantityCell.appendChild(quantityInput);


        // DISCOUNT
        const discountCell =
            document.createElement("td");

        const discountInput =
            document.createElement("input");

        discountInput.type = "number";

        discountInput.min = "0";

        discountInput.max = "100";

        discountInput.step = "0.01";

        discountInput.className =
            "discount-input";

        discountInput.value =
            item.discount;


        discountInput.addEventListener(
            "input",
            function () {

                changeDiscount(
                    index,
                    this.value
                );

            }
        );


        discountCell.appendChild(discountInput);


        // AMOUNT
        const amountCell =
            document.createElement("td");

        amountCell.textContent =
            "₹" +
            calculateItemTotal(item).toFixed(2);


        // REMOVE
        const removeCell =
            document.createElement("td");

        const removeButton =
            document.createElement("button");

        removeButton.className =
            "remove-btn";

        removeButton.textContent =
            "Remove";


        removeButton.addEventListener(
            "click",
            function () {

                removeItem(index);

            }
        );


        removeCell.appendChild(removeButton);


        row.appendChild(nameCell);
        row.appendChild(priceCell);
        row.appendChild(quantityCell);
        row.appendChild(discountCell);
        row.appendChild(amountCell);
        row.appendChild(removeCell);


        billItems.appendChild(row);

    });


    calculateBill();

}


// ==========================================
// ITEM TOTAL
// ==========================================

function calculateItemTotal(item) {

    const originalAmount =
        item.price * item.quantity;

    const discountAmount =
        originalAmount *
        (item.discount / 100);

    return originalAmount - discountAmount;
}


// ==========================================
// CHANGE QUANTITY
// ==========================================

function changeQuantity(index, value) {

    let quantity =
        parseInt(value);


    if (isNaN(quantity) || quantity < 1) {

        quantity = 1;

    }


    const product =
        products.find(function (p) {

            return p.id === selectedItems[index].id;

        });


    if (product && quantity > product.stock) {

        alert(
            "Only " +
            product.stock +
            " items are available."
        );

        quantity = product.stock;

    }


    selectedItems[index].quantity =
        quantity;


    displayBillItems();

}


// ==========================================
// CHANGE DISCOUNT
// ==========================================

function changeDiscount(index, value) {

    let discount =
        parseFloat(value);


    if (isNaN(discount)) {
        discount = 0;
    }


    if (discount < 0) {
        discount = 0;
    }


    if (discount > 100) {
        discount = 100;
    }


    selectedItems[index].discount =
        discount;


    displayBillItems();

}


// ==========================================
// REMOVE ITEM
// ==========================================

function removeItem(index) {

    selectedItems.splice(index, 1);

    displayBillItems();

}


// ==========================================
// CALCULATE BILL
// ==========================================

function calculateBill() {

    let amountAfterDiscount = 0;

    let totalDiscount = 0;


    selectedItems.forEach(function (item) {

        const originalAmount =
            item.price * item.quantity;


        const discountAmount =
            originalAmount *
            (item.discount / 100);


        const finalAmount =
            originalAmount -
            discountAmount;


        amountAfterDiscount +=
            finalAmount;


        totalDiscount +=
            discountAmount;

    });


    const gstRate =
        parseFloat(
            document.getElementById("gstRate").value
        ) || 0;


    const gstAmount =
        amountAfterDiscount *
        (gstRate / 100);


    const subtotal =
        amountAfterDiscount +
        gstAmount;


    const grandTotal =
        subtotal;


    document.getElementById("subtotal")
        .textContent =
        subtotal.toFixed(2);


    document.getElementById("totalDiscount")
        .textContent =
        totalDiscount.toFixed(2);


    document.getElementById("gstAmount")
        .textContent =
        gstAmount.toFixed(2);


    document.getElementById("grandTotal")
        .textContent =
        grandTotal.toFixed(2);

}


// ==========================================
// OPEN ADD PRODUCT MODAL
// ==========================================

function openAddProductModal() {

    editingProductId = null;


    document.getElementById("modalTitle")
        .textContent =
        "Add New Product";


    document.getElementById("confirmProductButton")
        .textContent =
        "Add Product";


    document.getElementById("newProductName").value = "";

    document.getElementById("newProductPrice").value = "";

    document.getElementById("newProductStock").value = "";


    document.getElementById("productModal")
        .style.display = "block";

}


// ==========================================
// OPEN EDIT PRODUCT MODAL
// ==========================================

function openEditProductModal(productId) {

    const product =
        products.find(function (p) {

            return p.id === productId;

        });


    if (!product) {
        return;
    }


    editingProductId =
        productId;


    document.getElementById("modalTitle")
        .textContent =
        "Edit Product";


    document.getElementById("confirmProductButton")
        .textContent =
        "Update Product";


    document.getElementById("newProductName").value =
        product.name;


    document.getElementById("newProductPrice").value =
        product.price;


    document.getElementById("newProductStock").value =
        product.stock;


    document.getElementById("productModal")
        .style.display =
        "block";

}


// ==========================================
// CLOSE MODAL
// ==========================================

function closeProductModal() {

    document.getElementById("productModal")
        .style.display =
        "none";

    editingProductId = null;

}


// ==========================================
// ADD OR UPDATE PRODUCT
// ==========================================

function saveProduct() {

    const name =
        document.getElementById(
            "newProductName"
        ).value.trim();


    const price =
        parseFloat(
            document.getElementById(
                "newProductPrice"
            ).value
        );


    const stock =
        parseInt(
            document.getElementById(
                "newProductStock"
            ).value
        );


    // VALIDATION

    if (!name) {

        alert("Please enter product name.");

        return;
    }


    if (isNaN(price) || price < 0) {

        alert("Please enter a valid price.");

        return;
    }


    if (isNaN(stock) || stock < 0) {

        alert("Please enter valid stock.");

        return;
    }


    // ======================================
    // EDIT EXISTING PRODUCT
    // ======================================

    if (editingProductId !== null) {

        const product =
            products.find(function (p) {

                return p.id === editingProductId;

            });


        if (product) {

            product.name = name;

            product.price = price;

            product.stock = stock;


            // UPDATE ITEM ALREADY IN BILL
            const billItem =
                selectedItems.find(function (item) {

                    return item.id === editingProductId;

                });


            if (billItem) {

                billItem.name = name;

                billItem.price = price;

            }

        }


        alert("Product updated successfully.");

    }


    // ======================================
    // ADD NEW PRODUCT
    // ======================================

    else {

        const newProduct = {

            id: Date.now(),

            name: name,

            price: price,

            stock: stock

        };


        products.push(newProduct);


        alert("Product added successfully.");

    }


    // SAVE PRODUCTS
    localStorage.setItem(
        "zumoProducts",
        JSON.stringify(products)
    );


    closeProductModal();

    displayProducts();

    displayBillItems();

}


// ==========================================
// DELETE PRODUCT
// ==========================================

function deleteProduct(productId) {

    const product =
        products.find(function (p) {

            return p.id === productId;

        });


    if (!product) {
        return;
    }


    const confirmDelete =
        confirm(
            'Are you sure you want to delete "' +
            product.name +
            '"?'
        );


    if (!confirmDelete) {
        return;
    }


    // DELETE FROM PRODUCTS
    products =
        products.filter(function (p) {

            return p.id !== productId;

        });


    // ALSO REMOVE FROM CURRENT BILL
    selectedItems =
        selectedItems.filter(function (item) {

            return item.id !== productId;

        });


    // SAVE
    localStorage.setItem(
        "zumoProducts",
        JSON.stringify(products)
    );


    displayProducts();

    displayBillItems();


    alert("Product deleted successfully.");

}


// ==========================================
// SAVE BILL
// ==========================================

function saveBill() {

    if (selectedItems.length === 0) {

        alert("Please add products to the bill.");

        return;
    }


    const customerName =
        document.getElementById(
            "customerName"
        ).value.trim();


    if (!customerName) {

        alert("Please enter customer name.");

        return;
    }


    const invoiceNumber =
        document.getElementById(
            "invoiceNumber"
        ).value;


    const date =
        document.getElementById(
            "billDate"
        ).value;


    const paymentMethod =
        document.getElementById(
            "paymentMethod"
        ).value;


    const gstRate =
        parseFloat(
            document.getElementById(
                "gstRate"
            ).value
        ) || 0;


    const grandTotal =
        parseFloat(
            document.getElementById(
                "grandTotal"
            ).textContent
        ) || 0;


    // REDUCE STOCK
    selectedItems.forEach(function (item) {

        const product =
            products.find(function (p) {

                return p.id === item.id;

            });


        if (product) {

            product.stock -= item.quantity;

            if (product.stock < 0) {
                product.stock = 0;
            }

        }

    });


    // BILL OBJECT
    const bill = {

        invoiceNumber: invoiceNumber,

        customerName: customerName,

        date: date,

        paymentMethod: paymentMethod,

        gstRate: gstRate,

        total: grandTotal,

        items: JSON.parse(
            JSON.stringify(selectedItems)
        )

    };


    // GET OLD HISTORY
    let bills =
        JSON.parse(
            localStorage.getItem("zumoBills")
        ) || [];


    bills.push(bill);


    // SAVE HISTORY
    localStorage.setItem(
        "zumoBills",
        JSON.stringify(bills)
    );


    // SAVE PRODUCTS
    localStorage.setItem(
        "zumoProducts",
        JSON.stringify(products)
    );


    displayProducts();

    displaySalesHistory();


    alert(
        "Bill " +
        invoiceNumber +
        " saved successfully."
    );

}


// ==========================================
// PRINT BILL
// ==========================================

function printBill() {

    if (selectedItems.length === 0) {

        alert("Please add products to the bill.");

        return;
    }


    window.print();

}


// ==========================================
// NEW BILL
// ==========================================

function newBill() {

    const confirmNew =
        confirm(
            "Start a new bill?"
        );


    if (!confirmNew) {
        return;
    }


    selectedItems = [];


    document.getElementById(
        "customerName"
    ).value = "";


    document.getElementById(
        "gstRate"
    ).value = 0;


    document.getElementById(
        "paymentMethod"
    ).value = "Cash";


    setTodayDate();

    generateInvoiceNumber();

    displayBillItems();

}


// ==========================================
// SALES HISTORY
// ==========================================

function displaySalesHistory() {

    const history =
        document.getElementById(
            "salesHistory"
        );


    history.innerHTML = "";


    const bills =
        JSON.parse(
            localStorage.getItem("zumoBills")
        ) || [];


    if (bills.length === 0) {

        history.innerHTML =
            "<p>No sales history yet.</p>";

        return;
    }


    bills
        .slice()
        .reverse()
        .forEach(function (bill) {

            const div =
                document.createElement("div");

            div.className =
                "history-item";


            div.innerHTML = `

                <strong>
                    Invoice:
                </strong>
                ${bill.invoiceNumber}

                <br>

                <strong>
                    Customer:
                </strong>
                ${bill.customerName}

                <br>

                <strong>
                    Date:
                </strong>
                ${bill.date}

                <br>

                <strong>
                    Payment:
                </strong>
                ${bill.paymentMethod}

                <br>

                <strong>
                    Total:
                </strong>
                ₹${Number(bill.total).toFixed(2)}

            `;


            history.appendChild(div);

        });

}


// ==========================================
// CLEAR HISTORY
// ==========================================

function clearHistory() {

    const confirmClear =
        confirm(
            "Are you sure you want to clear all sales history?"
        );


    if (!confirmClear) {
        return;
    }


    localStorage.removeItem("zumoBills");


    displaySalesHistory();


    alert("Sales history cleared.");

}