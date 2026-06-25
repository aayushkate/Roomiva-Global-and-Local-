function saveForm() {
  const user = auth.currentUser;
  if (!user) {
    alert("User not logged in");
    return;
  }

  const selectedInterests = [];
  document.querySelectorAll('.interest-chip input:checked')
    .forEach(el => selectedInterests.push(el.value));

  db.collection("users").doc(user.uid).set({

    // Identity
    name: document.getElementById("fullName").value,
    age: document.getElementById("age").value,
    gender: document.getElementById("gender").value,
    currentCountry: document.getElementById("currentCountry").value,
    currentCity: document.getElementById("currentCity").value,
    occupation: document.getElementById("occupation").value,

    // Relocation
    destCountry: document.getElementById("destCountry").value,
    destCity: document.getElementById("destCity").value,
    purpose: document.getElementById("purpose").value,
    moveDate: document.getElementById("moveDate").value,
    duration: document.getElementById("duration").value,
    firstTime: document.getElementById("firstTime").value,

    // Personality
    personality: document.getElementById("personality").value,
    cleanliness: document.getElementById("cleanliness").value,
    sleep: document.getElementById("sleep").value,
    socialStyle: document.getElementById("socialStyle").value,
    workStyle: document.getElementById("workStyle").value,
    weekend: document.getElementById("weekend").value,

    // Culture
    languages: document.getElementById("languages").value,
    openCulture: document.getElementById("openCulture").value,
    food: document.getElementById("food").value,
    alcohol: document.getElementById("alcohol").value,
    smoking: document.getElementById("smoking").value,

    // Interests
    interests: selectedInterests,
    lookingFor: document.getElementById("lookingFor").value,
    bio: document.getElementById("bio").value,

    // Connection
    connectVia: document.getElementById("connectVia").value,
    phone: document.getElementById("phone").value,
    meetIRL: document.getElementById("meetIRL").value,

    // Type identifier (VERY IMPORTANT)
    type: "global",

    createdAt: new Date()
  })
  .then(() => {
    alert("Profile saved successfully");
    window.location = "listings-global.html";
  })
  .catch(e => alert(e.message));
}
// ---------------- UI HELPERS ----------------
function showError(msg) {
  const el = document.getElementById("error");
  if (el) el.innerText = msg || "";
}

function showLoading(show) {
  const el = document.getElementById("spinner");
  if (el) el.style.display = show ? "block" : "none";
}

// ---------------- EMAIL SIGN UP ----------------
function signup() {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!email || !password) {
    showError("Email and Password required");
    return;
  }

  showError("");
  showLoading(true);

  auth.createUserWithEmailAndPassword(email, password)
    .then(() => {
      showLoading(false);
      // First time → go to GLOBAL form
      window.location = "global-form.html";
    })
    .catch(e => {
      showLoading(false);
      showError(e.message);
    });
}

// ---------------- EMAIL LOGIN ----------------
function login() {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!email || !password) {
    showError("Email and Password required");
    return;
  }

  showError("");
  showLoading(true);

  auth.signInWithEmailAndPassword(email, password)
    .then(async (cred) => {
      const uid = cred.user.uid;

      // Check if profile exists
      const doc = await db.collection("users").doc(uid).get();

      showLoading(false);

      if (doc.exists) {
        window.location = "listings-global.html";
      } else {
        window.location = "global-form.html";
      }
    })
    .catch(e => {
      showLoading(false);
      showError(e.message);
    });
}

// ---------------- PHONE OTP LOGIN ----------------
let confirmationResult;

// Setup invisible reCAPTCHA
window.onload = function () {
  if (document.getElementById("recaptcha-container")) {
    window.recaptchaVerifier = new firebase.auth.RecaptchaVerifier(
      'recaptcha-container',
      {
        size: 'invisible'
      }
    );
  }
};

// SEND OTP
function sendOTP() {
  const phone = document.getElementById("phone").value.trim();

  if (!phone || !phone.startsWith("+")) {
    alert("Enter phone with country code like +91XXXXXXXXXX");
    return;
  }

  firebase.auth()
    .signInWithPhoneNumber(phone, window.recaptchaVerifier)
    .then((result) => {
      confirmationResult = result;
      alert("OTP Sent Successfully");
    })
    .catch((error) => {
      alert(error.message);
    });
}

// VERIFY OTP
function verifyOTP() {
  const otp = document.getElementById("otp").value.trim();

  if (!otp) {
    alert("Enter OTP");
    return;
  }

  confirmationResult.confirm(otp)
    .then((result) => {
      const user = result.user;

      alert("Phone Login Successful");

      // Save phone (optional)
      db.collection("users").doc(user.uid).set({
        phone: user.phoneNumber,
        type: "global"
      }, { merge: true });

      // Redirect to form
      window.location = "global-form.html";
    })
    .catch(() => {
      alert("Invalid OTP");
    });
}
// ================= GLOBAL LISTINGS =================

auth.onAuthStateChanged(user => {
  if (!user) return;

  const list = document.getElementById("list");

  // Load current user avatar
  db.collection("users").doc(user.uid).get().then(doc => {
    if (doc.exists) {
      const d = doc.data();
      const navAvatar = document.getElementById("nav-avatar");

      if (d.photoURL) {
        navAvatar.innerHTML = `<img src="${d.photoURL}">`;
      } else {
        navAvatar.innerText = (d.name || "U").charAt(0).toUpperCase();
      }
    }
  });

  // Load GLOBAL users only
  db.collection("users")
    .where("type", "==", "global")   // 🔥 IMPORTANT FILTER
    .get()
    .then(snapshot => {

      list.innerHTML = "";

      snapshot.forEach(doc => {
        if (doc.id === user.uid) return;

        const d = doc.data();

        const firstLetter = (d.name || "U").charAt(0).toUpperCase();
        const avatar = d.photoURL 
          ? `<img src="${d.photoURL}">` 
          : firstLetter;

        list.innerHTML += `
          <div class="card">

            <div class="avatar">${avatar}</div>

            <div class="name">${d.name || "Unknown"}</div>

            <div class="destination-text">
              ${d.destCity || "-"}, ${d.destCountry || ""}
            </div>

            <div class="info">
              <span>Language:</span>
              <b>${d.languages || "-"}</b>
            </div>

            <div class="info">
              <span>Purpose:</span>
              <b>${d.purpose || "-"}</b>
            </div>

            <div class="info">
              <span>Stay:</span>
              <b>${d.duration || "-"}</b>
            </div>

            <div class="info">
              <span>Interest:</span>
              <b>${(d.interests || []).slice(0,2).join(", ")}</b>
            </div>

            <div class="button-group">
              <button class="btn" onclick="openProfile('${doc.id}')">
                View Profile
              </button>

              <button class="btn compare" onclick="compareUser('${doc.id}')">
                Compare
              </button>
            </div>

          </div>
        `;
      });

    });
});


// ================= NAVIGATION =================

function openProfile(id) {
  localStorage.setItem("profile", id);
  window.location = "profile.html";
}

function compareUser(id) {
  localStorage.setItem("compare", id);
  window.location = "compare.html";
}

function goMyProfile() {
  window.location = "myprofile.html";
}

function goToFavorites() {
  window.location = "favorites.html";
}
// ================= GLOBAL COMPARE =================

function loadComparePage() {
  const compareId = localStorage.getItem("compare");
  if (!compareId) return;

  auth.onAuthStateChanged(async user => {
    if (!user) return;

    // Fetch BOTH users
    const myDoc = await db.collection("users").doc(user.uid).get();
    const otherDoc = await db.collection("users").doc(compareId).get();

    if (!myDoc.exists || !otherDoc.exists) return;

    const me = myDoc.data();
    const them = otherDoc.data();

    // Map GLOBAL fields
    const profiles = [
      {
        name: me.name,
        destination: me.destCity + ", " + me.destCountry,
        languages: me.languages,
        personality: me.personality,
        cleanliness: me.cleanliness,
        sleep: me.sleep,
        food: me.food,
        alcohol: me.alcohol,
        smoking: me.smoking,
        interests: me.interests || []
      },
      {
        name: them.name,
        destination: them.destCity + ", " + them.destCountry,
        languages: them.languages,
        personality: them.personality,
        cleanliness: them.cleanliness,
        sleep: them.sleep,
        food: them.food,
        alcohol: them.alcohol,
        smoking: them.smoking,
        interests: them.interests || []
      }
    ];

    renderGlobalCompare(profiles);
  });
}


// ================= RENDER =================

function renderGlobalCompare(profiles) {
  const tbody = document.getElementById("compare-tbody");
  const thead = document.getElementById("compare-thead");

  thead.innerHTML = `
    <tr>
      <th>Factor</th>
      <th>You</th>
      <th>${profiles[1].name}</th>
      <th>Status</th>
    </tr>
  `;

  const factors = [
    "destination",
    "languages",
    "personality",
    "cleanliness",
    "sleep",
    "food",
    "alcohol",
    "smoking"
  ];

  tbody.innerHTML = "";

  let score = 0;

  factors.forEach(key => {
    const val1 = profiles[0][key] || "-";
    const val2 = profiles[1][key] || "-";

    let status = "Different";
    let className = "match-diff";

    if (val1 === val2) {
      status = "Match";
      className = "match-full";
      score += 10;
    } else if (val1 && val2) {
      status = "Partial";
      className = "match-partial";
      score += 5;
    }

    tbody.innerHTML += `
      <tr>
        <td class="trait-label">${key}</td>
        <td>${val1}</td>
        <td>${val2}</td>
        <td><span class="status-badge ${className}">${status}</span></td>
      </tr>
    `;
  });

  showScore(score);
}


// ================= SCORE =================

function showScore(score) {
  const container = document.getElementById("scores-master-container");
  const wrapper = document.getElementById("scores-wrapper");

  container.style.display = "block";

  const percentage = Math.min(score, 100);

  let color = "#2563EB";
  let text = "Good Match";

  if (percentage > 80) text = "Excellent Match";
  else if (percentage < 50) text = "Low Compatibility";

  wrapper.innerHTML = `
    <div class="score-section">
      <h3>Compatibility Score</h3>
      <div class="score-ring" style="
        background: conic-gradient(${color} ${percentage}%, #eee 0%);
        color:${color};
      ">
        <span class="score-value">${percentage}%</span>
      </div>
      <p class="verdict-text">${text}</p>
    </div>
  `;
}


// ================= AUTO LOAD =================
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("compare-tbody")) {
    loadComparePage();
  }
});
function updateProfile() {
  const user = auth.currentUser;
  if (!user) return;

  const saveBtn = document.getElementById('saveBtn');
  saveBtn.disabled = true;
  saveBtn.innerText = "Saving Profile...";

  // Split location into city + country
  const currentLocation = document.getElementById("currentLocation").value.split(",");
  const destLocation = document.getElementById("destLocation").value.split(",");

  let profileData = {
    name: document.getElementById("fullName").value,
    age: document.getElementById("age").value,
    gender: document.getElementById("gender").value,
    occupation: document.getElementById("occupation").value,

    currentCity: currentLocation[0]?.trim() || "",
    currentCountry: currentLocation[1]?.trim() || "",

    destCity: destLocation[0]?.trim() || "",
    destCountry: destLocation[1]?.trim() || "",

    purpose: document.getElementById("purpose").value,
    moveDate: document.getElementById("moveDate").value,

    personality: document.getElementById("personality").value,
    cleanliness: document.getElementById("cleanliness").value,
    socialStyle: document.getElementById("socialStyle").value,

    languages: document.getElementById("languages").value,
    food: document.getElementById("food").value,
    alcohol: document.getElementById("alcohol").value,

    phone: document.getElementById("phone").value,
    lookingFor: document.getElementById("lookingFor").value,
    bio: document.getElementById("bio").value,

    type: "global", // 🔥 VERY IMPORTANT

    createdAt: new Date()
  };

  if (base64ImageToSave !== null) {
    profileData.photoURL = base64ImageToSave;
  }

  db.collection("users").doc(user.uid).set(profileData, { merge: true })
    .then(() => {
      alert("Profile Updated Successfully");
      location.reload();
    })
    .catch(e => {
      alert("Error: " + e.message);
      saveBtn.disabled = false;
      saveBtn.innerText = "Save All Changes";
    });
}
auth.onAuthStateChanged(user => {
  if (!user && window.location.pathname.includes("profile")) {
    window.location = "global-login.html";
  }
});