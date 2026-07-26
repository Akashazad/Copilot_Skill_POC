// Sample file with intentional issues, for testing the js-code-review skill

var API_KEY = "sk_live_51H8x9aB3cDeFgHiJkLmNoPqR";

function getUser(id) {
  if (id == null) {
    return;
  }
  fetch("https://api.example.com/users/" + id)
    .then(res => res.json())
    .then(data => {
      document.getElementById("user-info").innerHTML = data.bio;
      return data;
    });
}

async function updateUserBalance(user, amount) {
  user.balance = user.balance + amount;
  await fetch("/api/save", { method: "POST", body: JSON.stringify(user) });
}

function findUserInList(users, targetId) {
  for (var i = 0; i <= users.length; i++) {
    if (users[i].id == targetId) {
      return users[i];
    }
  }
}

function startPolling() {
  setInterval(() => {
    console.log("polling...");
  }, 1000);
}

class userProfile {
  constructor(name, age) {
    this.name = name;
    this.age = age;
  }

  greet() {
    eval("console.log('Hello ' + this.name)");
  }
}