document.addEventListener("click", async (e) => {
  const btnRemove = e.target.closest(".removeFromCart");
  if (btnRemove) {
    const cid = btnRemove.dataset.cid;
    const pid = btnRemove.dataset.pid;
    const title = btnRemove.dataset.title || "este producto";

    const result = await Swal.fire({
      title: "¿Quitar del carrito?",
      text: `¿Seguro que querés quitar "${title}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, quitar",
      cancelButtonText: "Cancelar",
    });

    if (!result.isConfirmed) return;

    const res = await fetch(`/api/carts/${cid}/products/${pid}`, { method: "DELETE" });
    if (!res.ok) return Swal.fire("Error", "No se pudo quitar el producto", "error");

    Swal.fire("Listo", "Producto quitado ✅", "success").then(() => location.reload());
    return;
  }

  const emptyBtn = e.target.closest("#emptyCartBtn");
  if (emptyBtn) {
    const cid = emptyBtn.dataset.cid;

    const result = await Swal.fire({
      title: "¿Vaciar carrito?",
      text: "Se eliminarán todos los productos del carrito.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, vaciar",
      cancelButtonText: "Cancelar",
    });

    if (!result.isConfirmed) return;

    const res = await fetch(`/api/carts/${cid}`, { method: "DELETE" });
    if (!res.ok) return Swal.fire("Error", "No se pudo vaciar el carrito", "error");

    Swal.fire("Listo", "Carrito vacío ✅", "success").then(() => location.reload());
  }
});
