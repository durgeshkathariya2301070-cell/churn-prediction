/* ══════════════════════════════════════════════
   ChurnGuard AI — Prediction Module
   ══════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
    const predictForm = document.getElementById('predict-form');
    const predictBtn = document.getElementById('predict-btn');

    predictForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        setButtonLoading(predictBtn, true);

        const tenure = document.getElementById('pred-tenure').value;
        const charges = document.getElementById('pred-charges').value;
        const contract = document.getElementById('pred-contract').value;
        const internet = document.getElementById('pred-internet').value;
        const support = document.getElementById('pred-support').value;

        // Validate
        if (!tenure || !charges || !contract || !internet || !support) {
            showToast('Please fill in all fields', 'error');
            setButtonLoading(predictBtn, false);
            return;
        }

        try {
            const result = await apiCall('/api/predict', {
                method: 'POST',
                body: JSON.stringify({
                    tenure: parseInt(tenure),
                    monthly_charges: parseFloat(charges),
                    contract_type: contract,
                    internet_service: internet,
                    support_calls: parseInt(support)
                })
            });

            displayResult(result);
            showToast('Prediction completed!', 'success');

        } catch (err) {
            showToast(err.message || 'Prediction failed', 'error');
        } finally {
            setButtonLoading(predictBtn, false);
        }
    });
});

function displayResult(result) {
    const card = document.getElementById('prediction-result');
    const placeholder = document.getElementById('result-placeholder');
    const icon = document.getElementById('result-icon');
    const title = document.getElementById('result-title');
    const message = document.getElementById('result-message');
    const probBar = document.getElementById('prob-bar-fill');
    const probValue = document.getElementById('prob-value');

    placeholder.style.display = 'none';
    card.style.display = 'block';

    const isHighRisk = result.prediction === 1;
    card.className = `result-card ${isHighRisk ? 'high-risk' : 'low-risk'}`;

    icon.innerHTML = isHighRisk
        ? '<i class="bi bi-exclamation-triangle-fill"></i>'
        : '<i class="bi bi-shield-check"></i>';

    title.textContent = result.risk_level;
    message.textContent = result.message;

    const percent = Math.round(result.probability * 100);
    probValue.textContent = `${percent}%`;

    // Animate bar
    probBar.style.width = '0%';
    setTimeout(() => {
        probBar.style.width = `${percent}%`;
    }, 100);
}

// ——— History ———
async function loadHistory() {
    const tbody = document.getElementById('history-tbody');
    const empty = document.getElementById('history-empty');

    try {
        const history = await apiCall('/api/predict/history');

        if (!history || history.length === 0) {
            tbody.innerHTML = '';
            empty.classList.remove('d-none');
            return;
        }

        empty.classList.add('d-none');

        tbody.innerHTML = history.map((h, i) => {
            let input = {};
            try { input = JSON.parse(h.input_data); } catch (e) {}

            const isChurn = h.prediction === 1;
            const probPercent = Math.round(h.probability * 100);
            const date = h.created_at ? new Date(h.created_at).toLocaleString() : '—';

            return `
                <tr>
                    <td>${i + 1}</td>
                    <td>${date}</td>
                    <td>${input.tenure || '—'}</td>
                    <td>$${input.monthly_charges || '—'}</td>
                    <td>${input.contract_type || '—'}</td>
                    <td>${input.internet_service || '—'}</td>
                    <td>${input.support_calls || '—'}</td>
                    <td><span class="badge-churn ${isChurn ? 'high' : 'low'}">${isChurn ? 'Churn' : 'Stay'}</span></td>
                    <td>${probPercent}%</td>
                </tr>
            `;
        }).join('');

    } catch (err) {
        showToast('Failed to load prediction history', 'error');
    }
}
