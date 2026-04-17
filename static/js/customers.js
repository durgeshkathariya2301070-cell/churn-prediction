/* ══════════════════════════════════════════════
   ChurnGuard AI — Customer Management Module
   CRUD table with search, add/edit/delete modals
   ══════════════════════════════════════════════ */

let allCustomers = [];
let deleteTargetId = null;

document.addEventListener('DOMContentLoaded', () => {
    const addBtn = document.getElementById('add-customer-btn');
    const saveBtn = document.getElementById('save-customer-btn');
    const confirmDeleteBtn = document.getElementById('confirm-delete-btn');
    const searchInput = document.getElementById('customer-search');
    const downloadBtn = document.getElementById('download-csv-btn');

    // Add customer
    addBtn?.addEventListener('click', () => {
        resetCustomerForm();
        document.getElementById('modal-title').textContent = 'Add Customer';
        new bootstrap.Modal(document.getElementById('customerModal')).show();
    });

    // Save customer
    saveBtn?.addEventListener('click', async () => {
        const form = document.getElementById('customer-form');
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        setButtonLoading(saveBtn, true);

        const customerData = {
            name: document.getElementById('cust-name').value.trim(),
            email: document.getElementById('cust-email').value.trim(),
            tenure: parseInt(document.getElementById('cust-tenure').value),
            monthly_charges: parseFloat(document.getElementById('cust-charges').value),
            contract_type: document.getElementById('cust-contract').value,
            internet_service: document.getElementById('cust-internet').value,
            support_calls: parseInt(document.getElementById('cust-support').value),
        };

        const editId = document.getElementById('edit-customer-id').value;

        try {
            if (editId) {
                await apiCall(`/api/customers/${editId}`, {
                    method: 'PUT',
                    body: JSON.stringify(customerData)
                });
                showToast('Customer updated successfully!', 'success');
            } else {
                await apiCall('/api/customers', {
                    method: 'POST',
                    body: JSON.stringify(customerData)
                });
                showToast('Customer added successfully!', 'success');
            }

            bootstrap.Modal.getInstance(document.getElementById('customerModal'))?.hide();
            loadCustomers();

        } catch (err) {
            showToast(err.message || 'Failed to save customer', 'error');
        } finally {
            setButtonLoading(saveBtn, false);
        }
    });

    // Confirm delete
    confirmDeleteBtn?.addEventListener('click', async () => {
        if (!deleteTargetId) return;

        try {
            await apiCall(`/api/customers/${deleteTargetId}`, { method: 'DELETE' });
            showToast('Customer deleted successfully!', 'success');
            bootstrap.Modal.getInstance(document.getElementById('deleteModal'))?.hide();
            loadCustomers();
        } catch (err) {
            showToast(err.message || 'Failed to delete customer', 'error');
        }
    });

    // Search
    let searchTimeout;
    searchInput?.addEventListener('input', () => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            const query = searchInput.value.trim().toLowerCase();
            filterCustomers(query);
        }, 300);
    });

    // CSV download
    downloadBtn?.addEventListener('click', () => {
        downloadCSV(allCustomers, 'customers_export.csv');
    });
});

async function loadCustomers() {
    const tbody = document.getElementById('customers-tbody');
    const empty = document.getElementById('customers-empty');

    try {
        allCustomers = await apiCall('/api/customers');

        if (!allCustomers || allCustomers.length === 0) {
            tbody.innerHTML = '';
            empty.classList.remove('d-none');
            return;
        }

        empty.classList.add('d-none');
        renderCustomerTable(allCustomers);

    } catch (err) {
        showToast('Failed to load customers', 'error');
    }
}

function filterCustomers(query) {
    if (!query) {
        renderCustomerTable(allCustomers);
        return;
    }

    const filtered = allCustomers.filter(c =>
        c.name.toLowerCase().includes(query) ||
        c.email.toLowerCase().includes(query)
    );

    renderCustomerTable(filtered);
}

function renderCustomerTable(customers) {
    const tbody = document.getElementById('customers-tbody');
    const empty = document.getElementById('customers-empty');

    if (!customers || customers.length === 0) {
        tbody.innerHTML = '';
        empty.classList.remove('d-none');
        return;
    }

    empty.classList.add('d-none');

    tbody.innerHTML = customers.map(c => {
        let statusBadge = '<span class="badge-churn unknown">N/A</span>';
        if (c.churn_prediction === 1) {
            const prob = c.prediction_probability ? `${Math.round(c.prediction_probability * 100)}%` : '';
            statusBadge = `<span class="badge-churn high">Churn ${prob}</span>`;
        } else if (c.churn_prediction === 0) {
            const prob = c.prediction_probability ? `${Math.round((1 - c.prediction_probability) * 100)}%` : '';
            statusBadge = `<span class="badge-churn low">Active ${prob}</span>`;
        }

        return `
            <tr>
                <td><strong>${escapeHtml(c.name)}</strong></td>
                <td>${escapeHtml(c.email)}</td>
                <td>${c.tenure} mo</td>
                <td>$${c.monthly_charges}</td>
                <td>${c.contract_type}</td>
                <td>${c.internet_service}</td>
                <td>${c.support_calls}</td>
                <td>${statusBadge}</td>
                <td>
                    <button class="action-btn edit" onclick="editCustomer(${c.id})" title="Edit">
                        <i class="bi bi-pencil-square"></i>
                    </button>
                    <button class="action-btn delete" onclick="deleteCustomer(${c.id})" title="Delete">
                        <i class="bi bi-trash3"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function editCustomer(id) {
    const customer = allCustomers.find(c => c.id === id);
    if (!customer) return;

    document.getElementById('modal-title').textContent = 'Edit Customer';
    document.getElementById('edit-customer-id').value = customer.id;
    document.getElementById('cust-name').value = customer.name;
    document.getElementById('cust-email').value = customer.email;
    document.getElementById('cust-tenure').value = customer.tenure;
    document.getElementById('cust-charges').value = customer.monthly_charges;
    document.getElementById('cust-contract').value = customer.contract_type;
    document.getElementById('cust-internet').value = customer.internet_service;
    document.getElementById('cust-support').value = customer.support_calls;

    new bootstrap.Modal(document.getElementById('customerModal')).show();
}

function deleteCustomer(id) {
    deleteTargetId = id;
    new bootstrap.Modal(document.getElementById('deleteModal')).show();
}

function resetCustomerForm() {
    document.getElementById('customer-form').reset();
    document.getElementById('edit-customer-id').value = '';
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}
