const API_BASE = ''; // relative paths (served from same host)

function setToken(t){ localStorage.setItem('token', t); document.getElementById('auth').style.display='none'; document.getElementById('main').style.display='block'; loadAll(); }
function logout(){ localStorage.removeItem('token'); location.reload(); }

async function signup(){
  const name = document.getElementById('su_name').value;
  const email = document.getElementById('su_email').value;
  const password = document.getElementById('su_pass').value;
  const res = await fetch(API_BASE + '/signup', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({name,email,password})
  });
  const j = await res.json();
  if(j.token) { alert('Signed up'); setToken(j.token); } else alert(JSON.stringify(j));
}

async function login(){
  const email = document.getElementById('li_email').value;
  const password = document.getElementById('li_pass').value;
  const res = await fetch(API_BASE + '/login', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({email,password})
  });
  const j = await res.json();
  if(j.token){ setToken(j.token); alert('Logged in'); } else alert(JSON.stringify(j));
}

async function addExpense(){
  const token = localStorage.getItem('token');
  if(!token){ alert('Login first'); return; }
  const form = new FormData();
  form.append('title', document.getElementById('e_title').value);
  form.append('amount', document.getElementById('e_amount').value);
  form.append('category', document.getElementById('e_cat').value);
  form.append('date', document.getElementById('e_date').value);
  const f = document.getElementById('e_receipt').files[0];
  if(f) form.append('receipt', f);
  const res = await fetch(API_BASE + '/expenses', {
    method:'POST',
    headers: { 'Authorization': 'Token ' + token },
    body: form
  });
  const j = await res.json(); alert(j.message || JSON.stringify(j));
  loadExpenses();
}

async function uploadDoc(){
  const token = localStorage.getItem('token');
  if(!token){ alert('Login first'); return; }
  const form = new FormData();
  form.append('title', document.getElementById('d_title').value);
  form.append('expiry_date', document.getElementById('d_expiry').value);
  form.append('reminder_days_before', document.getElementById('d_reminder').value);
  const f = document.getElementById('d_file').files[0];
  if(f) form.append('doc', f);
  const res = await fetch(API_BASE + '/documents', {
    method:'POST',
    headers: { 'Authorization': 'Token ' + token },
    body: form
  });
  const j = await res.json(); alert(j.message + (j.extracted_text ? "\nOCR preview: " + j.extracted_text.slice(0,200) : ''));
  loadDocuments();
}

async function loadExpenses(){
  const token = localStorage.getItem('token');
  const res = await fetch(API_BASE + '/expenses', { headers: { 'Authorization': 'Token ' + token }});
  const list = await res.json();
  const ul = document.getElementById('expenses'); ul.innerHTML='';
  list.forEach(e=>{
    const li = document.createElement('li');
    li.textContent = `${e.title} - ₹${e.amount} (${e.category}) on ${e.date || ''}`;
    ul.appendChild(li);
  });
}

async function loadDocuments(){
  const token = localStorage.getItem('token');
  const res = await fetch(API_BASE + '/documents', { headers: { 'Authorization': 'Token ' + token }});
  const list = await res.json();
  const ul = document.getElementById('docs'); ul.innerHTML='';
  list.forEach(d=>{
    const li = document.createElement('li');
    li.textContent = `${d.title} - Expires: ${d.expiry_date || 'N/A'} - Reminder: ${d.reminder_days_before}d - Sent: ${d.reminder_sent}`;
    ul.appendChild(li);
  });
}

async function loadAll(){ loadExpenses(); loadDocuments(); }

async function getReport(){
  const token = localStorage.getItem('token');
  const res = await fetch(API_BASE + '/report/monthly', { headers: { 'Authorization': 'Token ' + token }});
  const j = await res.json();
  document.getElementById('report').textContent = JSON.stringify(j, null, 2);
}

async function exportCSV(){
  const token = localStorage.getItem('token');
  window.location = API_BASE + '/export/expenses.csv?token=' + token; // simple; server checks token header normally
}

async function triggerReminders(){
  // Hit manual trigger route (no auth required here)
  const res = await fetch(API_BASE + '/trigger-reminders', { method:'POST' });
  const j = await res.json(); alert(JSON.stringify(j));
}

// auto-login if token exists
if(localStorage.getItem('token')){
  document.getElementById('auth').style.display='none';
  document.getElementById('main').style.display='block';
  loadAll();
}
