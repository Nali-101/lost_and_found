// frontend/js/app.js

// Define the base path for his PHP API
const API_BASE_URL = 'http://localhost/lost_and_found/backend/api/';

// Wait for the HTML DOM to fully load before running scripts
document.addEventListener('DOMContentLoaded', () => {
    
    // ---------------------------------------------------------
    // 1. Logic for index.html (Main Dashboard)
    // ---------------------------------------------------------
    const lostContainer = document.getElementById('lostItemsContainer');
    const foundContainer = document.getElementById('foundItemsContainer');
    
    // If these containers exist, we are on the index page, so fetch data!
    if (lostContainer && foundContainer) {
        fetchItems();
    }

    // ---------------------------------------------------------
    // 2. Logic for report.html (Submit Form)
    // ---------------------------------------------------------
    const reportForm = document.getElementById('reportForm');
    if (reportForm) {
        reportForm.addEventListener('submit', handleReportSubmit);
    }
});


/**
 * Fetches all items from the API and sorts them into Lost and Found columns
 */
function fetchItems() {
    fetch(`${API_BASE_URL}get_items.php`)
        .then(response => response.json())
        .then(data => {
            const lostContainer = document.getElementById('lostItemsContainer');
            const foundContainer = document.getElementById('foundItemsContainer');
            
            // Clear the loading spinners
            lostContainer.innerHTML = '';
            foundContainer.innerHTML = '';

            if (data.message) {
                // If the API returns a 404 message (no items yet)
                lostContainer.innerHTML = '<p class="text-muted text-center fst-italic">No lost items reported.</p>';
                foundContainer.innerHTML = '<p class="text-muted text-center fst-italic">No found items reported.</p>';
                return;
            }

            // Keep track of counts to see if a column remains empty
            let lostCount = 0;
            let foundCount = 0;

            // Loop through the records and create HTML cards
            data.records.forEach(item => {
                const dateObj = new Date(item.created_at);
                const formattedDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

                // Determine the CSS class based on status
                const cardClass = item.item_status === 'lost' ? 'lost-card' : 'found-card';
                const badgeClass = item.item_status === 'lost' ? 'bg-danger' : 'bg-success';

                const cardHTML = `
                    <div class="card item-card ${cardClass} mb-3 border-0 bg-light">
                        <div class="card-body p-3">
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <span class="badge ${badgeClass} text-uppercase">${item.item_status}</span>
                                <small class="text-muted">${formattedDate}</small>
                            </div>
                            <h5 class="fw-bold text-dark mb-2">${item.title}</h5>
                            <p class="text-muted mb-3" style="font-size: 0.95rem;">${item.description}</p>
                            <div class="contact-badge w-100 text-center fw-semibold">
                                📞 Contact: ${item.contact_info}
                            </div>
                        </div>
                    </div>
                `;

                // Inject into the correct column
                if (item.item_status === 'lost') {
                    lostContainer.innerHTML += cardHTML;
                    lostCount++;
                } else {
                    foundContainer.innerHTML += cardHTML;
                    foundCount++;
                }
            });

            // If a column ended up empty, show a friendly message
            if (lostCount === 0) {
                lostContainer.innerHTML = '<p class="text-muted text-center fst-italic">No lost items reported.</p>';
            }
            if (foundCount === 0) {
                foundContainer.innerHTML = '<p class="text-muted text-center fst-italic">No found items reported.</p>';
            }
        })
        .catch(error => {
            console.error('Error fetching items:', error);
            document.getElementById('lostItemsContainer').innerHTML = `<div class="alert alert-danger text-center">Failed to load data.</div>`;
            document.getElementById('foundItemsContainer').innerHTML = `<div class="alert alert-danger text-center">Failed to load data.</div>`;
        });
}


/**
 * Handles the submission of a new report on report.html
 */
function handleReportSubmit(e) {
    e.preventDefault(); // Prevent standard page reload

    const btn = document.getElementById('submitBtn');
    const msgBox = document.getElementById('formMessage');
    
    // Create payload from input values
    const payload = {
        item_status: document.getElementById('statusInput').value,
        title: document.getElementById('titleInput').value.trim(),
        description: document.getElementById('descInput').value.trim(),
        contact_info: document.getElementById('contactInput').value.trim()
    };

    // UI loading state
    btn.disabled = true;
    btn.innerHTML = 'Submitting...';

    fetch(`${API_BASE_URL}add_item.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    })
    .then(response => response.json())
    .then(data => {
        if(data.status === 'success') {
            msgBox.classList.remove('d-none', 'alert-danger');
            msgBox.classList.add('alert-success');
            msgBox.innerHTML = '<strong>Success!</strong> ' + data.message + ' Redirecting...';
            
            // Clear form
            document.getElementById('reportForm').reset();
            
            // Redirect back to home dashboard after 1.5 seconds
            setTimeout(() => { window.location.href = 'index.html'; }, 1500);
        } else {
            // Handle backend validation errors
            msgBox.classList.remove('d-none', 'alert-success');
            msgBox.classList.add('alert-danger');
            msgBox.innerHTML = '<strong>Error!</strong> ' + data.message;
            btn.disabled = false;
            btn.innerHTML = 'Submit Report';
        }
    })
    .catch(error => {
        msgBox.classList.remove('d-none', 'alert-success');
        msgBox.classList.add('alert-danger');
        msgBox.innerHTML = '<strong>Error!</strong> Could not connect to the server.';
        btn.disabled = false;
        btn.innerHTML = 'Submit Report';
    });
}