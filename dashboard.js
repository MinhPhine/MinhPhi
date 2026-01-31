// State Management
let allProducts = [];
let filteredProducts = [];
let currentPage = 1;
let pageSize = 10;
let searchQuery = '';
let sortBy = null; // 'price' or 'name'
let sortOrder = null; // 'asc' or 'desc'

// API Configuration
const API_URL = 'https://api.escuelajs.co/api/v1/products';

// DOM Elements
const searchInput = document.getElementById('searchInput');
const pageSizeSelect = document.getElementById('pageSize');
const sortPriceBtn = document.getElementById('sortPriceBtn');
const sortNameBtn = document.getElementById('sortNameBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const productTableBody = document.getElementById('productTableBody');
const pageInfo = document.getElementById('pageInfo');
const totalInfo = document.getElementById('totalInfo');
const loadingIndicator = document.getElementById('loadingIndicator');
const errorMessage = document.getElementById('errorMessage');
const priceSortIcon = document.getElementById('priceSortIcon');
const nameSortIcon = document.getElementById('nameSortIcon');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    initializeEventListeners();
    getAll();
});

// Event Listeners
function initializeEventListeners() {
    searchInput.addEventListener('input', handleSearch);
    pageSizeSelect.addEventListener('change', handlePageSizeChange);
    sortPriceBtn.addEventListener('click', () => handleSort('price'));
    sortNameBtn.addEventListener('click', () => handleSort('name'));
    prevBtn.addEventListener('click', goToPreviousPage);
    nextBtn.addEventListener('click', goToNextPage);
}

// Fetch all products from API
async function getAll() {
    try {
        showLoading(true);
        hideError();
        
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        allProducts = await response.json();
        filteredProducts = [...allProducts];
        
        showLoading(false);
        updateDisplay();
        
    } catch (error) {
        showLoading(false);
        showError(`Lỗi khi tải dữ liệu: ${error.message}`);
        console.error('Error fetching products:', error);
    }
}

// Render products table
function renderTable() {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const productsToDisplay = filteredProducts.slice(startIndex, endIndex);
    
    if (productsToDisplay.length === 0) {
        productTableBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 40px; color: #999;">
                    Không tìm thấy sản phẩm nào
                </td>
            </tr>
        `;
        return;
    }
    
    productTableBody.innerHTML = productsToDisplay.map(product => {
        // Get first image or use placeholder
        const imageUrl = product.images && product.images.length > 0 
            ? cleanImageUrl(product.images[0])
            : 'https://via.placeholder.com/80';
        
        return `
            <tr>
                <td>${product.id}</td>
                <td>
                    <img src="${imageUrl}" 
                         alt="${escapeHtml(product.title)}" 
                         class="product-image"
                         onerror="this.src='https://via.placeholder.com/80?text=No+Image'">
                </td>
                <td class="product-title">${escapeHtml(product.title)}</td>
                <td class="product-price">$${product.price}</td>
                <td class="product-description">${escapeHtml(product.description)}</td>
                <td>
                    <span class="product-category">
                        ${escapeHtml(product.category?.name || 'N/A')}
                    </span>
                </td>
            </tr>
        `;
    }).join('');
}

// Clean image URL (remove brackets and quotes that sometimes appear in API data)
function cleanImageUrl(url) {
    if (!url) return 'https://via.placeholder.com/80';
    
    // Remove brackets and quotes
    let cleaned = url.replace(/[\[\]"]/g, '');
    
    // If it's a valid URL, return it
    if (cleaned.startsWith('http')) {
        return cleaned;
    }
    
    return 'https://via.placeholder.com/80';
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Handle search input
function handleSearch(event) {
    searchQuery = event.target.value.toLowerCase().trim();
    applyFiltersAndSort();
    currentPage = 1; // Reset to first page
    updateDisplay();
}

// Apply filters and sorting
function applyFiltersAndSort() {
    // Filter by search query
    if (searchQuery) {
        filteredProducts = allProducts.filter(product => 
            product.title.toLowerCase().includes(searchQuery)
        );
    } else {
        filteredProducts = [...allProducts];
    }
    
    // Apply sorting
    if (sortBy && sortOrder) {
        applySorting();
    }
}

// Handle sorting
function handleSort(type) {
    if (sortBy === type) {
        // Toggle sort order
        if (sortOrder === 'asc') {
            sortOrder = 'desc';
        } else if (sortOrder === 'desc') {
            // Reset sorting
            sortBy = null;
            sortOrder = null;
        } else {
            sortOrder = 'asc';
        }
    } else {
        // New sort type
        sortBy = type;
        sortOrder = 'asc';
    }
    
    updateSortButtons();
    applyFiltersAndSort();
    currentPage = 1; // Reset to first page
    updateDisplay();
}

// Apply sorting to filtered products
function applySorting() {
    filteredProducts.sort((a, b) => {
        let compareValue = 0;
        
        if (sortBy === 'price') {
            compareValue = a.price - b.price;
        } else if (sortBy === 'name') {
            compareValue = a.title.localeCompare(b.title);
        }
        
        return sortOrder === 'asc' ? compareValue : -compareValue;
    });
}

// Update sort button styles and icons
function updateSortButtons() {
    // Reset both buttons
    sortPriceBtn.classList.remove('active-asc', 'active-desc');
    sortNameBtn.classList.remove('active-asc', 'active-desc');
    priceSortIcon.textContent = '↕';
    nameSortIcon.textContent = '↕';
    
    // Update active button
    if (sortBy === 'price') {
        if (sortOrder === 'asc') {
            sortPriceBtn.classList.add('active-asc');
            priceSortIcon.textContent = '↑';
        } else if (sortOrder === 'desc') {
            sortPriceBtn.classList.add('active-desc');
            priceSortIcon.textContent = '↓';
        }
    } else if (sortBy === 'name') {
        if (sortOrder === 'asc') {
            sortNameBtn.classList.add('active-asc');
            nameSortIcon.textContent = '↑';
        } else if (sortOrder === 'desc') {
            sortNameBtn.classList.add('active-desc');
            nameSortIcon.textContent = '↓';
        }
    }
}

// Handle page size change
function handlePageSizeChange(event) {
    pageSize = parseInt(event.target.value);
    currentPage = 1; // Reset to first page
    updateDisplay();
}

// Pagination functions
function goToPreviousPage() {
    if (currentPage > 1) {
        currentPage--;
        updateDisplay();
    }
}

function goToNextPage() {
    const totalPages = Math.ceil(filteredProducts.length / pageSize);
    if (currentPage < totalPages) {
        currentPage++;
        updateDisplay();
    }
}

// Update pagination controls
function updatePaginationControls() {
    const totalPages = Math.ceil(filteredProducts.length / pageSize);
    
    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage >= totalPages || totalPages === 0;
    
    pageInfo.textContent = `Trang ${currentPage} / ${totalPages || 1}`;
    totalInfo.textContent = `Tổng số sản phẩm: ${filteredProducts.length} / ${allProducts.length}`;
}

// Update entire display
function updateDisplay() {
    renderTable();
    updatePaginationControls();
}

// Show/hide loading indicator
function showLoading(show) {
    loadingIndicator.style.display = show ? 'block' : 'none';
    document.getElementById('productTable').style.display = show ? 'none' : 'table';
}

// Show error message
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
}

// Hide error message
function hideError() {
    errorMessage.style.display = 'none';
}
