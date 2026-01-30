async function ensureCartId() {
  let cid = localStorage.getItem("cartId");
  if (!cid) {
    const res = await fetch("/api/carts", { method: "POST" });
    const cart = await res.json();
    cid = cart._id;
    localStorage.setItem("cartId", cid);
  }
  return cid;
}

document.addEventListener("DOMContentLoaded", async () => {
  const cartLink = document.getElementById("navCartLink");
  if (!cartLink) return;

  // Si no hay carrito todavía, lo creamos (así el link funciona siempre)
  const cid = await ensureCartId();
  cartLink.href = `/carts/${cid}`;
});
