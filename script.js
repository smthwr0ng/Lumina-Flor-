// script.js

// Function to get product details (price, etc.) by name
function getProductDetails(productName) {
    const products = {
        'Tulip': { price: 250000, image: 'assets/bunga1.jpg' },
        'Matahari': { price: 300000, image: 'assets/bunga2.jpg' },
        'Mawar': { price: 280000, image: 'assets/bunga3.jpg' },
        'Lavender': { price: 330000, image: 'assets/bunga4.jpg' },
        'Daisy': { price: 350000, image: 'assets/bunga5.jpg' },
        'Lily': { price: 360000, image: 'assets/bunga6.jpg' }
    };
    return products[productName];
}

// Function to handle the initial 'Buy' click from the products page
function setProductForCheckout(productName) {
    const productDetails = getProductDetails(productName);
    if (productDetails) {
        const cart = [{
            name: productName,
            price: productDetails.price,
            quantity: 1
        }];
        localStorage.setItem('cart', JSON.stringify(cart));
    }
}

// Function to add more products from the checkout form
function addProductFromForm() {
    const select = document.getElementById('add-product-select');
    const productName = select.value;
    const quantity = parseInt(document.getElementById('add-quantity').value) || 1;

    if (productName && quantity > 0) {
        const productDetails = getProductDetails(productName);
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        const existingProduct = cart.find(item => item.name === productName);

        if (existingProduct) {
            existingProduct.quantity += quantity;
        } else {
            cart.push({
                name: productName,
                price: productDetails.price,
                quantity: quantity
            });
        }

        localStorage.setItem('cart', JSON.stringify(cart));
        updateCheckoutDisplay();
        showCustomAlert(`${quantity} ${productName} has been added to your order.`);
    } else {
        showCustomAlert('Please select a product and specify a quantity.');
    }
}

// Function to update the entire checkout display dynamically
function updateCheckoutDisplay() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const detailsContainer = document.getElementById('checkout-product-details');
    const summaryContainer = document.getElementById('payment-summary');
    const shippingSelect = document.getElementById('delivery-option');

    if (detailsContainer) {
        if (cart.length > 0) {
            let detailsHtml = '<h3 class="form-subtitle">Product Details</h3>';
            cart.forEach((item, index) => {
                const productTotal = item.price * item.quantity;
                detailsHtml += `
                    <div class="product-item-summary">
                        <p class="summary-product-name">${item.name} (${item.quantity}x)</p>
                        <p class="summary-product-price">Rp ${productTotal.toLocaleString('id-ID')}</p>
                    </div>
                `;
            });
            detailsContainer.innerHTML = detailsHtml;
        } else {
            detailsContainer.innerHTML = '<p>No product selected.</p>';
        }
    }

    if (summaryContainer && shippingSelect) {
        updateSummary();
    }
}

// Function to dynamically update the payment summary
function updateSummary() {
    const summaryContainer = document.getElementById('payment-summary');
    const deliveryOption = document.getElementById('delivery-option') ? document.getElementById('delivery-option').value : 'standard';

    const cart = JSON.parse(localStorage.getItem('cart')) || [];

    if (!summaryContainer) return;
    
    let subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    let discount = 0;
    let discountInfo = "";
    
    const totalQuantity = cart.reduce((total, item) => total + item.quantity, 0);

    if (totalQuantity >= 3) {
        discount = subtotal * 0.15;
        discountInfo = `
            <div class="summary-row">
                <span>Discount (15%):</span>
                <span>- Rp ${discount.toLocaleString('id-ID')}</span>
            </div>
        `;
    }
    
    const discountedSubtotal = subtotal - discount;

    let shippingCost = 0;
    if (deliveryOption === 'standard') {
        shippingCost = 20000;
    } else if (deliveryOption === 'express') {
        shippingCost = 50000;
    }

    const finalPrice = discountedSubtotal + shippingCost;
    
    summaryContainer.innerHTML = `
        <h3 class="form-subtitle">Payment Summary</h3>
        <div class="summary-row">
            <span>Subtotal:</span>
            <span>Rp ${subtotal.toLocaleString('id-ID')}</span>
        </div>
        ${discountInfo}
        <div class="summary-row">
            <span>Shipping Cost:</span>
            <span>Rp ${shippingCost.toLocaleString('id-ID')}</span>
        </div>
        <hr style="border: 1px solid #ddd; margin: 10px 0;">
        <div class="summary-row">
            <span style="font-weight: bold;">TOTAL:</span>
            <span style="font-weight: bold; color: #C71585;">Rp ${finalPrice.toLocaleString('id-ID')}</span>
        </div>
    `;
}

// Function to handle the final order submission
function handleOrder(event) {
    event.preventDefault();

    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (cart.length === 0) {
        showCustomAlert('No products in your order. Please go back to the products page.');
        return;
    }

    const customerName = document.getElementById('customer-name').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const address = document.getElementById('address').value;
    const note = document.getElementById('note').value;
    const deliveryOption = document.getElementById('delivery-option').value;
    const paymentMethod = document.getElementById('payment-method').value;

    let subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const totalQuantity = cart.reduce((total, item) => total + item.quantity, 0);

    let discount = 0;
    if (totalQuantity >= 3) {
        discount = subtotal * 0.15;
    }
    let discountedSubtotal = subtotal - discount;

    let shippingCost = 0;
    if (deliveryOption === 'standard') {
        shippingCost = 20000;
    } else if (deliveryOption === 'express') {
        shippingCost = 50000;
    }

    const finalPrice = discountedSubtotal + shippingCost;

    let orderSummaryHtml = `
        <div class="receipt-header">
            <h3 style="font-family: 'Playfair Display', serif; color: #C71585;">Order Receipt</h3>
            <p style="font-style: italic;">Thank you for your purchase!</p>
        </div>
        <hr style="margin: 10px 0;">
        <div class="receipt-details">
            <p><strong>Customer:</strong> ${customerName}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Phone:</strong> ${phone}</p>
            <p><strong>Shipping to:</strong> ${address}</p>
            <p><strong>Notes:</strong> ${note || 'No notes provided'}</p>
        </div>
        <hr style="margin: 10px 0;">
        <div class="receipt-items">
            <h4>Items:</h4>
            ${cart.map(item => `<p>${item.name} (${item.quantity}x) - Rp ${(item.price * item.quantity).toLocaleString('id-ID')}</p>`).join('')}
        </div>
        <hr style="margin: 10px 0;">
        <div class="receipt-summary">
            <p><strong>Subtotal:</strong> Rp ${subtotal.toLocaleString('id-ID')}</p>
            <p><strong>Discount:</strong> - Rp ${discount.toLocaleString('id-ID')}</p>
            <p><strong>Shipping:</strong> Rp ${shippingCost.toLocaleString('id-ID')}</p>
            <h4 style="color: #C71585; font-size: 20px;">TOTAL: Rp ${finalPrice.toLocaleString('id-ID')}</h4>
        </div>
    `;

    showCustomAlert(orderSummaryHtml, () => {
        localStorage.removeItem('cart');
        window.location.href = 'index.html';
    });
}

// Custom Alert Function
function showCustomAlert(message, callback) {
    const modal = document.createElement('div');
    modal.classList.add('custom-modal-overlay');
    
    const modalContent = document.createElement('div');
    modalContent.classList.add('custom-modal-content');
    modalContent.innerHTML = `
        <div class="modal-body">${message}</div>
        <button class="modal-button" onclick="closeCustomAlert()">OK</button>
    `;
    
    modal.appendChild(modalContent);
    document.body.appendChild(modal);

    window.closeCustomAlert = () => {
        document.body.removeChild(modal);
        if (callback) callback();
    };
}

document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('checkout.html')) {
        updateCheckoutDisplay();
        document.getElementById('add-more-btn').addEventListener('click', addProductFromForm);
        document.getElementById('delivery-option').addEventListener('change', updateSummary);
    }
    const orderForm = document.getElementById('order-form');
    if (orderForm) {
        orderForm.addEventListener('submit', handleOrder);
    }
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const message = 'Your message has been sent! We will contact you shortly.';
            showCustomAlert(message, () => {
                contactForm.reset();
            });
        });
    }
});