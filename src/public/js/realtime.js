const socket = io();

const list = document.getElementById("productsList");
const addForm = document.getElementById("addForm");
const errBox = document.getElementById("err");
const countBadge = document.getElementById("countBadge");

function showError(msg){
  errBox.textContent = msg || "Error";
  errBox.classList.add("show");
}

function clearError(){
  errBox.textContent = "";
  errBox.classList.remove("show");
}

function render(products) {
  countBadge.textContent = `${products.length} items`;

  list.innerHTML = products.map(p => `
    <li class="item">
      <div class="item-left">
        <div class="item-top">
          <span class="kbd">#${p._id}</span>
          <button data-id="${p._id}" class="btn btn-danger btnDelete">Eliminar</button>
          <b>${p.title}</b>
          <span class="price">$${p.price}</span>
        </div>
        <div class="small">Stock: ${p.stock} • Cat: ${p.category}</div>
      </div>

      <button data-id="${p._id}" class="btn btn-danger btnDelete">Eliminar</button>
    </li>
  `).join("");
}


socket.on("products:update", (products) => {
  clearError();
  render(products);
});

socket.on("product:error", (msg) => showError(msg));

// Alta
addForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const fd = new FormData(addForm);
  const payload = Object.fromEntries(fd.entries());
  console.log("payload =>", payload);
  socket.emit("product:add", payload);
  addForm.reset();
});

// Baja
list.addEventListener("click", (e) => {
  const btn = e.target.closest(".btnDelete");
  if (!btn) return;
  socket.emit("product:delete", btn.dataset.id);
});
