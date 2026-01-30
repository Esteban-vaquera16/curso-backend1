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

document.addEventListener("click", async (e) => {
  const btn = e.target.closest(".addToCart");
  if (!btn) return;

  const pid = btn.dataset.pid;
  const title = btn.dataset.title || "este producto";

  const result = await Swal.fire({
    title: "¿Agregar al carrito?",
    text: `¿Seguro que querés agregar "${title}" al carrito?`,
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Sí, agregar",
    cancelButtonText: "Cancelar",
  });

  if (!result.isConfirmed) return;

  const cid = await ensureCartId();

  const res = await fetch(`/api/carts/${cid}/products/${pid}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ quantity: 1 }),
  });

  if (!res.ok) {
    return Swal.fire("Error", "No se pudo agregar al carrito", "error");
  }

  Swal.fire("Agregado", "Producto agregado al carrito ✅", "success");
});
