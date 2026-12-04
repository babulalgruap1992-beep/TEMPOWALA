 import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
  getAuth, signInAnonymously, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  getFirestore, collection, addDoc, query, orderBy,
  onSnapshot, deleteDoc, doc, serverTimestamp, updateDoc
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCqaS8smUn-3xTdYEF5OkpE254Dq-vmryo",
  authDomain: "my-kharcha-pani-65776.firebaseapp.com",
  projectId: "my-kharcha-pani-65776",
  storageBucket: "my-kharcha-pani-65776.firebasestorage.app",
  messagingSenderId: "251452944853",
  appId: "1:251452944853:web:a80d889ad9dbcf708e4d5c"
};

const $ = id => document.getElementById(id);

const money = n => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2
}).format(n || 0);

let auth, db, currentUser;
let unsubscribe = null;
let categoryUnsubscribe = null;
let entries = [];
let categories = [];
let seedingDefaults = false;

function msg(text, error = true) {
  $("message").textContent = text;
  $("message").style.color = error ? "#b23a35" : "#14834d";
}

function localDate() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

$("date").value = localDate();
$("month").value = localDate().slice(0,7);

const app = initializeApp(firebaseConfig);
auth = getAuth(app);
db = getFirestore(app);

const defaultCategories = [
  {name:"वेतन",type:"income"},
  {name:"बिजनेस",type:"income"},
  {name:"किराया",type:"income"},
  {name:"अन्य आमदनी",type:"income"},
  {name:"खाना",type:"expense"},
  {name:"पेट्रोल",type:"expense"},
  {name:"बिजली बिल",type:"expense"},
  {name:"किराया",type:"expense"},
  {name:"अन्य खर्च",type:"expense"}
];

function categoryRef() {
  return collection(db,"users",currentUser.uid,"categories");
}

function transactionRef() {
  return collection(db,"users",currentUser.uid,"transactions");
}

// AUTOMATIC ANONYMOUS LOGIN
onAuthStateChanged(auth, async user => {
  currentUser = user;

  if (user) {
    $("app").classList.remove("hidden");
    $("login").classList.add("hidden");
    watchEntries();
    watchCategories();
  } else {
    if (unsubscribe) unsubscribe();
    if (categoryUnsubscribe) categoryUnsubscribe();

    msg("अकाउंट तैयार हो रहा है...",false);
    try {
      await signInAnonymously(auth);
    } catch(e) {
      msg("Login Error: " + e.message);
    }
  }
});

// LOAD CATEGORIES FROM CLOUD
function watchCategories() {
  if (categoryUnsubscribe) categoryUnsubscribe();

  categoryUnsubscribe = onSnapshot(categoryRef(), async snap => {
    categories = snap.docs.map(d => ({
      id:d.id,
      ...d.data()
    }));

    if (snap.empty && !seedingDefaults) {
      seedingDefaults = true;
      try {
        await Promise.all(defaultCategories.map(c =>
          addDoc(categoryRef(),c)
        ));
      } catch(e) {
        $("categoryMessage").textContent =
          "Category सेव नहीं हुई: " + e.message;
      } finally {
        seedingDefaults = false;
      }
      return;
    }

    renderCategorySelect();
    renderCategoryList();
  }, e => {
    $("categoryMessage").textContent =
      "Category लोड नहीं हुई: " + e.message;
  });
}

// CATEGORY DROPDOWN
function renderCategorySelect() {
  const type = $("type").value;
  const select = $("category");
  const oldValue = select.value;

  select.innerHTML = '<option value="">कैटेगरी चुनें</option>';

  categories
    .filter(c => c.type === type)
    .sort((a,b) => a.name.localeCompare(b.name,"hi"))
    .forEach(c => {
      const option = document.createElement("option");
      option.value = c.name;
      option.textContent = c.name;
      select.append(option);
    });

  if ([...select.options].some(o => o.value === oldValue)) {
    select.value = oldValue;
  }
}

// SHOW CATEGORY LIST
function renderCategoryList() {
  const type = $("manageCategoryType").value;
  const list = $("categoryList");
  list.innerHTML = "";

  const filtered = categories.filter(c => c.type === type);

  if (!filtered.length) {
    list.innerHTML = '<div class="muted">कोई Category नहीं है।</div>';
    return;
  }

  filtered.forEach(c => {
    const row = document.createElement("div");
    row.className = "catrow";

    const name = document.createElement("strong");
    name.textContent = c.name;

    const buttons = document.createElement("div");
    buttons.className = "catbuttons";

    const edit = document.createElement("button");
    edit.className = "edit";
    edit.textContent = "Edit";

    edit.addEventListener("click", async () => {
      const newName = prompt("नई Category का नाम लिखें:",c.name);
      if (newName === null) return;

      const cleanName = newName.trim();
      if (!cleanName) {
        alert("Category का नाम खाली नहीं हो सकता।");
        return;
      }

      const duplicate = categories.some(x =>
        x.id !== c.id &&
        x.type === c.type &&
        x.name.toLowerCase() === cleanName.toLowerCase()
      );

      if (duplicate) {
        alert("यह Category पहले से मौजूद है।");
        return;
      }

      try {
        await updateDoc(doc(db,"users",currentUser.uid,"categories",c.id), {
          name:cleanName
        });
        $("categoryMessage").textContent = "Category का नाम बदल गया।";
      } catch(e) {
        $("categoryMessage").textContent = "Edit Error: " + e.message;
      }
    });

    const del = document.createElement("button");
    del.className = "danger";
    del.textContent = "Delete";

    del.addEventListener("click", async () => {
      if (!confirm(`"${c.name}" Category हटाएँ?`)) return;

      try {
        await deleteDoc(doc(db,"users",currentUser.uid,"categories",c.id));
        $("categoryMessage").textContent = "Category हटा दी गई।";
      } catch(e) {
        $("categoryMessage").textContent = "Delete Error: " + e.message;
      }
    });

    buttons.append(edit,del);
    row.append(name,buttons);
    list.append(row);
  });
}

// ADD CATEGORY
$("addCategory").addEventListener("click",async () => {
  const name = $("newCategoryName").value.trim();
  const type = $("manageCategoryType").value;

  if (!name) {
    $("categoryMessage").textContent = "पहले Category का नाम लिखें।";
    return;
  }

  if (categories.some(c =>
    c.type === type && c.name.toLowerCase() === name.toLowerCase()
  )) {
    $("categoryMessage").textContent = "यह Category पहले से है।";
    return;
  }

  $("addCategory").disabled = true;

  try {
    await addDoc(categoryRef(),{
      name,
      type,
      createdAt:serverTimestamp()
    });

    $("newCategoryName").value = "";
    $("categoryMessage").textContent = "नई Category Cloud में सेव हो गई।";
  } catch(e) {
    $("categoryMessage").textContent = "सेव नहीं हुआ: " + e.message;
  } finally {
    $("addCategory").disabled = false;
  }
});

$("type").addEventListener("change",renderCategorySelect);
$("manageCategoryType").addEventListener("change",renderCategoryList);

// LOAD TRANSACTIONS
function watchEntries() {
  if (unsubscribe) unsubscribe();

  const q = query(transactionRef(),orderBy("date","desc"));

  unsubscribe = onSnapshot(q,snap => {
    entries = snap.docs.map(d => ({id:d.id,...d.data()}));
    render();
  },e => {
    $("saveMessage").textContent = "डेटा लोड नहीं हुआ: " + e.message;
  });
}

function filtered() {
  const m = $("month").value;
  return entries.filter(x => !m || x.date?.startsWith(m));
}

// DISPLAY TRANSACTIONS
function render() {
  const list = filtered();

  const inc = list.filter(x => x.type === "income")
    .reduce((s,x) => s + Number(x.amount),0);

  const exp = list.filter(x => x.type === "expense")
    .reduce((s,x) => s + Number(x.amount),0);

  $("incomeTotal").textContent = money(inc);
  $("expenseTotal").textContent = money(exp);
  $("balanceTotal").textContent = money(inc-exp);
  $("count").textContent = list.length + " एंट्री";

  $("transactions").innerHTML = "";

  if (!list.length) {
    $("transactions").innerHTML =
      '<div class="muted">इस महीने कोई एंट्री नहीं है।</div>';
  }

  list.forEach(x => {
    const row = document.createElement("div");
    row.className = "tx";

    const left = document.createElement("div");
    const title = document.createElement("b");
    title.textContent = x.category || "अन्य";

    const detail = document.createElement("small");
    detail.textContent = `${x.date || ""} · ${x.note || ""}`;

    left.append(title,detail);

    const right = document.createElement("div");
    right.style.textAlign = "right";

    const amount = document.createElement("strong");
    amount.className = x.type === "income" ? "green" : "red";
    amount.textContent = (x.type === "income" ? "+" : "−") + money(x.amount);

    const del = document.createElement("button");
    del.className = "danger";
    del.style.marginTop = "5px";
    del.textContent = "हटाएँ";

    del.addEventListener("click",async () => {
      if (!confirm("यह एंट्री हटाएँ?")) return;
      try {
        await deleteDoc(doc(db,"users",currentUser.uid,"transactions",x.id));
      } catch(e) {
        $("saveMessage").textContent = "Delete Error: " + e.message;
      }
    });

    right.append(amount,document.createElement("br"),del);
    row.append(left,right);
    $("transactions").append(row);
  });
}

// SAVE TRANSACTION
$("save").addEventListener("click",async () => {
  const amount = Number($("amount").value);
  const category = $("category").value;

  if (!currentUser) return;

  if (!Number.isFinite(amount) || amount <= 0) {
    $("saveMessage").textContent = "सही रकम डालें।";
    return;
  }

  if (!category) {
    $("saveMessage").textContent = "Category चुनें।";
    return;
  }

  if (!$("date").value) {
    $("saveMessage").textContent = "तारीख चुनें।";
    return;
  }

  $("save").disabled = true;

  try {
    await addDoc(transactionRef(),{
      type:$("type").value,
      amount,
      date:$("date").value,
      category,
      note:$("note").value.trim(),
      createdAt:serverTimestamp()
    });

    $("amount").value = "";
    $("note").value = "";
    $("saveMessage").textContent = "एंट्री Cloud में सेव हो गई।";

  } catch(e) {
    $("saveMessage").textContent = "सेव नहीं हुआ: " + e.message;
  } finally {
    $("save").disabled = false;
  }
});

// MONTH FILTER
$("month").addEventListener("change",render);

// CSV EXPORT
$("csv").addEventListener("click",() => {
  const rows = [
    ["Date","Type","Category","Amount INR","Note"],
    ...filtered().map(x => [x.date,x.type,x.category,x.amount,x.note || ""])
  ];

  const csv = "\uFEFF" + rows.map(r =>
    r.map(v => '"' + String(v ?? "").replace(/"/g,'""') + '"').join(",")
  ).join("\r\n");

  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
  a.download = `my-hisab-${$("month").value || "all"}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
});

// PDF
$("pdf").addEventListener("click",() => window.print());
   
