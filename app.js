
// ==================================
// 1. GET HTML ELEMENTS
// ==================================

const salaryInput = document.getElementById("salary");
const otherIncomeInput = document.getElementById("otherIncome");

const moneyLeftElement = document.getElementById("moneyLeft");
const totalIncomeElement = document.getElementById("totalIncome");
const totalExpensesElement = document.getElementById("totalExpenses");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const expenseDateInput = document.getElementById("expenseDate");

const expenseList = document.getElementById("expenseList");
const monthInput = document.getElementById("month");

const saveIncomeButton = document.getElementById("saveIncome");
const addExpenseButton = document.getElementById("addExpense");


// ==================================
// 2. SET UP THE MONTH
// ==================================

function getCurrentMonth() {
    return new Date().toISOString().slice(0, 7);
}

monthInput.value = getCurrentMonth();
expenseDateInput.value = new Date().toLocaleDateString("en-CA");


// ==================================
// 3. LOAD SAVED DATA
// ==================================

let allData = JSON.parse(
    localStorage.getItem("budgetData")
) || {};

function getMonthData(month) {

    if (!allData[month]) {
        allData[month] = {
            salary: 0,
            otherIncome: 0,
            expenses: [],
            limits: {}
        };
    }

    // Keep compatibility with previously saved data
    if (!allData[month].limits) {
        allData[month].limits = {};
    }

    return allData[month];
}

function saveData() {
    localStorage.setItem(
        "budgetData",
        JSON.stringify(allData)
    );
}


// ==================================
// 4. FORMAT MONEY
// ==================================

function formatMoney(amount) {
    return Number(amount).toLocaleString("en-EG", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }) + " EGP";
}


// ==================================
// 5. UPDATE DASHBOARD
// ==================================

function updateDashboard() {

    const selectedMonth = monthInput.value;
    const monthData = getMonthData(selectedMonth);

    const salary = Number(monthData.salary);
    const otherIncome = Number(monthData.otherIncome);

    const totalIncome = salary + otherIncome;

    const totalExpenses = monthData.expenses.reduce(
        (total, expense) => total + Number(expense.amount),
        0
    );

    const moneyLeft = totalIncome - totalExpenses;

    totalIncomeElement.textContent = formatMoney(totalIncome);
    totalExpensesElement.textContent = formatMoney(totalExpenses);
    moneyLeftElement.textContent = formatMoney(moneyLeft);

    salaryInput.value = salary || "";
    otherIncomeInput.value = otherIncome || "";

    moneyLeftElement.style.color =
        moneyLeft < 0 ? "#fca5a5" : "white";

    displayExpenses();
    displayCategoryBudgets();
}


// ==================================
// 6. SAVE INCOME
// ==================================

saveIncomeButton.addEventListener("click", function() {

    const salary = Number(salaryInput.value);
    const otherIncome = Number(otherIncomeInput.value);

    if (salary < 0 || otherIncome < 0) {
        alert("Income cannot be negative.");
        return;
    }

    const monthData = getMonthData(monthInput.value);

    monthData.salary = salary;
    monthData.otherIncome = otherIncome;

    saveData();
    updateDashboard();

    alert("Income saved successfully!");
});


// ==================================
// 7. ADD NEW EXPENSE
// ==================================

addExpenseButton.addEventListener("click", function() {

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const category = categoryInput.value;
    const date = expenseDateInput.value;

    if (!description || !amount || amount <= 0 || !category || !date) {
        alert("Please complete all expense fields correctly.");
        return;
    }

    const monthData = getMonthData(monthInput.value);

    monthData.expenses.push({
        id: Date.now().toString(),
        description: description,
        amount: amount,
        category: category,
        date: date
    });

    saveData();

    descriptionInput.value = "";
    amountInput.value = "";
    categoryInput.value = "";

    updateDashboard();

    alert("Expense added successfully!");
});

const categoryBudgets = document.getElementById("categoryBudgets");
const saveBudgetsButton = document.getElementById("saveBudgets");

const categories = [
    "Food & Groceries",
    "Transportation",
    "Bills & Utilities",
    "Rent",
    "Shopping",
    "Health",
    "Entertainment",
    "Family",
    "Savings",
    "Debt & Installments",
    "Other"
];


// ==================================
// 8. DISPLAY EXPENSES
// ==================================


function displayExpenses() {

    const monthData = getMonthData(monthInput.value);

    expenseList.innerHTML = "";

    if (monthData.expenses.length === 0) {
        expenseList.innerHTML =
            '<p class="empty-message">No expenses recorded yet.</p>';
        return;
    }

    const sortedExpenses = [...monthData.expenses].reverse();

    sortedExpenses.forEach(function(expense) {

        const item = document.createElement("div");
        item.className = "expense-item";

        const details = document.createElement("div");
        details.className = "expense-details";

        const title = document.createElement("strong");
        title.textContent = expense.description;

        const info = document.createElement("small");
        info.textContent = expense.category + " • " + expense.date;

        const amount = document.createElement("span");
        amount.className = "expense-amount";
        amount.textContent = "-" + formatMoney(expense.amount);

        const actions = document.createElement("div");
        actions.className = "expense-actions";

        const editButton = document.createElement("button");
        editButton.className = "edit-button";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", function() {
            editExpense(expense.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteExpense(expense.id);
        });

        details.appendChild(title);
        details.appendChild(info);

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        item.appendChild(details);
        item.appendChild(amount);
        item.appendChild(actions);

        expenseList.appendChild(item);
    });
}


// ==================================
// EDIT EXPENSE
// ==================================

function editExpense(expenseId) {

    const monthData = getMonthData(monthInput.value);

    const expense = monthData.expenses.find(
        item => item.id === expenseId
    );

    if (!expense) return;

    const newDescription = prompt(
        "Edit description:",
        expense.description
    );

    if (newDescription === null) return;

    if (!newDescription.trim()) {
        alert("Description cannot be empty.");
        return;
    }

    const newAmount = prompt(
        "Edit amount:",
        expense.amount
    );

    if (newAmount === null) return;

    const amount = Number(newAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid positive amount.");
        return;
    }

    const newCategory = prompt(
        "Enter the new category exactly as shown:\n\n" +
        categories.join("\n"),
        expense.category
    );

    if (newCategory === null) return;

    if (!categories.includes(newCategory)) {
        alert("Please enter a valid category.");
        return;
    }

    const newDate = prompt(
        "Edit date (YYYY-MM-DD):",
        expense.date
    );

    if (newDate === null) return;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(newDate) ||
        Number.isNaN(Date.parse(newDate + "T00:00:00"))) {
        alert("Please enter a valid date in YYYY-MM-DD format.");
        return;
    }

    expense.description = newDescription.trim();
    expense.amount = amount;
    expense.category = newCategory;
    expense.date = newDate;

    saveData();
    updateDashboard();

    alert("Expense updated successfully!");
}


// ==================================
// DELETE EXPENSE
// ==================================

function deleteExpense(expenseId) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this expense?"
    );

    if (!confirmDelete) return;

    const monthData = getMonthData(monthInput.value);

    monthData.expenses = monthData.expenses.filter(
        expense => expense.id !== expenseId
    );

    saveData();
    updateDashboard();

    alert("Expense deleted successfully!");
}


// ==================================
// 9. CHANGE MONTH
// ==================================

monthInput.addEventListener("change", function() {

    if (!monthInput.value) {
        monthInput.value = getCurrentMonth();
    }

    updateDashboard();
});

// ==================================
// 10. CATEGORY BUDGETS
// ==================================

function displayCategoryBudgets() {

    const monthData = getMonthData(monthInput.value);

    categoryBudgets.innerHTML = "";

    categories.forEach(function(category) {

        const limit = Number(monthData.limits[category]) || 0;

        const spent = monthData.expenses
            .filter(expense => expense.category === category)
            .reduce((total, expense) => total + Number(expense.amount), 0);

        const remaining = limit - spent;

        const percentage = limit > 0
            ? (spent / limit) * 100
            : 0;

        const item = document.createElement("div");
        item.className = "budget-item";

        const top = document.createElement("div");
        top.className = "budget-top";

        const details = document.createElement("div");

        const title = document.createElement("strong");
        title.textContent = category;

        const spentText = document.createElement("div");
        spentText.className = "budget-spent";
        spentText.textContent =
            "Spent: " + formatMoney(spent);

        details.appendChild(title);
        details.appendChild(spentText);

        const input = document.createElement("input");
        input.type = "number";
        input.min = "0";
        input.step = "0.01";
        input.placeholder = "Set limit";
        input.className = "budget-input";
        input.dataset.category = category;
        input.value = limit || "";

        top.appendChild(details);
        top.appendChild(input);

        item.appendChild(top);

        if (limit > 0) {

            const progressBackground = document.createElement("div");
            progressBackground.className = "progress-background";

            const progressFill = document.createElement("div");
            progressFill.className = "progress-fill";

            progressFill.style.width =
                Math.min(percentage, 100) + "%";

            if (percentage >= 100) {
                progressFill.style.background = "#dc2626";
            } else if (percentage >= 80) {
                progressFill.style.background = "#d97706";
            }

            progressBackground.appendChild(progressFill);
            item.appendChild(progressBackground);

            const status = document.createElement("div");
            status.className = "budget-status";

            if (remaining < 0) {
                status.textContent =
                    "Over budget by " + formatMoney(Math.abs(remaining));
                status.classList.add("budget-danger");

            } else if (percentage >= 80) {
                status.textContent =
                    "Warning! Only " + formatMoney(remaining) + " left";
                status.classList.add("budget-warning");

            } else {
                status.textContent =
                    "Remaining: " + formatMoney(remaining);
            }

            item.appendChild(status);

        } else {

            const status = document.createElement("div");
            status.className = "budget-status";
            status.textContent = "No monthly limit set";

            item.appendChild(status);
        }

        categoryBudgets.appendChild(item);
    });
}


// ==================================
// 11. SAVE CATEGORY LIMITS
// ==================================

saveBudgetsButton.addEventListener("click", function() {

    const monthData = getMonthData(monthInput.value);

    const inputs = categoryBudgets.querySelectorAll(".budget-input");

    for (const input of inputs) {

        const limit = input.value.trim() === ""
            ? 0
            : Number(input.value);

        if (!Number.isFinite(limit) || limit < 0) {
            alert("Please enter valid non-negative budget limits.");
            return;
        }

        monthData.limits[input.dataset.category] = limit;
    }

    saveData();
    updateDashboard();

    alert("Category budgets saved successfully!");
});

 // ==================================
 // 12. BACKUP & RESTORE
 // ==================================

const exportBackupButton = document.getElementById("exportBackup");
const importBackupInput = document.getElementById("importBackup");


// EXPORT BACKUP

exportBackupButton.addEventListener("click", function() {

    const backupData = {
        appName: "Personal Budget Tracker",
        version: 1,
        exportDate: new Date().toISOString(),
        budgetData: allData
    };

    const file = new Blob(
        [JSON.stringify(backupData, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(file);

    const link = document.createElement("a");
    link.href = url;
    link.download = "My_Budget_Backup.json";

    link.click();

    URL.revokeObjectURL(url);

    alert("Your backup has been downloaded!");
});


// RESTORE BACKUP

importBackupInput.addEventListener("change", function(event) {

    const file = event.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = function() {

        try {

            const backup = JSON.parse(reader.result);

            if (
                backup.appName !== "Personal Budget Tracker" ||
                !backup.budgetData ||
                typeof backup.budgetData !== "object" ||
                Array.isArray(backup.budgetData)
            ) {
                throw new Error("Invalid backup file.");
            }

            const confirmed = confirm(
                "Restoring this backup will replace your current budget data. Continue?"
            );

            if (!confirmed) return;

            // Validate every month before replacing existing data
            for (const [month, data] of Object.entries(backup.budgetData)) {

                if (
                    !/^\d{4}-\d{2}$/.test(month) ||
                    !data ||
                    typeof data !== "object" ||
                    Array.isArray(data) ||
                    !Number.isFinite(Number(data.salary)) ||
                    Number(data.salary) < 0 ||
                    !Number.isFinite(Number(data.otherIncome)) ||
                    Number(data.otherIncome) < 0 ||
                    !Array.isArray(data.expenses) ||
                    !data.limits ||
                    typeof data.limits !== "object" ||
                    Array.isArray(data.limits)
                ) {
                    throw new Error("Backup data is invalid.");
                }

                for (const expense of data.expenses) {
                    if (
                        !expense ||
                        typeof expense.id !== "string" ||
                        typeof expense.description !== "string" ||
                        !Number.isFinite(Number(expense.amount)) ||
                        Number(expense.amount) <= 0 ||
                        !categories.includes(expense.category) ||
                        typeof expense.date !== "string"
                    ) {
                        throw new Error("An expense record is invalid.");
                    }
                }

                for (const [category, limit] of Object.entries(data.limits)) {
                    if (
                        !categories.includes(category) ||
                        !Number.isFinite(Number(limit)) ||
                        Number(limit) < 0
                    ) {
                        throw new Error("A category limit is invalid.");
                    }
                }
            }

            allData = backup.budgetData;

            saveData();
            updateDashboard();

            alert("Backup restored successfully!");

        } catch (error) {

            alert("Could not restore backup: " + error.message);

        } finally {

            importBackupInput.value = "";
        }
    };

    reader.readAsText(file);
});



// ==================================
// 10. START THE APP
// ==================================

updateDashboard();
