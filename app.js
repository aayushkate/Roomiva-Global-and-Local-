function showError(msg){
  document.getElementById("error").innerText = msg;
}

function showLoading(show){
  document.getElementById("spinner").style.display = show ? "block" : "none";
}

function signup(){
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if(!email || !password){
    showError("Email and Password required");
    return;
  }

  showError("");
  showLoading(true);

  auth.createUserWithEmailAndPassword(email,password)
  .then(()=>{
    showLoading(false);
    window.location = "form.html";   // first time always fill form
  })
  .catch(e=>{
    showLoading(false);
    showError(e.message);
  });
}

function login(){
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if(!email || !password){
    showError("Email and Password required");
    return;
  }

  showError("");
  showLoading(true);

  auth.signInWithEmailAndPassword(email,password)
  .then(async (cred)=>{
    const uid = cred.user.uid;

    // Check if form already filled
    const doc = await db.collection("users").doc(uid).get();

    showLoading(false);

    if(doc.exists){
      window.location = "listings.html";
    }else{
      window.location = "form.html";
    }
  })
  .catch(e=>{
    showLoading(false);
    showError(e.message);
  });
}


function saveForm() {
  const user = auth.currentUser;
  if (!user) {
    alert("User not logged in");
    return;
  }

  db.collection("users").doc(user.uid).set({
    name: document.getElementById("name").value,
    college: document.getElementById("college").value,
    course: document.getElementById("course").value,
    hometown: document.getElementById("hometown").value,
    motherTongue: document.getElementById("motherTongue").value,
    accommodation: document.getElementById("accommodation").value,
    searchRoommate: document.getElementById("searchRoommate").value,
    roommates: document.getElementById("roommates").value,
    budget: document.getElementById("budget").value,
    personality: document.getElementById("personality").value,
    cleanliness: document.getElementById("cleanliness").value,
    sleep: document.getElementById("sleep").value,
    noise: document.getElementById("noise").value,
    phone: document.getElementById("phone").value
  })
  .then(() => {
    alert("Details saved successfully");
    window.location = "listings.html";
  })
  .catch(e => alert(e.message));
}
auth.onAuthStateChanged(user => {
  if (!user) return;

  db.collection("users").get().then(snapshot => {
    let count = 0;
    const listDiv = document.getElementById("list");
    if (!listDiv) return;

    listDiv.innerHTML = "";

    snapshot.forEach(doc => {
      if (doc.id !== user.uid && count < 10) {
        const d = doc.data();

        listDiv.innerHTML += `
          <div style="border:1px solid #ccc; padding:10px; margin:10px;">
            <h3>${d.name || "No Name"}</h3>
            <p>College: ${d.college || "-"}</p>
            <p>Language: ${d.language || "-"}</p>
            <button onclick="openProfile('${doc.id}')">View Profile</button>
          </div>
        `;
        count++;
      }
    });
  });
});

function openProfile(id) {
  localStorage.setItem("profile", id);
  window.location = "profile.html";
}
function loadProfile() {
  const id = localStorage.getItem("profile");
  if (!id) return;

  db.collection("users").doc(id).get().then(doc => {
    const d = doc.data();
    const p = document.getElementById("profile");
    if (!p) return;

    p.innerHTML = `
      <h3>${d.name || "No Name"}</h3>
      <p>Language: ${d.language}</p>
      <p>Personality: ${d.personality}</p>
      <p>Accommodation: ${d.accommodation}</p>
      <p>Budget: ${d.budget}</p>
    `;
  });
}

function goCompare() {
  window.location = "compare.html";
}

window.onload = loadProfile;
function loadCompare() {
  const scoreEl = document.getElementById("score");
  if (!scoreEl) return;

  const score = Math.floor(Math.random() * 40) + 60;
  scoreEl.innerText = score + "% Match";
}

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("profile")) {
    loadProfile();
  }

  if (document.getElementById("score")) {
    loadCompare();
  }
});
// ================= PHONE OTP LOGIN =================

let confirmationResult;

// Setup reCAPTCHA (required)
window.onload = function () {
  window.recaptchaVerifier = new firebase.auth.RecaptchaVerifier(
    'recaptcha-container',
    {
      size: 'invisible',
      callback: () => {}
    }
  );
};

// SEND OTP
function sendOTP() {
  const phone = document.getElementById("phone").value;

  if (!phone.startsWith("+")) {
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

// VERIFY OTP AND LOGIN
function verifyOTP() {
  const otp = document.getElementById("otp").value;

  if (!otp) {
    alert("Enter OTP");
    return;
  }

  confirmationResult.confirm(otp)
    .then((result) => {
      const user = result.user;

      alert("Phone Login Successful");

      // OPTIONAL: save phone in Firestore
      db.collection("users").doc(user.uid).set({
        phone: user.phoneNumber
      }, { merge: true });

      // Redirect
      window.location = "form.html";
    })
    .catch(() => {
      alert("Invalid OTP");
    });
}
function goMyProfile(){
  window.location = "myprofile.html";
}
let storage = firebase.storage();

auth.onAuthStateChanged(user=>{
  if(!user){
    window.location="login.html";
    return;
  }

  const uid = user.uid;

  db.collection("users").doc(uid).get().then(doc=>{
    const d = doc.data() || {};

    /* Load photo */
    if(d.photoURL){
      document.getElementById("profilePhoto").src = d.photoURL;
    }

    /* Completion calculation */
    let fields = [
      d.name,d.college,d.course,d.hometown,d.motherTongue,
      d.accommodation,d.budget,d.personality,d.cleanliness,
      d.sleep,d.noise,d.phone
    ];

    let filled = fields.filter(x=>x && x!="").length;
    let percent = Math.floor((filled/fields.length)*100);

    document.getElementById("progressBar").style.width = percent+"%";

  });
});
document.getElementById("photoInput").addEventListener("change", uploadPhoto);

function uploadPhoto(){
 const storage = firebase.storage();

document.getElementById("photoInput").addEventListener("change", function(e){

  const file = e.target.files[0];
  const user = auth.currentUser;

  if(!file){
    alert("No file selected");
    return;
  }

  if(!user){
    alert("User not logged in");
    return;
  }

  const storageRef = storage.ref("profilePhotos/" + user.uid + ".jpg");

  storageRef.put(file)
  .then(() => storageRef.getDownloadURL())
  .then(url => {

    return db.collection("users").doc(user.uid).update({
      photoURL: url
    });

  })
  .then(() => {
    document.getElementById("profilePhoto").src = url;
    alert("Photo uploaded successfully");
  })
  .catch(err => {
    console.error(err);
    alert("Upload failed: " + err.message);
  });

});
}
function updateProfile(){

  const user = auth.currentUser;
  if(!user){
    alert("Not logged in");
    return;
  }

  const updatedData = {
    name: document.getElementById("name").value.trim(),
    college: document.getElementById("college").value.trim(),
    course: document.getElementById("course").value.trim(),
    hometown: document.getElementById("hometown").value.trim(),
    motherTongue: document.getElementById("language").value.trim(),
    accommodation: document.getElementById("accommodation").value.trim(),
    budget: document.getElementById("budget").value.trim(),
    personality: document.getElementById("personality").value.trim(),
    cleanliness: document.getElementById("cleanliness").value.trim(),
    sleep: document.getElementById("sleep").value.trim(),
    noise: document.getElementById("noise").value.trim(),
    roommates: document.getElementById("roommates").value.trim(),
    searchRoommate: document.getElementById("searchRoommate").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    updatedAt: new Date()
  };

  db.collection("users").doc(user.uid).update(updatedData)
  .then(() => {
    alert("Profile Updated Successfully");
    location.reload();
  })
  .catch(error => {
    console.error(error);
    alert("Update failed: " + error.message);
  });

}
function logout(){
  auth.signOut().then(()=>{
    window.location="login.html";
  });
}