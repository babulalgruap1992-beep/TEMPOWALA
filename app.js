 
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  getFirestore,
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  deleteDoc,
  doc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

// FIREBASE CONFIG
const firebaseConfig = {
  apiKey: "AIzaSyCqaS8smUn-3xTdYEF5OkpE254Dq-vmryo",
  authDomain: "my-kharcha-pani-65776.firebaseapp.com",
  projectId: "my-kharcha-pani-65776",
  storageBucket: "my-kharcha-pani-65776.firebasestorage.app",
  messagingSenderId: "251452944853",
  appId: "1:251452944853:web:a80d889ad9dbcf708e4d5c"
};

const $ = id => document.getElementById(id);

const money = n =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(n || 0);

let auth, db;
let unsubscribe = null;
let entries = [];
let currentUser = null;
let signingIn = false;

function msg(text, error = true) {
  if (!$("message")) return;
  $("message").textContent = text;
  $("message").style.color = error ? "#b23a35" : "#14834d";
}

function localDate() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// INITIAL DATE
$("date").value = localDate();
$("month").value = localDate().slice(0, 7);

// FIREBASE START
const app = initializeApp(firebaseConfig);
auth = getAuth(app);
db = getFirestore(app);

// AUTOMATIC LOGIN
if ($("login")) $("login").classList.add("hidden");
if ($("logout")) $("logout").classList.add("hidden");

onAuthStateChanged(auth, async user => {
  currentUser = user;

  if (user) {
    signingIn = false;

    if ($("login")) $("login").classList.add("hidden");
    if ($("app")) $("app").classList.remove("hidden");
    if ($("logout")) $("logout").classList.add("hidden");

    watchEntries();
  } else {
    if (unsubscribe) {
      unsubscribe();
      unsubscribe = null;
    }

    entries = [];

    if (!signingIn) {
      signingIn = true;
      msg("आपका अकाउंट तैयार हो रहा है...", false);

      try {
        await signInAnonymously(auth);
      } catch (e) {
        signingIn = false;
        msg("Login नहीं हो पाया: " + e.message);
      }
    }
  }
});

// LOAD CLOUD DATA
function watchEntries() {
  if (unsubscribe) unsubscribe();

  const q = query(
    collection(db, "users", currentUser.uid, "transactions"),
    orderBy("date", "desc")
  );

  unsubscribe = onSnapshot(q, snap => {
    entries = snap.docs.map(d => ({
      id: d.id,
      ...d.data()
    }));

    render();
  }, e => {
    $("saveMessage").textContent =
      "डेटा लोड नहीं हुआ: " + e.message;
  });
}

// MONTH FILTER
function filtered() {
  const m = $("month").value;
  return entries.filter(x => !m || x.date?.startsWith(m));
}

// DISPLAY HISAB
function render() {
  const list = filtered();

  const inc = list
    .filter(x => x.type === "income")
    .reduce((s, x) => s + Number(x.amount), 0);

  const exp = list
    .filter(x => x.type === "expense")
    .reduce((s, x) => s + Number(x.amount), 0);

  $("incomeTotal").textContent = money(inc);
  $("expenseTotal").textContent = money(exp);
  $("balanceTotal").textContent = money(inc - exp);

  $("count").textContent = list.length + " एंट्री";

  $("transactions").innerHTML = "";

  if (!list.length) {
    $("transactions").innerHTML =
      '<div class="muted">इस महीने कोई एंट्री नहीं है।</div>';
  }

  for (const x of list) {
    const div = document.createElement("div");
    div.className = "tx";

    const left = document.createElement("div");

    const title = document.createElement("b");
    title.textContent = x.category || "अन्य";

    const detail = document.createElement("small");
    detail.textContent = `${x.date || ""} · ${x.note || ""}`;

    left.append(title, detail);

    const right = document.createElement("div");
    right.style.textAlign = "right";

    const amount = document.createElement("strong");
    amount.className =
      x.type === "income" ? "green" : "red";

    amount.textContent =
      (x.type === "income" ? "+" : "−") + money(x.amount);

    const del = document.createElement("button");
    del.className = "danger";
    del.style.padding = "5px 9px";
    del.style.marginTop = "5px";
    del.textContent = "हटाएँ";

    del.addEventListener("click", async () => {
      if (confirm("यह एंट्री हटाएँ?")) {
        try {
          await deleteDoc(
            doc(db, "users", currentUser.uid, "transactions", x.id)
          );
        } catch (e) {
          $("saveMessage").textContent =
            "हटाया नहीं जा सका: " + e.message;
        }
      }
    });

    right.append(amount, document.createElement("br"), del);
    div.append(left, right);

    $("transactions").append(div);
  }
}

// SAVE INCOME / EXPENSE
$("save").addEventListener("click", async () => {
  const amount = Number($("amount").value);

  if (!currentUser) return;

  if (!Number.isFinite(amount) || amount <= 0) {
    $("saveMessage").textContent = "सही रकम डालें।";
    return;
  }

  if (!$("date").value) {
    $("saveMessage").textContent = "तारीख चुनें।";
    return;
  }

  $("save").disabled = true;

  try {
    await addDoc(
      collection(db, "users", currentUser.uid, "transactions"),
      {
        type: $("type").value,
        amount,
        date: $("date").value,
        category: $("category").value,
        note: $("note").value.trim(),
        createdAt: serverTimestamp()
      }
    );

    $("amount").value = "";
    $("note").value = "";

    $("saveMessage").textContent =
      "एंट्री Cloud में सेव हो गई।";

  } catch (e) {
    $("saveMessage").textContent =
      "सेव नहीं हुआ: " + e.message;
  } finally {
    $("save").disabled = false;
  }
});

// MONTH CHANGE
$("month").addEventListener("change", render);

// CSV EXPORT
$("csv").addEventListener("click", () => {
  const rows = [
    ["Date", "Type", "Category", "Amount INR", "Note"],
    ...filtered().map(x => [
      x.date,
      x.type,
      x.category,
      x.amount,
      x.note || ""
    ])
  ];

  const csv = "\uFEFF" +
    rows.map(r =>
      r.map(v =>
        '"' + String(v ?? "").replace(/"/g, '""') + '"'
      ).join(",")
    ).join("\r\n");

  const a = document.createElement("a");

  a.href = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" })
  );

  a.download =
    `my-hisab-${$("month").value || "all"}.csv`;

  a.click();
  URL.revokeObjectURL(a.href);
});

// PDF PRINT
$("pdf").addEventListener("click", () => {
  window.print();
});
    
