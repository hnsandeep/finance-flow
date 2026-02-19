// Initial State
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let myChart = null;

// DOM Elements
const form = document.getElementById('transaction-form');
const balanceEl = document.getElementById('total-balance');
const incomeEl = document.getElementById('total-income');
const expenseEl = document.getElementById('total-expense');
const list = document.getElementById('transaction-list');
const ctx = document.getElementById('expenseChart').getContext('2d');

// Format Currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(amount);
}

// Generate ID
function generateID() {
    return Math.floor(Math.random() * 100000000);
}

// Add Transaction
function addTransaction(e) {
    e.preventDefault();

    const description = document.getElementById('description').value;
    const amount = +document.getElementById('amount').value;
    const type = document.getElementById('type').value;
    const category = document.getElementById('category').value;

    if (description.trim() === '' || amount === 0) {
        alert('Please enter a valid description and amount');
        return;
    }

    const transaction = {
        id: generateID(),
        description,
        amount: type === 'expense' ? -Math.abs(amount) : Math.abs(amount),
        category,
        type,
        date: new Date().toISOString()
    };

    transactions.push(transaction);
    updateLocalStorage();
    init();
    
    form.reset();
}

// Remove Transaction
function removeTransaction(id) {
    transactions = transactions.filter(transaction => transaction.id !== id);
    updateLocalStorage();
    init();
}

// Update Local Storage
function updateLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Render Transaction List
function renderTransactions() {
    list.innerHTML = '';
    
    // Sort by most recent
    const sortedTransactions = [...transactions].reverse();

    sortedTransactions.forEach(transaction => {
        const item = document.createElement('li');
        item.classList.add('transaction-item');
        
        const sign = transaction.amount < 0 ? '-' : '+';
        const amountClass = transaction.amount < 0 ? 'expense' : 'income';
        
        item.innerHTML = `
            <span>${transaction.description}</span>
            <span style="color: var(--text-secondary); font-size: 0.9em;">${transaction.category}</span>
            <span class="amount ${amountClass}">${formatCurrency(transaction.amount)}</span>
            <button class="delete-btn" onclick="removeTransaction(${transaction.id})">x</button>
        `;
        
        list.appendChild(item);
    });
}

// Update Balance & Summary
function updateValues() {
    const amounts = transactions.map(transaction => transaction.amount);
    
    const total = amounts.reduce((acc, item) => (acc += item), 0);
    
    const income = amounts
        .filter(item => item > 0)
        .reduce((acc, item) => (acc += item), 0);
        
    const expense = (amounts
        .filter(item => item < 0)
        .reduce((acc, item) => (acc += item), 0) * -1);

    balanceEl.innerText = formatCurrency(total);
    incomeEl.innerText = formatCurrency(income);
    expenseEl.innerText = formatCurrency(expense);
    
    updateChart(income, expense);
}

// Chart Visualization
function updateChart(income, expense) {
    if (myChart) {
        myChart.destroy();
    }

    myChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Income', 'Expense'],
            datasets: [{
                data: [income, expense],
                backgroundColor: ['#4AD991', '#FF5B5B'],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            cutout: '70%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#fff',
                        font: {
                            family: 'Outfit'
                        }
                    }
                }
            }
        }
    });
}

// Init App
function init() {
    list.innerHTML = '';
    renderTransactions();
    updateValues();
}

form.addEventListener('submit', addTransaction);

// Start
init();
