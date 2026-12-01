async function logout() {
    try {
        await apiJson(API.users + '/logout', { method: 'POST' });
    } catch (error) {
        console.error('Logout error:', error);
        notify('Logout Failed', error.message || 'The server session could not be ended.', 'error');
        return;
    }

    document.getElementById('adminApp').classList.add('hidden');
    document.getElementById('studentApp').classList.add('hidden');

    const loginScreen = document.getElementById('login');

    if (loginScreen) {
        loginScreen.classList.remove('hidden');
    }

    document.getElementById('loginUser').value = '';
    document.getElementById('loginPass').value = '';

    notify(
        'Logged Out',
        'You have been logged out successfully.',
        'success'
    );
}
let currentPage = '';

function page(id, el) {

    document.querySelectorAll('.page').forEach(function(p) {
        p.classList.remove('active');
    });

    const selectedPage = document.getElementById(id);

    if (selectedPage) {
        selectedPage.classList.add('active');
    }

    if (el) {
        const nav = el.closest('.nav');

        if (nav) {
            nav.querySelectorAll('a').forEach(function(a) {
                a.classList.remove('active');
            });

            el.classList.add('active');
        }
    }

    currentPage = id;
}
function resetTransientPage(id){
  if(id==='return') clearReturnForm();
  if(id==='issue') clearIssueForm();
}

function filterTable(id,q){
  q=q.toLowerCase();

  document.querySelectorAll('#'+id+' tbody tr')
    .forEach(r=>{
      r.style.display=
        r.innerText.toLowerCase().includes(q)
        ? ''
        : 'none';
    });
}


/* =========================
   STUDENT PROFILE
========================= */

let profileStorageKey='libraryStudentProfile';
let savedProfile={
  name:'Rahul Kumar',
  email:'rahul@gmail.com',
  studentId:'STU001',
  phone:'9876543210',
  photo:''
};

function loadSavedProfile(username=''){
  profileStorageKey=username
    ?'libraryStudentProfile:'+username.trim().toLowerCase()
    :'libraryStudentProfile';
  if(username){
    savedProfile={
      name:username,
      email:username.includes('@')?username:'',
      studentId:'',
      phone:'',
      photo:''
    };
  }

  try{
    const raw=localStorage.getItem(profileStorageKey);

    if(raw){
      const data=JSON.parse(raw);

      if(data && typeof data==='object'){
        savedProfile={...savedProfile,...data};
      }
    }
  }catch(e){}

  applySavedProfile();
}

function applySavedProfile(){

  const map={
    profileDisplayName:savedProfile.name,
    profileDisplayName2:savedProfile.name,
    profileDisplayEmail:savedProfile.email,
    profileDisplayStudentId:savedProfile.studentId,
    profileDisplayPhone:savedProfile.phone
  };

  Object.keys(map).forEach(id=>{
    const el=document.getElementById(id);

    if(el)el.textContent=map[id];
  });

  const idEl=document.getElementById('profileDisplayId');

  if(idEl){
    idEl.textContent='Student ID: '+savedProfile.studentId;
  }

  const photoHtml=savedProfile.photo
    ?'<img src="'+savedProfile.photo+'">'
    :'👨‍🎓';

  const pv=document.getElementById('profilePhotoView');

  if(pv)pv.innerHTML=photoHtml;

  const user=document.querySelector('#studentApp .top .user');

  if(user){
    user.innerHTML=
      '<div class="avatar-sm">'+
      (
        savedProfile.photo
          ?'<img src="'+savedProfile.photo+'">'
          :'S'
      )+
      '</div>'+
      savedProfile.name;
  }
}

function openProfileModal(){

  document.getElementById('modalName').value=
    savedProfile.name;

  document.getElementById('modalEmail').value=
    savedProfile.email;

  document.getElementById('modalStudentId').value=
    savedProfile.studentId;

  document.getElementById('modalPhone').value=
    savedProfile.phone;

  const preview=
    document.getElementById('uploadPreview');

  preview.innerHTML=
    savedProfile.photo
      ?'<img src="'+savedProfile.photo+'">'
      :'👨‍🎓';

  preview.dataset.photo=
    savedProfile.photo||'';

  const file=
    document.getElementById('profilePhotoInput');

  if(file)file.value='';

  document.getElementById('profileModal')
    .classList.add('show');
}

function closeProfileModal(e){

  if(
    e &&
    e.target!==document.getElementById('profileModal')
  ){
    return;
  }

  document.getElementById('profileModal')
    .classList.remove('show');
}

function previewPhoto(e){

  const file=e.target.files[0];

  if(!file)return;

  const reader=new FileReader();

  reader.onload=()=>{
    document.getElementById('uploadPreview')
      .innerHTML=
      '<img src="'+reader.result+'">';

    document.getElementById('uploadPreview')
      .dataset.photo=reader.result;
  };

  reader.readAsDataURL(file);
}

function saveProfile(){

  const name=
    document.getElementById('modalName')
      .value.trim();

  const email=
    document.getElementById('modalEmail')
      .value.trim();

  const phone=
    document.getElementById('modalPhone')
      .value.trim();

  if(!name||!email||!phone){
    notify(
      'Missing Information',
      'Please fill all required profile fields.',
      'error'
    );
    return;
  }

  savedProfile={
    name:name,
    email:email,
    studentId:
      document.getElementById('modalStudentId').value,
    phone:phone,
    photo:
      document.getElementById('uploadPreview')
        .dataset.photo ||
      savedProfile.photo
  };

  try{
    localStorage.setItem(
      profileStorageKey,
      JSON.stringify(savedProfile)
    );
  }catch(e){}

  document.getElementById('profileDisplayName')
    .textContent=savedProfile.name;

  document.getElementById('profileDisplayName2')
    .textContent=savedProfile.name;

  document.getElementById('profileDisplayId')
    .textContent=
    'Student ID: '+savedProfile.studentId;

  document.getElementById('profileDisplayEmail')
    .textContent=savedProfile.email;

  document.getElementById('profileDisplayStudentId')
    .textContent=savedProfile.studentId;

  document.getElementById('profileDisplayPhone')
    .textContent=savedProfile.phone;

  const photoHtml=savedProfile.photo
    ?'<img src="'+savedProfile.photo+'">'
    :'👨‍🎓';

  document.getElementById('profilePhotoView')
    .innerHTML=photoHtml;

  applySavedProfile();

  document.getElementById('profileModal')
    .classList.remove('show');

  notify(
    'Profile Updated ✓',
    'Your profile details and photo were updated successfully.',
    'success'
  );
}


/* =========================
   FORMS
========================= */

function clearReturnForm(){

  const ids=[
    'returnIssueId',
    'returnDate'
  ];

  ids.forEach(id=>{
    const el=document.getElementById(id);

    if(el)el.value='';
  });

  [
    'returnStudent',
    'returnBook',
    'returnDueDate'
  ].forEach(id=>{
    const el=document.getElementById(id);

    if(el)el.value='—';
  });

  const fine=
    document.getElementById('returnFine');

  if(fine)fine.value='₹0';
}

function clearIssueForm(){

  [
    'issueStudent',
    'issueBook'
  ].forEach(id=>{
    const el=document.getElementById(id);

    if(el)el.value='';
  });

  const today=
    new Date().toISOString().slice(0,10);

  const issue=
    document.getElementById('issueDate');

  const due=
    document.getElementById('dueDate');

  if(issue)issue.value=today;

  if(due){

    const d=new Date();

    d.setDate(d.getDate()+7);

    due.value=
      d.toISOString().slice(0,10);
  }

  const summary=
    document.getElementById('issueSummary');

  if(summary){
    summary.style.display='none';
    summary.innerHTML='';
  }

  const preview=
    document.getElementById('newIssueIdPreview');

  if(preview){
    preview.textContent=nextPreviewId();
  }
}

function resetBookForm(){

  [
    'bookTitle',
    'bookAuthor',
    'bookIsbn'
  ].forEach(id=>{
    const el=document.getElementById(id);

    if(el)el.value='';
  });

  const qty=
    document.getElementById('bookQty');

  if(qty)qty.value=1;

  const cat=
    document.getElementById('bookCategory');

  if(cat)cat.selectedIndex=0;
}

function resetStudentForm(){

  [
    'studentName',
    'studentEmail',
    'studentPhone',
    'studentId'
  ].forEach(id=>{
    const el=document.getElementById(id);

    if(el)el.value='';
  });

  const sub=
    document.getElementById('studentSubscription');

  if(sub)sub.selectedIndex=0;
}


/* =========================
   SUBSCRIPTIONS
========================= */

const subscriptionMembers=[
  {
    name:'Rahul Kumar',
    email:'rahul@gmail.com',
    plan:'Annual',
    fee:4000,
    expiry:'30-09-2026'
  },
  {
    name:'Priya Singh',
    email:'priya@gmail.com',
    plan:'Quarterly',
    fee:1200,
    expiry:'15-10-2026'
  },
  {
    name:'Aman Verma',
    email:'aman@gmail.com',
    plan:'Monthly',
    fee:500,
    expiry:'28-09-2026'
  },
  {
    name:'Neha Sharma',
    email:'neha@gmail.com',
    plan:'Annual',
    fee:4000,
    expiry:'02-11-2026'
  }
];

let selectedPayment={
  plan:'Monthly',
  fee:500
};

function openActiveSubscriptions() {

    const list = document.getElementById('activeSubscriptionList');

    list.innerHTML = subscriptionMembers.map((m, i) => `
        <div class="sub-member">
            <div class="sub-member-main">
                <div class="sub-avatar">${m.name.charAt(0)}</div>

                <div>
                    <h4>${m.name}</h4>
                    <small>${m.email} • ${m.plan} Plan</small>
                </div>
            </div>

            <div class="sub-member-right">
                <strong>₹${m.fee}</strong>
                <small>Active until ${m.expiry}</small>
            </div>
        </div>
    `).join('');

    const count = document.getElementById('activeSubCount');

    if (count) {
        count.textContent = subscriptionMembers.length;
    }

    const modal = document.getElementById('activeSubscriptionsModal');

    if (modal) {
        modal.classList.add('show');
    }
}


// CLOSE ACTIVE SUBSCRIPTION MODAL
function closeActiveSubscriptions() {

    const modal = document.getElementById('activeSubscriptionsModal');

    if (!modal) return;

    modal.classList.remove('show');
    modal.style.removeProperty('display');
}

function openStudentPlans(){
  document.getElementById('studentPlansModal')
    .classList.add('show');
}

function startPayment(plan,fee){

  selectedPayment={
    plan,
    fee
  };

  document.getElementById('paymentPlan')
    .textContent=
    plan+' Subscription';

  document.getElementById('paymentAmount')
    .textContent=
    '₹'+fee.toLocaleString('en-IN');

  document.getElementById('studentPlansModal')
    .classList.remove('show');

  document.getElementById('paymentModal')
    .classList.add('show');
}

function closePaymentModal(){
  document.getElementById('paymentModal')
    .classList.remove('show');
}

function closeStudentPlansModal(){
  document.getElementById('studentPlansModal')
    .classList.remove('show');
}

function closeActiveSubscriptionsModal(){
  document.getElementById('activeSubscriptionsModal')
    .classList.remove('show');
}


/* =========================================================
   FINAL DATABASE INTEGRATION
   - Students
   - Books
   - Issue / Return
   - Subscriptions
   - Payments
   - Login / Profile
   Existing V9 UI is preserved.
========================================================= */

const API = {
  books:'/api/books',
  students:'/api/students',
  issues:'/api/issues',
  returns:'/api/returns',
  subscriptions:'/api/subscriptions',
  payments:'/api/payments',
  users:'/api/users'
};

function esc(v){
  return String(v ?? '').replace(
    /[&<>"']/g,
    c=>({
      '&':'&amp;',
      '<':'&lt;',
      '>':'&gt;',
      '"':'&quot;',
      "'":'&#39;'
    }[c])
  );
}

async function apiJson(url,options={}){
  const response=await fetch(url,{
    ...options,
    headers:{
      ...(options.body
        ? {'Content-Type':'application/json'}
        : {}),
      ...(options.headers||{})
    }
  });

  const text=await response.text();

  let data=null;

  try{
    data=text?JSON.parse(text):null;
  }catch{
    data=text;
  }

  if(!response.ok){

    const message=
      typeof data==='string'&&data
        ?data
        :(data?.message||data?.detail||`HTTP ${response.status}`);

    throw new Error(message);
  }

  return data;
}

function notify(title,message,type='info'){
  const toastWrap=document.getElementById('toastWrap');
  if(!toastWrap){
    console.error('Notification container is unavailable:',title,message);
    return;
  }

  const toast=document.createElement('div');
  const tone=type==='success'||type==='error'?type:'';
  toast.className='toast'+(tone?' '+tone:'');
  toast.setAttribute('role',tone==='error'?'alert':'status');

  const icon=document.createElement('span');
  icon.className='toast-icon';
  icon.setAttribute('aria-hidden','true');
  icon.textContent=type==='success'?'✓':type==='error'?'!':'i';

  const content=document.createElement('div');
  const heading=document.createElement('div');
  heading.className='t-title';
  heading.textContent=String(title||'Notification');

  const detail=document.createElement('div');
  detail.className='t-msg';
  detail.textContent=String(message||'');

  content.append(heading,detail);
  toast.append(icon,content);
  toastWrap.append(toast);

  window.setTimeout(()=>{
    toast.classList.add('toast-leaving');
    window.setTimeout(()=>toast.remove(),300);
  },4500);
}


/* =========================================================
   STUDENTS
========================================================= */

let dbStudents=[];

async function loadStudentsFromDatabase(){

  try{

    const students=
      await apiJson(API.students);

    dbStudents=
      Array.isArray(students)
        ?students
        :[];

    renderStudents(dbStudents);

    populateIssueStudentOptions(dbStudents);

    populateSubscriptionStudentOptions(dbStudents);
    updateAdminSummary();
    updateStudentPortal();

  }catch(error){

    console.error(
      'Student load error:',
      error
    );

    notify(
      'Student Database Error',
      'Students could not be loaded from database.',
      'error'
    );
  }
}

async function addDemoLibraryData(){
  const button=document.getElementById('addDemoDataButton');
  if(!button||button.disabled)return;

  if(!window.confirm(
    'Add 50 fictional books and 20 fictional student profiles? Demo ISBNs will be used. No student login accounts will be created.'
  )){
    return;
  }

  button.disabled=true;
  button.textContent='Adding demo records...';

  try{
    const [existingBooks,existingStudents]=await Promise.all([
      apiJson(API.books),
      apiJson(API.students)
    ]);

    if(!Array.isArray(existingBooks)||!Array.isArray(existingStudents)){
      throw new Error('The current books or students could not be verified.');
    }

    const categories=[
      'Mathematics',
      'Science',
      'Computer Studies',
      'History',
      'Literature'
    ];
    const demoBooks=Array.from({length:50},(_,index)=>{
      const number=String(index+1).padStart(3,'0');
      const category=categories[index%categories.length];
      return {
        title:'Sample Book '+number+' - '+category,
        author:'Sample Author '+String(Math.floor(index/5)+1).padStart(2,'0'),
        category,
        isbn:'DEMO-BOOK-'+number,
        quantity:1,
        available:true
      };
    });
    const demoStudents=Array.from({length:20},(_,index)=>{
      const number=String(index+1).padStart(3,'0');
      return {
        name:'Demo Student '+String(index+1).padStart(2,'0'),
        email:'demo.student'+String(index+1).padStart(2,'0')+'@example.invalid',
        phone:'',
        studentId:'DEMO-STU-'+number,
        enrollmentNo:'DEMO-ENR-'+number,
        course:'Sample Course',
        booksIssued:0,
        subscription:'Active',
        active:true
      };
    });

    const existingIsbns=new Set(
      existingBooks.map(book=>String(book.isbn||'').trim().toLowerCase())
    );
    const existingStudentIds=new Set(
      existingStudents.map(student=>String(student.studentId||'').trim().toLowerCase())
    );
    const existingStudentEmails=new Set(
      existingStudents.map(student=>String(student.email||'').trim().toLowerCase())
    );
    let booksAdded=0;
    let studentsAdded=0;

    for(const book of demoBooks){
      const key=book.isbn.toLowerCase();
      if(existingIsbns.has(key))continue;
      await apiJson(API.books,{
        method:'POST',
        body:JSON.stringify(book)
      });
      existingIsbns.add(key);
      booksAdded++;
    }

    for(const student of demoStudents){
      const id=student.studentId.toLowerCase();
      const email=student.email.toLowerCase();
      if(existingStudentIds.has(id)||existingStudentEmails.has(email))continue;
      await apiJson(API.students,{
        method:'POST',
        body:JSON.stringify(student)
      });
      existingStudentIds.add(id);
      existingStudentEmails.add(email);
      studentsAdded++;
    }

    await Promise.all([
      loadBooksFromDatabase(),
      loadStudentsFromDatabase()
    ]);

    const message=booksAdded||studentsAdded
      ?'Added '+booksAdded+' books and '+studentsAdded+' student profiles. Existing demo records were skipped; no login accounts were created.'
      :'All demo records already exist; no duplicates were added.';
    notify('Demo data ready',message,'success');
  }catch(error){
    console.error('Demo data creation failed:',error);
    notify(
      'Demo data could not be completed',
      error.message||'Some demo records may not have been added. You can retry safely.',
      'error'
    );
  }finally{
    button.disabled=false;
    button.textContent='Add 50 Books + 20 Students';
  }
}

function updateAdminSummary(){
  const totalCopies=dbBooks.reduce(
    (total,book)=>total+Math.max(0,Number(book.quantity)||0),
    0
  );
  const counts={
    dashBooks:totalCopies,
    dashStudents:dbStudents.length,
    dashIssued:dbIssues.filter(issue=>issue.status==='Issued').length,
    dashReturned:dbIssues.filter(issue=>issue.status==='Returned').length
  };

  Object.entries(counts).forEach(([id,value])=>{
    const element=document.getElementById(id);
    if(element)element.textContent=value;
  });

  const today=new Date();
  today.setHours(0,0,0,0);
  const overdue=dbIssues.filter(issue=>
    issue.status==='Issued'&&
    issue.dueDate&&
    new Date(issue.dueDate+'T00:00:00')<today
  ).length;
  const overdueElement=document.getElementById('dashOverdue');
  if(overdueElement)overdueElement.textContent=overdue;

  const activity=document.getElementById('recentActivityBody');
  if(!activity)return;
  activity.innerHTML='';

  const recent=dbIssues.slice().reverse().slice(0,8);
  if(!recent.length){
    activity.innerHTML='<tr><td colspan="6" class="empty-state">No library activity yet.</td></tr>';
    return;
  }

  recent.forEach(issue=>{
    const row=activity.insertRow();
    const returned=issue.status==='Returned';
    row.innerHTML=
      '<td><span class="table-id">'+esc(issue.issueCode||'')+'</span></td>'+
      '<td>'+esc(issue.studentName||'')+'</td>'+
      '<td>'+esc(issue.bookTitle||'')+'</td>'+
      '<td>'+(returned?'Returned':'Issued')+'</td>'+
      '<td>'+formatDate(issue.returnDate||issue.issueDate)+'</td>'+
      '<td><span class="badge '+(returned?'status-returned':'status-issued')+'">'+
        (returned?'Returned':'Active')+
      '</span></td>';
  });
}

function renderStudentBooks(books){
  const searchBody=document.getElementById('studentBookTableBody');
  const availableBody=document.getElementById('studentAvailableBooksBody');
  const available=books.filter(book=>
    Number(book.quantity||0)>0&&book.available!==false
  );
  const availableCopies=available.reduce(
    (total,book)=>total+Number(book.quantity||0),
    0
  );
  const countElement=document.getElementById('studentAvailableBooks');
  if(countElement)countElement.textContent=availableCopies;

  if(searchBody){
    searchBody.innerHTML=books.length
      ?books.map(book=>
        '<tr><td>'+esc(book.title||'')+'</td>'+
        '<td>'+esc(book.author||'')+'</td>'+
        '<td>'+esc(book.category||'')+'</td>'+
        '<td><span class="badge '+(Number(book.quantity||0)>0?'':'red')+'">'+
          (Number(book.quantity||0)>0&&book.available!==false?'Available':'Out of stock')+
        '</span></td></tr>'
      ).join('')
      :'<tr><td colspan="4" class="empty-state">No books have been added yet.</td></tr>';
  }

  if(availableBody){
    availableBody.innerHTML=available.length
      ?available.map(book=>
        '<tr><td>'+esc(book.id)+'</td>'+
        '<td>'+esc(book.title||'')+'</td>'+
        '<td>'+esc(book.author||'')+'</td>'+
        '<td>'+esc(book.category||'')+'</td>'+
        '<td>'+Number(book.quantity||0)+'</td></tr>'
      ).join('')
      :'<tr><td colspan="5" class="empty-state">No books are currently available.</td></tr>';
  }
}

function updateStudentPortal(){
  if(typeof dbBooks==='undefined'||typeof dbIssues==='undefined')return;

  const studentId=String(savedProfile.studentId||'').trim().toLowerCase();
  const student=studentId
    ?dbStudents.find(item=>String(item.studentId||'').trim().toLowerCase()===studentId)
    :null;
  const ownIssues=studentId
    ?dbIssues.filter(issue=>String(issue.studentId||'').trim().toLowerCase()===studentId)
    :[];
  const activeIssues=ownIssues.filter(issue=>issue.status==='Issued');
  const today=new Date();
  today.setHours(0,0,0,0);
  const soon=new Date(today);
  soon.setDate(soon.getDate()+7);
  const dueSoon=activeIssues.filter(issue=>{
    if(!issue.dueDate)return false;
    const due=new Date(issue.dueDate+'T00:00:00');
    return due>=today&&due<=soon;
  }).length;

  const values={
    studentIssuedBooks:activeIssues.length,
    studentDueSoon:dueSoon,
    studentFineTotal:'₹'+ownIssues.reduce(
      (total,issue)=>total+Number(issue.fine||0),
      0
    ),
    profileBooksIssued:activeIssues.length+' Books'
  };
  Object.entries(values).forEach(([id,value])=>{
    const element=document.getElementById(id);
    if(element)element.textContent=value;
  });

  const status=document.getElementById('profileAccountStatus');
  if(status){
    status.textContent=student&&student.active!==false?'Active':'Not linked';
    status.classList.toggle('red',!student||student.active===false);
  }

  ['studentDashboardIssues','studentIssuesTableBody'].forEach(id=>{
    const body=document.getElementById(id);
    if(!body)return;
    body.innerHTML=ownIssues.length
      ?ownIssues.slice().reverse().map(issue=>
        '<tr><td>'+esc(issue.bookTitle||'')+'</td>'+
        '<td>'+formatDate(issue.issueDate)+'</td>'+
        '<td>'+formatDate(issue.dueDate)+'</td>'+
        '<td>₹'+Number(issue.fine||0)+'</td>'+
        '<td><span class="badge '+(issue.status==='Returned'?'status-returned':'status-issued')+'">'+
          esc(issue.status||'Issued')+
        '</span></td></tr>'
      ).join('')
      :'<tr><td colspan="5" class="empty-state">'+
        (student?'No book issues are linked to this student yet.':'Update your profile with a registered Student ID to see your book history.')+
      '</td></tr>';
  });
}

function renderStudents(students){

  const body=
    document.getElementById('memberTableBody');

  if(!body)return;

  body.innerHTML='';

  if(!students.length){
    body.innerHTML='<tr><td colspan="7" class="empty-state">No students have been added yet.</td></tr>';
    return;
  }

  students.forEach(student=>{

    const row=body.insertRow();

    row.dataset.studentDbId=
      student.id;

    row.dataset.studentId=
      student.studentId||'';

    row.innerHTML=
      '<td>'+esc(student.id)+'</td>'+
      '<td>'+esc(student.name)+'</td>'+
      '<td>'+esc(student.email)+'</td>'+
      '<td>'+esc(student.phone)+'</td>'+
      '<td>'+Number(student.booksIssued||0)+'</td>'+
      '<td><span class="badge">'+
        esc(student.subscription||'Active')+
      '</span></td>'+
      '<td>'+
        '<button class="action edit-action" onclick="openStudentEdit(this)">✏️ Edit</button> '+
        '<button class="action delete-action" onclick="askDelete(this,\'student\')">🗑 Delete</button>'+
      '</td>';
  });
}

function populateIssueStudentOptions(
  students=dbStudents
){

  const select=
    document.getElementById('issueStudent');

  if(!select)return;

  const current=select.value;

  select.innerHTML=
    '<option value="">Select student</option>';

  students.forEach(student=>{

    const option=
      document.createElement('option');

    option.value=
      student.studentId;

    option.textContent=
      student.name+
      ' — '+
      student.studentId;

    select.appendChild(option);
  });

  if(
    [...select.options]
      .some(o=>o.value===current)
  ){
    select.value=current;
  }
}

function populateSubscriptionStudentOptions(
  students=dbStudents
){

  const select=
    document.getElementById('subStudent');

  if(!select)return;

  const current=select.value;

  select.innerHTML=
    '<option value="">Select student</option>';

  students.forEach(student=>{

    const option=
      document.createElement('option');

    option.value=
      student.studentId;

    option.textContent=
      student.name+
      ' — '+
      student.studentId;

    select.appendChild(option);
  });

  if(
    [...select.options]
      .some(o=>o.value===current)
  ){
    select.value=current;
  }
}


/* =========================================================
   ADD STUDENT
========================================================= */

async function addStudent(){

  const name=
    document.getElementById('studentName')
      ?.value.trim();

  const email=
    document.getElementById('studentEmail')
      ?.value.trim();

  const phone=
    document.getElementById('studentPhone')
      ?.value.trim();

  const studentId=
    document.getElementById('studentId')
      ?.value.trim();

  const subscription=
    document.getElementById(
      'studentSubscription'
    )?.value||'Active';

  if(!name||!email||!phone||!studentId){

    notify(
      'Missing Information',
      'Please fill all student details.',
      'error'
    );

    return;
  }

  const payload={
    name,
    email,
    phone,
    studentId,
    subscription,
    booksIssued:0
  };

  try{

    const saved=
      await apiJson(API.students,{
        method:'POST',
        body:JSON.stringify(payload)
      });

    await loadStudentsFromDatabase();

    document.getElementById('studentModal')
      ?.classList.remove('show');

    resetStudentForm();

    notify(
      'Student Added ✓',
      (saved?.name||name)+
      ' has been saved to database.',
      'success'
    );

  }catch(error){

    console.error(
      'Student save error:',
      error
    );

    notify(
      'Add Failed',
      'Student could not be saved: '+
      error.message,
      'error'
    );
  }
}


/* =========================================================
   EDIT STUDENT
========================================================= */

function openStudentEdit(button){

  const row=button?.closest('tr');

  const modal=
    document.getElementById(
      'editStudentModal'
    );

  if(!row||!modal){

    notify(
      'Error',
      'Student row not found.',
      'error'
    );

    return;
  }

  modal.dataset.dbId=
    row.dataset.studentDbId||'';

  modal.dataset.studentId=
    row.dataset.studentId||'';

  document.getElementById(
    'editStudentName'
  ).value=
    row.cells[1]?.textContent.trim()||'';

  document.getElementById(
    'editStudentEmail'
  ).value=
    row.cells[2]?.textContent.trim()||'';

  document.getElementById(
    'editStudentPhone'
  ).value=
    row.cells[3]?.textContent.trim()||'';

  document.getElementById(
    'editStudentBooks'
  ).value=
    row.cells[4]?.textContent.trim()||'0';

  document.getElementById(
    'editStudentSub'
  ).value=
    row.cells[5]?.innerText.trim()||'Active';

  modal.classList.add('show');
}

async function saveStudentEdit(){

  const modal=
    document.getElementById(
      'editStudentModal'
    );

  const id=
    modal?.dataset.dbId;

  const name=
    document.getElementById(
      'editStudentName'
    )?.value.trim();

  const email=
    document.getElementById(
      'editStudentEmail'
    )?.value.trim();

  const phone=
    document.getElementById(
      'editStudentPhone'
    )?.value.trim();

  const booksIssued=
    Number(
      document.getElementById(
        'editStudentBooks'
      )?.value||0
    );

  const subscription=
    document.getElementById(
      'editStudentSub'
    )?.value||'Active';

  const studentId=
    modal?.dataset.studentId;

  if(!id||!name||!email||!phone){

    notify(
      'Missing Information',
      'Name, email and phone are required.',
      'error'
    );

    return;
  }

  try{

    await apiJson(
      API.students+'/'+
      encodeURIComponent(id),
      {
        method:'PUT',

        body:JSON.stringify({
          name,
          email,
          phone,
          studentId,
          booksIssued,
          subscription
        })
      }
    );

    modal.classList.remove('show');

    await loadStudentsFromDatabase();

    notify(
      'Student Updated ✓',
      name+
      ' details updated in database.',
      'success'
    );

  }catch(error){

    console.error(
      'Student update error:',
      error
    );

    notify(
      'Update Failed',
      'Student could not be updated: '+
      error.message,
      'error'
    );
  }
}

async function deleteStudentDatabaseRow(row){

  const id=
    row?.dataset.studentDbId;

  if(!id){
    throw new Error(
      'Student database ID missing.'
    );
  }

  await apiJson(
    API.students+'/'+
    encodeURIComponent(id),
    {
      method:'DELETE'
    }
  );

  row.remove();
}

/* =========================
   BOOKS
========================= */

let dbBooks=[];

async function loadBooksFromDatabase(){

  try{

    const books =
      await apiJson(API.books);

    dbBooks=Array.isArray(books)?books:[];
    renderStudentBooks(dbBooks);
    updateAdminSummary();

    const body =
      document.getElementById('bookTableBody');

    if(!body) return;

    body.innerHTML = '';

    if(!dbBooks.length){
      body.innerHTML='<tr><td colspan="7" class="empty-state">No books have been added yet.</td></tr>';
      await loadBooksForIssue();
      return;
    }

    dbBooks
      .forEach(book => {

        const row = body.insertRow();

        row.dataset.bookId =
          book.id;

        row.dataset.quantity =
          book.quantity ?? 0;

        row.innerHTML =
          '<td>'+esc(book.id)+'</td>'+
          '<td>'+esc(book.title)+'</td>'+
          '<td>'+esc(book.author)+'</td>'+
          '<td>'+esc(book.category)+'</td>'+
          '<td>'+esc(book.isbn)+'</td>'+
          '<td><span class="badge">'+
            (book.available ? 'Yes' : 'No')+
          '</span></td>'+
          '<td>'+
            '<button class="action edit-action" onclick="openBookEdit(this)">✏️ Edit</button> '+
            '<button class="action delete-action" onclick="askDelete(this,\'book\')">🗑 Delete</button>'+
          '</td>';
      });

    await loadBooksForIssue();

  }catch(error){

    console.error(
      'Book load error:',
      error
    );

    notify(
      'Database Error',
      'Books could not be loaded from database.',
      'error'
    );
  }
}


/* =========================
   ADD BOOK
========================= */

async function addBook(){

  const title =
    document.getElementById('bookTitle')
      ?.value.trim();

  const author =
    document.getElementById('bookAuthor')
      ?.value.trim();

  const isbn =
    document.getElementById('bookIsbn')
      ?.value.trim();

  const category =
    document.getElementById('bookCategory')
      ?.value || '';

  const quantity =
    Number(
      document.getElementById('bookQty')
        ?.value || 1
    );


  if(!title || !author || !isbn){

    notify(
      'Missing Information',
      'Please fill title, author and ISBN.',
      'error'
    );

    return;
  }


  if(quantity <= 0){

    notify(
      'Invalid Quantity',
      'Quantity must be greater than 0.',
      'error'
    );

    return;
  }


  try{

    const saved =
      await apiJson(API.books,{

        method:'POST',

        body:JSON.stringify({

          title,
          author,
          category,
          isbn,
          quantity,
          available:true

        })

      });


    await loadBooksFromDatabase();


    document
      .getElementById('bookModal')
      ?.classList.remove('show');


    resetBookForm();


    notify(
      'Book Added ✓',
      (saved?.title || title) +
      ' has been saved to database.',
      'success'
    );


  }catch(error){

    console.error(
      'Book save error:',
      error
    );

    notify(
      'Add Failed',
      'Book could not be saved: ' +
      error.message,
      'error'
    );
  }
}


/* =========================
   EDIT BOOK
========================= */

function openBookEdit(button){
  const row=button?.closest('tr');
  const modal=document.getElementById('editBookModal');
  const book=dbBooks.find(item=>String(item.id)===String(row?.dataset.bookId));

  if(!row||!modal||!book){
    notify('Book Not Found','Reload the book list and try again.','error');
    return;
  }

  modal.dataset.bookId=book.id;
  document.getElementById('editBookTitle').value=book.title||'';
  document.getElementById('editBookAuthor').value=book.author||'';
  document.getElementById('editBookCategory').value=book.category||'';
  document.getElementById('editBookIsbn').value=book.isbn||'';
  document.getElementById('editBookAvailable').value=book.available?'Yes':'No';
  modal.classList.add('show');
}

async function saveBookEdit(){

  const modal =
    document.getElementById(
      'editBookModal'
    );

  const bookId =
    modal?.dataset.bookId;


  if(!bookId){

    notify(
      'Error',
      'Book ID not found.',
      'error'
    );

    return;
  }


  const title =
    document.getElementById(
      'editBookTitle'
    )?.value.trim();


  const author =
    document.getElementById(
      'editBookAuthor'
    )?.value.trim();


  const category =
    document.getElementById(
      'editBookCategory'
    )?.value || '';


  const isbn =
    document.getElementById(
      'editBookIsbn'
    )?.value.trim();


  const rows =
    [
      ...document.querySelectorAll(
        '#bookTable tbody tr'
      )
    ];


  const row =
    rows.find(
      r =>
        String(r.dataset.bookId) ===
        String(bookId)
    );


  if(!row){

    notify(
      'Error',
      'Book row not found.',
      'error'
    );

    return;
  }


  if(!title || !author || !isbn){

    notify(
      'Missing Information',
      'Title, author and ISBN are required.',
      'error'
    );

    return;
  }


  const availableText =
    document.getElementById(
      'editBookAvailable'
    )?.value || 'Yes';


  try{

    await apiJson(
      API.books +
      '/' +
      encodeURIComponent(bookId),

      {

        method:'PUT',

        body:JSON.stringify({

          title,
          author,
          category,
          isbn,

          quantity:
            Number(
              row.dataset.quantity || 1
            ),

          available:
            availableText
              .toLowerCase() === 'yes'

        })

      }
    );


    modal.classList.remove('show');


    await loadBooksFromDatabase();


    notify(
      'Book Updated ✓',
      title +
      ' details updated in database.',
      'success'
    );


  }catch(error){

    console.error(
      'Book update error:',
      error
    );

    notify(
      'Update Failed',
      'Book could not be updated: ' +
      error.message,
      'error'
    );
  }
}


/* =========================
   DELETE
========================= */

function askDelete(button,type){

  deleteTargetRow =
    button?.closest('tr');


  if(!deleteTargetRow){

    notify(
      'Error',
      'Record row not found.',
      'error'
    );

    return;
  }


  const modal =
    document.getElementById(
      'deleteModal'
    );


  if(!modal) return;


  modal.dataset.type =
    type;


  const name =
    deleteTargetRow
      .cells[1]
      ?.textContent
      .trim() ||
    'this record';


  const nameEl =
    document.getElementById(
      'deleteName'
    );


  if(nameEl){
    nameEl.textContent =
      name;
  }


  modal.classList.add('show');
}


async function confirmDelete(){

  const modal =
    document.getElementById(
      'deleteModal'
    );

  const type =
    modal?.dataset.type;


  if(!deleteTargetRow){

    modal?.classList.remove('show');

    return;
  }


  try{

    /* =========================
       DELETE BOOK
    ========================= */

    if(type === 'book'){

      const id =
        deleteTargetRow.dataset.bookId;


      if(!id){
        throw new Error(
          'Book ID missing.'
        );
      }


      await apiJson(
        API.books +
        '/' +
        encodeURIComponent(id),

        {
          method:'DELETE'
        }
      );


      deleteTargetRow.remove();


      notify(
        'Book Deleted ✓',
        'Book removed from database successfully.',
        'success'
      );


    }


    /* =========================
       DELETE STUDENT
    ========================= */

    else if(type === 'student'){

      await deleteStudentDatabaseRow(
        deleteTargetRow
      );


      await loadStudentsFromDatabase();


      notify(
        'Student Deleted ✓',
        'Student removed from database successfully.',
        'success'
      );


    }


    /* =========================
       OTHER
    ========================= */

    else{

      deleteTargetRow.remove();


      notify(
        'Deleted ✓',
        'Record removed successfully.',
        'success'
      );
    }


    deleteTargetRow =
      null;


    modal?.classList.remove(
      'show'
    );


  }catch(error){

    console.error(
      'Delete error:',
      error
    );


    notify(
      'Delete Failed',
      error.message ||
      'Record could not be deleted.',
      'error'
    );
  }
}


/* =========================================================
   ISSUE BOOK
========================================================= */

let dbIssues = [];


function nextIssueCode(){

  const d =
    new Date();


  const date =
    d.getFullYear() +
    String(
      d.getMonth()+1
    ).padStart(2,'0') +
    String(
      d.getDate()
    ).padStart(2,'0');


  return (
    'ISS-' +
    date +
    '-' +
    String(
      Date.now()
    ).slice(-5)
  );
}


/* =========================
   LOAD BOOKS FOR ISSUE
========================= */

async function loadBooksForIssue(){

  const select =
    document.getElementById(
      'issueBook'
    );


  if(!select) return;


  try{

    const books =
      await apiJson(
        API.books
      );


    const current =
      select.value;


    select.innerHTML =
      '<option value="">Select available book</option>';


    (
      Array.isArray(books)
        ? books
        : []
    )

    .filter(

      book =>

        Number(
          book.quantity || 0
        ) > 0 &&

        book.available !== false

    )

    .forEach(book => {

      const option =
        document.createElement(
          'option'
        );


      option.value =
        book.id;


      option.textContent =
        book.title +
        ' — ' +
        book.author;


      select.appendChild(
        option
      );

    });


    if(
      [...select.options]
        .some(
          o =>
            o.value === current
        )
    ){

      select.value =
        current;
    }


  }catch(error){

    console.error(
      'Issue book load error:',
      error
    );
  }
}


/* =========================
   ISSUE BOOK
========================= */

async function issueBook(){

  const studentId =
    document.getElementById(
      'issueStudent'
    )?.value;


  const bookId =
    document.getElementById(
      'issueBook'
    )?.value;


  const issueDate =
    document.getElementById(
      'issueDate'
    )?.value;


  const dueDate =
    document.getElementById(
      'dueDate'
    )?.value;


  if(
    !studentId ||
    !bookId ||
    !issueDate ||
    !dueDate
  ){

    notify(
      'Incomplete Issue',
      'Please select student, book, issue date and due date.',
      'error'
    );

    return;
  }


  if(
    new Date(dueDate) <
    new Date(issueDate)
  ){

    notify(
      'Invalid Date',
      'Due date cannot be before issue date.',
      'error'
    );

    return;
  }


  const studentOption =
    document.getElementById(
      'issueStudent'
    )?.selectedOptions[0];


  const bookOption =
    document.getElementById(
      'issueBook'
    )?.selectedOptions[0];


  const studentName =
    studentOption
      ?.textContent
      .split(' — ')[0] ||
    '';


  const bookTitle =
    bookOption
      ?.textContent
      .split(' — ')[0] ||
    '';


  const payload = {

    issueCode:
      nextIssueCode(),

    studentId,

    studentName,

    bookId:
      Number(bookId),

    bookTitle,

    issueDate,

    dueDate,

    fine:0,

    status:'Issued'

  };


  try{

    const saved =
      await apiJson(
        API.issues,
        {

          method:'POST',

          body:
            JSON.stringify(
              payload
            )

        }
      );


    const summary =
      document.getElementById(
        'issueSummary'
      );


    if(summary){

      summary.style.display =
        'block';


      summary.innerHTML =
        '✅ <b>Book issued successfully.</b> '+
        'Issue ID: <strong>'+
        esc(
          saved?.issueCode ||
          payload.issueCode
        )+
        '</strong> — saved to database.';
    }


    document.getElementById(
      'issueStudent'
    ).value='';


    document.getElementById(
      'issueBook'
    ).value='';


    await Promise.all([

      loadStudentsFromDatabase(),

      loadBooksForIssue(),

      loadIssueHistory()

    ]);


    populateReturnIds();


    notify(
      'Book Issued ✓',
      'Issue '+
      (
        saved?.issueCode ||
        payload.issueCode
      )+
      ' saved to database.',
      'success'
    );


  }catch(error){

    console.error(
      'Issue error:',
      error
    );


    notify(
      'Issue Failed',
      error.message ||
      'Book could not be issued.',
      'error'
    );
  }
}


/* =========================
   ISSUE HISTORY
========================= */

async function loadIssueHistory(){

  try{

    const issues =
      await apiJson(
        API.issues
      );


    dbIssues =
      Array.isArray(issues)
        ? issues
        : [];

    updateAdminSummary();
    updateStudentPortal();

    const body =
      document.getElementById(
        'historyTableBody'
      );


    if(body){

      body.innerHTML='';


      dbIssues
        .slice()
        .reverse()
        .forEach(issue => {

          const row =
            body.insertRow();


          row.dataset.issueCode =
            issue.issueCode || '';


          row.innerHTML =
            '<td><span class="table-id">'+
              esc(issue.issueCode)+
            '</span></td>'+

            '<td>'+
              esc(issue.studentName)+
            '</td>'+

            '<td>'+
              esc(issue.bookTitle)+
            '</td>'+

            '<td>'+
              formatDate(
                issue.issueDate
              )+
            '</td>'+

            '<td>'+
              formatDate(
                issue.dueDate
              )+
            '</td>'+

            '<td>'+
              formatDate(
                issue.returnDate || '-'
              )+
            '</td>'+

            '<td>₹'+
              Number(
                issue.fine || 0
              )+
            '</td>'+

            '<td><span class="badge '+
              (
                issue.status === 'Returned'
                  ? 'status-returned'
                  : 'status-issued'
              )+
            '">'+
              esc(
                issue.status ||
                'Issued'
              )+
            '</span></td>';

        });

    }


    populateReturnIds();


  }catch(error){

    console.error(
      'Issue history error:',
      error
    );


    notify(
      'Database Error',
      'Issue history could not be loaded.',
      'error'
    );
  }
}


/* =========================
   RETURN ISSUE DROPDOWN
========================= */

function populateReturnIds(){

  const select =
    document.getElementById(
      'returnIssueId'
    );


  if(!select) return;


  const current =
    select.value;


  select.innerHTML =
    '<option value="">Select Issue ID</option>';


  dbIssues

    .filter(
      issue =>
        issue.status === 'Issued'
    )

    .forEach(issue => {

      const option =
        document.createElement(
          'option'
        );


      option.value =
        issue.issueCode;


      option.textContent =
        issue.issueCode +
        ' — ' +
        issue.studentName +
        ' / ' +
        issue.bookTitle;


      select.appendChild(
        option
      );

    });


  if(
    [...select.options]
      .some(
        o =>
          o.value === current
      )
  ){

    select.value =
      current;
  }
}


/* =========================
   RETURN DETAILS
========================= */

function loadReturnDetails(){

  const code =
    document.getElementById(
      'returnIssueId'
    )?.value;


  const issue =
    dbIssues.find(
      x =>
        x.issueCode === code
    );


  const student =
    document.getElementById(
      'returnStudent'
    );


  const book =
    document.getElementById(
      'returnBook'
    );


  const due =
    document.getElementById(
      'returnDueDate'
    );


  const fine =
    document.getElementById(
      'returnFine'
    );


  if(student){

    student.value =
      issue
        ? issue.studentName
        : '—';
  }


  if(book){

    book.value =
      issue
        ? issue.bookTitle
        : '—';
  }


  if(due){

    due.value =
      issue
        ? formatDate(
            issue.dueDate
          )
        : '—';
  }


  if(fine){

    fine.value =
      '₹0';
  }


  calculateFine();
}


/* =========================
   CALCULATE FINE
========================= */

function calculateFine(){

  const code =
    document.getElementById(
      'returnIssueId'
    )?.value;


  const returnDate =
    document.getElementById(
      'returnDate'
    )?.value;


  const issue =
    dbIssues.find(
      x =>
        x.issueCode === code
    );


  const fineEl =
    document.getElementById(
      'returnFine'
    );


  if(!issue || !returnDate){

    if(fineEl){
      fineEl.value='₹0';
    }

    return;
  }


  const days =
    Math.max(

      0,

      Math.ceil(

        (
          new Date(returnDate) -
          new Date(issue.dueDate)
        ) / 86400000

      )

    );


  if(fineEl){

    fineEl.value =
      '₹' +
      (days * 10);
  }
}


/* =========================
   RETURN BOOK
========================= */

async function returnBook(){

  const code =
    document.getElementById(
      'returnIssueId'
    )?.value;


  const returnDate =
    document.getElementById(
      'returnDate'
    )?.value;


  if(!code){

    notify(
      'Select Issue ID',
      'Please select an Issue ID.',
      'error'
    );

    return;
  }


  if(!returnDate){

    notify(
      'Return Date Required',
      'Please select the return date.',
      'error'
    );

    return;
  }


  try{

    const saved =
      await apiJson(

        API.issues +
        '/' +
        encodeURIComponent(
          code
        ) +
        '/return',

        {

          method:'PUT',

          body:
            JSON.stringify({
              returnDate
            })

        }

      );


    await Promise.all([

      loadIssueHistory(),

      loadStudentsFromDatabase(),

      loadBooksForIssue()

    ]);


    document.getElementById(
      'returnIssueId'
    ).value='';


    loadReturnDetails();


    const dateEl =
      document.getElementById(
        'returnDate'
      );


    if(dateEl){
      dateEl.value='';
    }


    notify(
      'Book Returned ✓',

      (
        saved?.bookTitle ||
        'Book'
      )+
      ' returned. Fine: ₹'+
      Number(
        saved?.fine || 0
      ),

      'success'
    );


  }catch(error){

    console.error(
      'Return error:',
      error
    );


    notify(
      'Return Failed',
      error.message ||
      'Book return could not be saved.',
      'error'
    );
  }
}

/* =========================================================
   SUBSCRIPTIONS — DATABASE
========================================================= */

async function saveSubscription(){

  const studentId =
    document.getElementById('subStudent')?.value;

  const plan =
    document.getElementById('subPlan')?.value;

  const fee =
    Number(
      document.getElementById('subFee')?.value || 0
    );

  const paymentStatus =
    document.getElementById('subPaymentStatus')?.value ||
    'Pending';

  const startDate =
    document.getElementById('subStart')?.value;

  const expiryDate =
    document.getElementById('subExpiry')?.value;


  if(
    !studentId ||
    !startDate ||
    !expiryDate ||
    fee <= 0
  ){

    notify(
      'Missing Information',
      'Please select student, dates and valid fee.',
      'error'
    );

    return;
  }


  const selected =
    document.getElementById('subStudent')
      ?.selectedOptions[0];


  const studentName =
    selected?.textContent
      ?.split(' — ')[0] ||
    '';


  const payload = {

    studentId,

    studentName,

    plan,

    fee,

    paymentStatus,

    startDate,

    expiryDate

  };


  try{

    const saved =
      await apiJson(
        API.subscriptions,
        {

          method:'POST',

          body:
            JSON.stringify(payload)

        }
      );


    document
      .getElementById(
        'subscriptionModal'
      )
      ?.classList.remove('show');


    await loadStudentsFromDatabase();
    await loadActiveSubscriptionCount();


    notify(
      'Subscription Saved ✓',

      studentName +
      ' subscription saved to database.',

      'success'
    );


  }catch(error){

    console.error(
      'Subscription save error:',
      error
    );


    notify(
      'Subscription Failed',

      'Subscription could not be saved: '+
      error.message,

      'error'
    );
  }
}


/* =========================================================
   ACTIVE SUBSCRIPTIONS — DATABASE
========================================================= */

function isSubscriptionActive(subscription){
  const today=new Date().toISOString().slice(0,10);
  return String(subscription.paymentStatus||'').toLowerCase()==='paid'
    &&(!subscription.startDate||subscription.startDate<=today)
    &&Boolean(subscription.expiryDate)
    &&subscription.expiryDate>=today;
}

function renderActiveSubscriptionCount(subscriptions){
  const count=subscriptions.filter(isSubscriptionActive).length;
  const countElement=document.getElementById('activeSubCount');
  const summaryElement=document.getElementById('activePlanSummary');
  if(countElement)countElement.textContent=count;
  if(summaryElement)summaryElement.textContent=count+' Active Plans →';

  const studentSubscription=document.getElementById('studentSubSummary');
  if(studentSubscription){
    const currentId=String(savedProfile.studentId||'').trim().toLowerCase();
    const activeForStudent=subscriptions.find(item=>
      isSubscriptionActive(item)&&
      String(item.studentId||'').trim().toLowerCase()===currentId
    );
    const pendingForStudent=subscriptions.find(item=>
      String(item.studentId||'').trim().toLowerCase()===currentId&&
      String(item.paymentStatus||'').toLowerCase()==='pending'
    );
    studentSubscription.textContent=activeForStudent
      ?activeForStudent.plan+' plan active until '+formatDate(activeForStudent.expiryDate)+'.'
      :pendingForStudent
        ?pendingForStudent.plan+' plan request is awaiting library staff approval.'
        :'No active subscription. You can request a plan for library staff to review.';
  }
}

async function loadActiveSubscriptionCount(){
  try{
    const subscriptions=await apiJson(API.subscriptions);
    renderActiveSubscriptionCount(Array.isArray(subscriptions)?subscriptions:[]);
  }catch(error){
    console.error('Subscription summary load error:',error);
    notify('Subscription Data Error','Subscription status could not be loaded.','error');
  }
}

async function openActiveSubscriptions(){

  try{

    const list =
      await apiJson(
        API.subscriptions
      );


    const box =
      document.getElementById(
        'activeSubscriptionList'
      );


    if(!box) return;


    const subscriptions =
      (Array.isArray(list)?list:[])
        .filter(isSubscriptionActive);
    renderActiveSubscriptionCount(Array.isArray(list)?list:[]);


    box.innerHTML =
      subscriptions
        .map(m =>

          '<div class="sub-member">'+

            '<div class="sub-member-main">'+

              '<div class="sub-avatar">'+
                esc(
                  (m.studentName || 'S')
                    .charAt(0)
                )+
              '</div>'+

              '<div>'+
                '<h4>'+
                  esc(
                    m.studentName ||
                    'Student'
                  )+
                '</h4>'+

                '<small>'+
                  esc(
                    m.studentId ||
                    ''
                  )+
                  ' • '+
                  esc(
                    m.plan ||
                    ''
                  )+
                  ' Plan'+
                '</small>'+

              '</div>'+

            '</div>'+

            '<div class="sub-member-right">'+

              '<strong>₹'+
                Number(
                  m.fee || 0
                ).toLocaleString('en-IN')+
              '</strong>'+

              '<small>'+
                'Valid until '+
                formatDate(
                  m.expiryDate
                )+
              '</small>'+

            '</div>'+

          '</div>'

        )
        .join('') ||

      '<p>No active subscriptions found.</p>';


    document
      .getElementById(
        'activeSubscriptionsModal'
      )
      ?.style.removeProperty('display');

    document
      .getElementById(
        'activeSubscriptionsModal'
      )
      ?.classList.add('show');


  }catch(error){

    console.error(
      'Subscription load error:',
      error
    );


    notify(
      'Database Error',
      'Subscriptions could not be loaded.',
      'error'
    );
  }
}


/* =========================================================
   PAYMENT — DATABASE
========================================================= */

async function submitSubscriptionRequest(){

  const studentId =
    savedProfile?.studentId || '';


  if(!studentId){

    notify(
      'Student ID Missing',
      'Please save the student profile first.',
      'error'
    );

    return;
  }


  if(!selectedPayment){

    notify(
      'Payment Error',
      'Please select a subscription plan.',
      'error'
    );

    return;
  }


  try{

    /* =========================
       PAYMENT RECORD
    ========================= */

    const paymentPayload = {

      studentId,

      plan:
        selectedPayment.plan,

      amount:
        selectedPayment.fee,

      method:
        'Awaiting library confirmation',

      status:'Pending'

    };


    await apiJson(
      API.payments,
      {

        method:'POST',

        body:
          JSON.stringify(
            paymentPayload
          )

      }
    );


    /* =========================
       SUBSCRIPTION
    ========================= */

    const today =
      new Date();


    const expiry =
      new Date(today);


    if(
      selectedPayment.plan ===
      'Annual'
    ){

      expiry.setDate(
        expiry.getDate()+365
      );

    }
    else if(
      selectedPayment.plan ===
      'Quarterly'
    ){

      expiry.setDate(
        expiry.getDate()+90
      );

    }
    else{

      expiry.setDate(
        expiry.getDate()+30
      );
    }


    const subscriptionPayload = {

      studentId,

      studentName:
        savedProfile.name,

      plan:
        selectedPayment.plan,

      fee:
        selectedPayment.fee,

      paymentStatus:
        'Pending',

      startDate:
        today
          .toISOString()
          .slice(0,10),

      expiryDate:
        expiry
          .toISOString()
          .slice(0,10)

    };


    await apiJson(
      API.subscriptions,
      {

        method:'POST',

        body:
          JSON.stringify(
            subscriptionPayload
          )

      }
    );


    document
      .getElementById(
        'paymentModal'
      )
      ?.classList.remove('show');


    const summary =
      document.getElementById(
        'studentSubSummary'
      );


    if(summary){

      summary.textContent =
        selectedPayment.plan+
        ' Plan request • ₹'+
        selectedPayment.fee
          .toLocaleString('en-IN')+
        ' • Pending library staff approval. Validity starts after approval.';
    }


    await loadStudentsFromDatabase();


    notify(
      'Request Submitted ✓',

      'Your subscription request is pending. No payment has been processed.',

      'success'
    );


  }catch(error){

    console.error(
      'Payment error:',
      error
    );


    notify(
      'Payment Failed',

      'Payment record could not be saved: '+
      error.message,

      'error'
    );
  }
}


/* =========================================================
   PAYMENT HISTORY
========================================================= */

async function loadPaymentHistory(){

  try{

    const payments =
      await apiJson(
        API.payments
      );


    const list =
      Array.isArray(payments)
        ? payments
        : [];


    const body =
      document.getElementById(
        'paymentTableBody'
      );


    if(!body) return;


    body.innerHTML='';


    list
      .slice()
      .reverse()
      .forEach(payment => {

        const row =
          body.insertRow();


        row.innerHTML =

          '<td>'+
            esc(payment.id)+
          '</td>'+

          '<td>'+
            esc(payment.studentId)+
          '</td>'+

          '<td>'+
            esc(payment.plan)+
          '</td>'+

          '<td>₹'+
            Number(
              payment.amount || 0
            ).toLocaleString('en-IN')+
          '</td>'+

          '<td>'+
            esc(payment.method)+
          '</td>'+

          '<td>'+
            esc(payment.status)+
          '</td>';

      });


  }catch(error){

    console.error(
      'Payment history error:',
      error
    );
  }
}


/* =========================================================
   USER LOGIN — DATABASE
========================================================= */

function openRegistrationModal(){
  const loginUsername=document.getElementById('loginUser')?.value.trim();
  const email=document.getElementById('registerEmail');
  if(email&&!email.value&&loginUsername?.includes('@'))email.value=loginUsername;
  const modal=document.getElementById('registerModal');
  modal?.classList.add('show');
  modal?.querySelector('input')?.focus();
}

function openPasswordChangeModal(){
  const loginUsername=document.getElementById('loginUser')?.value.trim();
  const username=document.getElementById('changePasswordUsername');
  if(username&&!username.value)username.value=loginUsername||'';
  const modal=document.getElementById('passwordChangeModal');
  modal?.classList.add('show');
  modal?.querySelector('input')?.focus();
}

document.addEventListener('keydown',function(event){
  if(event.key==='Escape'){
    const openModal=document.querySelector('.auth-modal-backdrop.show');
    if(openModal)closeSimpleModal(openModal.id);
  }
});

function isValidPasswordLength(password){
  return password.length>=8&&new TextEncoder().encode(password).length<=72;
}

async function registerStudent(){
  const fullName=document.getElementById('registerName')?.value.trim();
  const email=document.getElementById('registerEmail')?.value.trim();
  const phone=document.getElementById('registerPhone')?.value.trim();
  const password=document.getElementById('registerPassword')?.value||'';
  const confirmation=document.getElementById('registerPasswordConfirm')?.value||'';
  const button=document.getElementById('registerButton');

  if(!fullName||!email||!isValidPasswordLength(password)){
    notify('Check Your Details','Enter your name, a valid email and a password of at least 8 characters and at most 72 UTF-8 bytes.','error');
    return;
  }
  if(password!==confirmation){
    notify('Passwords Do Not Match','Re-enter the same password in both fields.','error');
    return;
  }

  if(button)button.disabled=true;
  try{
    const account=await apiJson(API.users+'/register',{
      method:'POST',
      body:JSON.stringify({fullName,email,phone,password})
    });

    document.getElementById('loginUser').value=account.username;
    document.getElementById('role').value='student';
    document.getElementById('loginPass').value='';
    document.getElementById('registerPassword').value='';
    document.getElementById('registerPasswordConfirm').value='';
    closeSimpleModal('registerModal');
    notify(
      'Account Created',
      'Login ID: '+account.username+' • Student ID: '+account.studentId,
      'success'
    );
  }catch(error){
    console.error('Student registration error:',error);
    notify('Registration Failed',error.message||'Your account could not be created.','error');
  }finally{
    if(button)button.disabled=false;
  }
}

async function changePassword(){
  const username=document.getElementById('changePasswordUsername')?.value.trim();
  const currentPassword=document.getElementById('currentPassword')?.value||'';
  const newPassword=document.getElementById('newPassword')?.value||'';
  const confirmation=document.getElementById('newPasswordConfirm')?.value||'';
  const button=document.getElementById('changePasswordButton');

  if(!username||!currentPassword||!isValidPasswordLength(newPassword)){
    notify('Check Your Details','Enter your login ID, current password and a new password of at least 8 characters and at most 72 UTF-8 bytes.','error');
    return;
  }
  if(newPassword!==confirmation){
    notify('Passwords Do Not Match','Confirm the new password correctly.','error');
    return;
  }

  if(button)button.disabled=true;
  try{
    const result=await apiJson(API.users+'/change-password',{
      method:'POST',
      body:JSON.stringify({username,currentPassword,newPassword})
    });
    if(!result?.success){
      notify('Password Not Changed','Login ID or current password is incorrect.','error');
      return;
    }

    document.getElementById('loginUser').value=username;
    document.getElementById('loginPass').value='';
    document.getElementById('currentPassword').value='';
    document.getElementById('newPassword').value='';
    document.getElementById('newPasswordConfirm').value='';
    closeSimpleModal('passwordChangeModal');
    notify('Password Updated','Sign in using your new password.','success');
  }catch(error){
    console.error('Password change error:',error);
    notify('Password Change Failed',error.message||'Your password could not be changed.','error');
  }finally{
    if(button)button.disabled=false;
  }
}

async function login(){

  const role =
    document.getElementById('role')?.value;

  const username =
    document.getElementById('loginUser')
      ?.value.trim();

  const password =
    document.getElementById('loginPass')
      ?.value;


  if(!username || !password){

    notify(
      'Login Required',
      'Enter username and password.',
      'error'
    );

    return;
  }

  const loginButton=document.getElementById('loginButton');
  if(loginButton){
    loginButton.disabled=true;
    loginButton.setAttribute('aria-busy','true');
  }

  try{

    const data =
      await apiJson(
        API.users + '/login',
        {
          method:'POST',

          body:JSON.stringify({
            username,
            password,
            role
          })
        }
      );


    if(!data || !data.success){

      if(data?.role&&role&&data.role.toLowerCase()!==role.toLowerCase()){
        notify(
          'Role Mismatch',
          'This account is registered as '+data.role+'.',
          'error'
        );
      }else{
        notify(
          'Login Failed',
          'Invalid username or password.',
          'error'
        );
      }

      return;
    }


    /* =========================
       ROLE CHECK
       ADMIN == admin
       STUDENT == student
    ========================= */

    if(
      data.role &&
      role &&
      data.role.toLowerCase() !==
      role.toLowerCase()
    ){
      await apiJson(API.users+'/logout',{method:'POST'});

      notify(
        'Role Mismatch',
        'This account is registered as ' +
        data.role + '.',
        'error'
      );

      return;
    }


    /* =========================
       HIDE LOGIN
    ========================= */

    document
      .getElementById('login')
      ?.classList.add('hidden');


    /* =========================
       SHOW DASHBOARD
    ========================= */

    const normalizedRole =
      (data.role || role).toLowerCase();

    try{
      if(document.getElementById('rememberLogin')?.checked){
        localStorage.setItem('libraryRememberedUsername',username);
      }else{
        localStorage.removeItem('libraryRememberedUsername');
      }
    }catch(error){
      console.warn('Could not save remembered username:',error);
    }


    const target =
      normalizedRole === 'admin'
        ? 'adminApp'
        : 'studentApp';


    document
      .getElementById(target)
      ?.classList.remove('hidden');


    /* =========================
       LOAD DATA
    ========================= */

    if(normalizedRole === 'student'){

      loadSavedProfile(username);

      await loadStudentsFromDatabase();
      const linkedStudent=data.studentId
        ?dbStudents.find(student=>String(student.studentId)===String(data.studentId))
        :dbStudents.find(student=>
          String(student.email||'').toLowerCase()===String(username).toLowerCase()
        );
      if(linkedStudent){
        savedProfile={
          ...savedProfile,
          name:linkedStudent.name||savedProfile.name,
          email:linkedStudent.email||savedProfile.email,
          studentId:linkedStudent.studentId||savedProfile.studentId,
          phone:linkedStudent.phone||''
        };
        applySavedProfile();
      }
      await loadBooksFromDatabase();
      await loadIssueHistory();
      updateStudentPortal();
      await loadActiveSubscriptionCount();

    }


    if(normalizedRole === 'admin'){

      await loadStudentsFromDatabase();

      await loadBooksFromDatabase();

      await loadIssueHistory();

      await loadPaymentHistory();
      await loadActiveSubscriptionCount();

    }


    notify(
      'Welcome 👋',
      'Login successful.',
      'success'
    );


  }catch(error){

    console.error(
      'Login error:',
      error
    );


    notify(
      'Login Error',
      'Could not connect to login API: ' +
      error.message,
      'error'
    );
  }finally{
    if(loginButton){
      loginButton.disabled=false;
      loginButton.removeAttribute('aria-busy');
    }
  }
}

/* =========================================================
   PROFILE — DATABASE
========================================================= */

async function saveProfile(){

  const name =
    document.getElementById(
      'modalName'
    )?.value.trim();


  const email =
    document.getElementById(
      'modalEmail'
    )?.value.trim();


  const phone =
    document.getElementById(
      'modalPhone'
    )?.value.trim();


  const studentId =
    document.getElementById(
      'modalStudentId'
    )?.value.trim();


  if(
    !name ||
    !email ||
    !phone ||
    !studentId
  ){

    notify(
      'Missing Information',
      'Please fill all required profile fields.',
      'error'
    );

    return;
  }


  const photo =
    document.getElementById(
      'uploadPreview'
    )?.dataset.photo ||
    savedProfile.photo ||
    '';


  try{

    const students =
      await apiJson(
        API.students
      );


    const student =
      students.find(
        s =>
          s.studentId ===
          studentId
      );


    if(student){

      await apiJson(
        API.students+'/'+
        encodeURIComponent(
          student.id
        ),
        {

          method:'PUT',

          body:
            JSON.stringify({

              name,

              email,

              phone,

              studentId,

              booksIssued:
                student.booksIssued || 0,

              subscription:
                student.subscription ||
                'Active'

            })

        }
      );

    }
    else{

      await apiJson(
        API.students,
        {

          method:'POST',

          body:
            JSON.stringify({

              name,

              email,

              phone,

              studentId,

              booksIssued:0,

              subscription:'Active'

            })

        }
      );
    }


    savedProfile = {

      name,

      email,

      studentId,

      phone,

      photo

    };


    try{

      localStorage.setItem(
        profileStorageKey,
        JSON.stringify(
          savedProfile
        )
      );

    }catch(e){}


    applySavedProfile();


    document
      .getElementById(
        'profileModal'
      )
      ?.classList.remove('show');


    await loadStudentsFromDatabase();
    await loadActiveSubscriptionCount();


    notify(
      'Profile Updated ✓',

      'Profile details saved to database.',

      'success'
    );


  }catch(error){

    console.error(
      'Profile save error:',
      error
    );


    notify(
      'Profile Update Failed',

      'Profile could not be saved: '+
      error.message,

      'error'
    );
  }
}


/* =========================================================
   DATE HELPER
========================================================= */

function formatDate(value){

  if(
    !value ||
    value === '-' ||
    value === '—'
  ){

    return value || '—';
  }


  const date =
    new Date(value);


  if(
    Number.isNaN(
      date.getTime()
    )
  ){

    return value;
  }


  return date.toLocaleDateString(
    'en-GB'
  );
}


/* =========================================================
   ISSUE ID PREVIEW
========================================================= */

function nextPreviewId(){

  const d =
    new Date();


  return 'ISS-' +
    d.getFullYear() +
    String(
      d.getMonth()+1
    ).padStart(2,'0') +
    String(
      d.getDate()
    ).padStart(2,'0') +
    '-XXXXX';
}


/* =========================================================
   GLOBAL DELETE VARIABLE
========================================================= */

let deleteTargetRow = null;


/* =========================================================
   INITIALIZATION
========================================================= */

document.addEventListener(
  'DOMContentLoaded',
  async () => {

    try{

      loadSavedProfile();

      try{
        const rememberedUsername=localStorage.getItem('libraryRememberedUsername');
        if(rememberedUsername){
          const usernameInput=document.getElementById('loginUser');
          const rememberCheckbox=document.getElementById('rememberLogin');
          if(usernameInput)usernameInput.value=rememberedUsername;
          if(rememberCheckbox)rememberCheckbox.checked=true;
        }
      }catch(error){
        console.warn('Could not restore remembered username:',error);
      }

      const today =
        new Date()
          .toISOString()
          .slice(0,10);


      const issueDate =
        document.getElementById(
          'issueDate'
        );


      if(
        issueDate &&
        !issueDate.value
      ){

        issueDate.value =
          today;
      }


      const dueDate =
        document.getElementById(
          'dueDate'
        );


      if(
        dueDate &&
        !dueDate.value
      ){

        const d =
          new Date();


        d.setDate(
          d.getDate()+7
        );


        dueDate.value =
          d.toISOString()
            .slice(0,10);
      }


      const returnDate =
        document.getElementById(
          'returnDate'
        );


      if(
        returnDate &&
        !returnDate.value
      ){

        returnDate.value =
          today;
      }


      /* =========================
         EVENTS
      ========================= */

      document
        .getElementById(
          'returnIssueId'
        )
        ?.addEventListener(
          'change',
          loadReturnDetails
        );


      document
        .getElementById(
          'returnDate'
        )
        ?.addEventListener(
          'change',
          calculateFine
        );


      document
        .getElementById(
          'issueStudent'
        )
        ?.addEventListener(
          'change',
          updateIssueSummary
        );


      document
        .getElementById(
          'issueBook'
        )
        ?.addEventListener(
          'change',
          updateIssueSummary
        );


    }catch(error){

      console.error(
        'Application initialization error:',
        error
      );
    }

  }
);


/* =========================================================
   ISSUE SUMMARY
========================================================= */

function updateIssueSummary(){

  const student =
    document.getElementById(
      'issueStudent'
    )?.selectedOptions[0];


  const book =
    document.getElementById(
      'issueBook'
    )?.selectedOptions[0];


  const summary =
    document.getElementById(
      'issueSummary'
    );


  if(
    !summary ||
    !student ||
    !book ||
    !student.value ||
    !book.value
  ){

    if(summary){
      summary.style.display='none';
    }

    return;
  }


  summary.style.display='block';


  summary.innerHTML =

    '<strong>Issue Summary</strong><br>'+
    'Student: '+
    esc(
      student.textContent
    )+
    '<br>'+
    'Book: '+
    esc(
      book.textContent
    )+
    '<br>'+
    'Issue ID: '+
    '<strong>'+
      nextPreviewId()+
    '</strong>';
}


/* =========================================================
   MODAL CLOSE HELPERS
========================================================= */

function closeModal(id){

  const modal =
    document.getElementById(id);

  if(modal){
    modal.classList.remove('show');
  }
}

function closeSimpleModal(id,event){
  const modal=document.getElementById(id);
  if(!modal||(event&&event.target!==modal))return;
  modal.classList.remove('show');
  modal.style.removeProperty('display');
}


/* =========================================================
   FINAL DATABASE REFRESH
========================================================= */

async function refreshAllDatabaseData(){

  try{

    await loadStudentsFromDatabase();

    await loadBooksFromDatabase();

    await loadIssueHistory();

    await loadPaymentHistory();
    await loadActiveSubscriptionCount();

    notify(
      'Data Refreshed ✓',
      'Latest database data loaded.',
      'success'
    );

  }catch(error){

    console.error(
      'Refresh error:',
      error
    );

    notify(
      'Refresh Failed',
      'Could not refresh database data.',
      'error'
    );
  }
}

/* =========================================================
   FINAL MODAL FIX
   Fixes:
   - Add Student button
   - Add Book button
   - Active Subscription close
   - Other modal close buttons
========================================================= */


/* =========================
   OPEN STUDENT MODAL
========================= */

function openStudentModal(){

    const modal =
        document.getElementById('studentModal');

    if(!modal){

        console.error(
            'studentModal not found'
        );

        return;
    }

    function openSubscriptionModal(){
      const modal=document.getElementById('subscriptionModal');
      if(!modal){
        notify('Unable to Open','Subscription form is unavailable.','error');
        return;
      }

      populateSubscriptionStudentOptions();
      const start=document.getElementById('subStart');
      if(start&&!start.value)start.value=new Date().toISOString().slice(0,10);
      updatePlanFee();
      updateSubscriptionSummary();
      modal.classList.add('show');
    }

    function updatePlanFee(){
      const plans={
        Monthly:{fee:500,days:30},
        Quarterly:{fee:1200,days:90},
        Annual:{fee:4000,days:365}
      };
      const plan=document.getElementById('subPlan')?.value||'Monthly';
      const details=plans[plan]||plans.Monthly;
      const fee=document.getElementById('subFee');
      if(fee)fee.value=details.fee;

      updateSubscriptionDates();
      updateSubscriptionSummary();
    }

    function updateSubscriptionDates(){
      const plans={
        Monthly:30,
        Quarterly:90,
        Annual:365
      };
      const plan=document.getElementById('subPlan')?.value||'Monthly';
      const days=plans[plan]||plans.Monthly;
      const start=document.getElementById('subStart')?.value;
      const expiry=document.getElementById('subExpiry');
      if(start&&expiry){
        const date=new Date(start+'T00:00:00');
        date.setDate(date.getDate()+days);
        expiry.value=date.toISOString().slice(0,10);
      }
    }

    function updateSubscriptionSummary(){
      const plan=document.getElementById('subPlan')?.value||'Monthly';
      const fee=Number(document.getElementById('subFee')?.value||0);
      const payment=document.getElementById('subPaymentStatus')?.value||'Pending';
      const planLabel=document.getElementById('planFeeLabel');
      const feeLabel=document.getElementById('planFeeDisplay');
      const paymentLabel=document.getElementById('planPaymentDisplay');
      if(planLabel)planLabel.textContent=plan;
      if(feeLabel)feeLabel.textContent='₹'+fee.toLocaleString('en-IN');
      if(paymentLabel)paymentLabel.textContent=payment;
    }

    modal.classList.add('show');

}


/* =========================
   OPEN BOOK MODAL
========================= */

function openBookModal(){

    const modal =
        document.getElementById('bookModal');

    if(!modal){

        console.error(
            'bookModal not found'
        );

        return;
    }

    modal.style.removeProperty('display');
    modal.classList.add('show');

}


/* =========================
   CLOSE ACTIVE SUBSCRIPTION
========================= */

function closeActiveSubscriptionsModal(){

    const modal =
        document.getElementById(
            'activeSubscriptionsModal'
        );

    if(modal){

        modal.classList.remove('show');

    }

}


/* =========================
   CLOSE STUDENT MODAL
========================= */

function closeStudentModal(){

    const modal =
        document.getElementById(
            'studentModal'
        );

    if(modal){

        modal.classList.remove('show');

    }

}


/* =========================
   CLOSE BOOK MODAL
========================= */

function closeBookModal() {
    const modal = document.getElementById('bookModal');

    if (modal) {
        modal.classList.remove('show');
        modal.style.removeProperty('display');
    }
}


/* =========================
   UNIVERSAL MODAL CLOSE
========================= */

function closeModal(id){

    const modal =
        document.getElementById(id);

    if(modal){

        modal.classList.remove('show');

    }

}


/* =========================
   CLOSE PAYMENT
========================= */

function closePaymentModal(){

    const modal =
        document.getElementById(
            'paymentModal'
        );

    if(modal){

        modal.classList.remove('show');

    }

}


/* =========================
   CLOSE STUDENT PLANS
========================= */

function closeStudentPlansModal(){

    const modal =
        document.getElementById(
            'studentPlansModal'
        );

    if(modal){

        modal.classList.remove('show');

    }

}


/* =========================
   CLOSE PROFILE
========================= */

function closeProfileModal(){

    const modal =
        document.getElementById(
            'profileModal'
        );

    if(modal){

        modal.classList.remove('show');

    }

}


/* =========================
   MODAL BACKDROP CLICK
========================= */

document.addEventListener(
    'click',
    function(event){

        if(
            event.target.classList &&
            event.target.classList.contains('modal')
        ){

            event.target.classList.remove('show');

        }

    }
);

/* =========================================================
   FINAL RETURN BOOK FIX
========================================================= */

async function returnBook(){

    const issueSelect =
        document.getElementById('returnIssueId');

    const dateInput =
        document.getElementById('returnDate');

    if(!issueSelect){

        notify(
            'Error',
            'Issue ID field not found.',
            'error'
        );

        return;
    }

    if(!dateInput){

        notify(
            'Error',
            'Return Date field not found.',
            'error'
        );

        return;
    }


    const issueCode =
        issueSelect.value.trim();

    const returnDate =
        dateInput.value;


    /* =========================
       VALIDATION
    ========================= */

    if(!issueCode){

        notify(
            'Select Issue ID',
            'Please select an Issue ID.',
            'error'
        );

        return;
    }


    if(!returnDate){

        notify(
            'Return Date Required',
            'Please select the return date.',
            'error'
        );

        return;
    }


    console.log(
        'Returning Issue:',
        issueCode,
        'Return Date:',
        returnDate
    );


    try{

        /* =========================
           SEND TO SPRING BOOT
        ========================= */

        const response =
            await fetch(
                '/api/issues/' +
                encodeURIComponent(issueCode) +
                '/return',
                {
                    method:'PUT',

                    headers:{
                        'Content-Type':
                            'application/json'
                    },

                    body:
                        JSON.stringify({
                            returnDate:
                                returnDate
                        })
                }
            );


        /* =========================
           READ RESPONSE
        ========================= */

        const responseText =
            await response.text();


        console.log(
            'Return API Status:',
            response.status
        );

        console.log(
            'Return API Response:',
            responseText
        );


        if(!response.ok){

            throw new Error(
                responseText ||
                'Server returned HTTP ' +
                response.status
            );
        }


        let saved = {};

        try{

            saved =
                responseText
                    ? JSON.parse(
                        responseText
                      )
                    : {};

        }catch(e){

            console.warn(
                'Response was not JSON.'
            );
        }


        /* =========================
           REFRESH DATABASE DATA
        ========================= */

        await loadIssueHistory();

        await loadStudentsFromDatabase();

        await loadBooksForIssue();


        /* =========================
           CLEAR RETURN FORM
        ========================= */

        issueSelect.value = '';

        loadReturnDetails();

        dateInput.value = '';


        const fine =
            document.getElementById(
                'returnFine'
            );

        if(fine){

            fine.value = '₹0';

        }


        /* =========================
           SUCCESS
        ========================= */

        notify(
            'Book Returned ✓',

            (
                saved.bookTitle ||
                'Book'
            ) +
            ' returned successfully.' +
            ' Fine: ₹' +
            Number(
                saved.fine || 0
            ),

            'success'
        );


    }catch(error){

        console.error(
            'RETURN BOOK ERROR:',
            error
        );


        notify(
            'Return Failed',

            error.message ||
            'Book return could not be saved.',

            'error'
        );
    }
}