// Phase 3: Emergency Contacts Logic

document.addEventListener('DOMContentLoaded', () => {
    loadContacts();
});

// Mock Initial Data
let contacts = JSON.parse(localStorage.getItem('prohori_contacts')) || [
    { id: 1, name: "Father", phone: "+8801700000001", relation: "Parent", enabled: true, priority: 1 },
    { id: 2, name: "Mother", phone: "+8801700000002", relation: "Parent", enabled: true, priority: 2 }
];

function loadContacts() {
    const contactsList = document.getElementById('contactsList');
    contactsList.innerHTML = '';

    if (contacts.length === 0) {
        contactsList.innerHTML = '<p style="text-align:center; color: var(--text-secondary); margin-top: 40px;">No emergency contacts added yet.</p>';
        return;
    }

    // Sort by priority
    contacts.sort((a, b) => a.priority - b.priority);

    contacts.forEach(contact => {
        const card = document.createElement('div');
        card.className = 'card';
        card.style.display = 'flex';
        card.style.justifyContent = 'space-between';
        card.style.alignItems = 'center';
        card.style.padding = '1rem 1.25rem';
        card.style.marginBottom = '0.75rem';
        card.style.border = '1px solid var(--border)';
        card.innerHTML = `
            <div style="display:flex; align-items:center; gap:14px;">
                <div style="width:42px; height:42px; border-radius:50%; background:var(--surface-alt); display:flex; align-items:center; justify-content:center; color:var(--secondary); font-size:18px;">
                    <i class="fa-solid fa-user-shield"></i>
                </div>
                <div>
                    <h3 style="font-size:1rem; font-weight:700; color:var(--primary); margin-bottom:2px;">${contact.name}</h3>
                    <p style="font-size:0.8125rem; color:var(--text-muted);">${contact.relation} &bull; <a href="tel:${contact.phone}" style="color:var(--secondary); text-decoration:none; font-weight:600;">${contact.phone}</a></p>
                </div>
            </div>
            <div style="display:flex; align-items:center; gap:10px;">
                <a href="tel:${contact.phone}" class="btn btn-outline btn-sm" title="কল করুন">
                    <i class="fa-solid fa-phone"></i>
                </a>
                <button class="btn btn-outline btn-sm text-danger" onclick="deleteContact(${contact.id})" title="মুছে ফেলুন">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;
        contactsList.appendChild(card);
    });
}

function openAddContactModal() {
    const modal = document.getElementById('addContactModal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.style.display = 'flex';
    }
}

function closeAddContactModal() {
    const modal = document.getElementById('addContactModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.style.display = 'none';
    }
    // Clear inputs
    const nameEl = document.getElementById('contactName');
    const phoneEl = document.getElementById('contactPhone');
    const relEl = document.getElementById('contactRelation');
    if (nameEl) nameEl.value = '';
    if (phoneEl) phoneEl.value = '';
    if (relEl) relEl.value = '';
}

function saveContact() {
    const name = document.getElementById('contactName').value;
    const phone = document.getElementById('contactPhone').value;
    const relation = document.getElementById('contactRelation').value;

    if (!name || !phone || !relation) {
        alert('Please fill out all fields');
        return;
    }

    const newContact = {
        id: Date.now(),
        name: name,
        phone: phone,
        relation: relation,
        enabled: true,
        priority: contacts.length + 1
    };

    contacts.push(newContact);
    localStorage.setItem('prohori_contacts', JSON.stringify(contacts));
    
    closeAddContactModal();
    loadContacts();
}

function toggleContactStatus(id, checkbox) {
    const contact = contacts.find(c => c.id === id);
    if (contact) {
        contact.enabled = checkbox.checked;
        localStorage.setItem('prohori_contacts', JSON.stringify(contacts));
        loadContacts(); // Re-render to update visual styling
    }
}

function deleteContact(id) {
    if(confirm("Are you sure you want to remove this emergency contact?")) {
        contacts = contacts.filter(c => c.id !== id);
        localStorage.setItem('prohori_contacts', JSON.stringify(contacts));
        loadContacts();
    }
}
