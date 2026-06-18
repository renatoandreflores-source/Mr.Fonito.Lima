document.addEventListener("DOMContentLoaded", () => {
    
    // 1. BASE DE DATOS LOCAL DE PRODUCTOS
    const productos = [
        {
            id: 1,
            nombre: "iPhone 15 Pro Max",
            descripcion: "Titanio, cámara 48MP, chip A17 Pro",
            precio: 5499,
            imagen: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=500&q=80"
        },
        {
            id: 2,
            nombre: "iPad Pro 12.9\"",
            descripcion: "Chip M2, pantalla Liquid Retina",
            precio: 4299,
            imagen: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=500&q=80"
        },
        {
            id: 3,
            nombre: "MacBook Pro 14\"",
            descripcion: "Chip M3 Pro, 18GB RAM",
            precio: 7999,
            imagen: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=500&q=80"
        },
        {
            id: 4,
            nombre: "Apple Watch Series 9",
            descripcion: "GPS y monitor de salud",
            precio: 1899,
            imagen: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=500&q=80"
        }
    ];

    // CORRECCIÓN: El carrito ahora SIEMPRE inicia completamente vacío (0) al refrescar
    let carrito = []; 

    // FUNCIÓN PARA ACTUALIZAR EL CONTADOR DEL NAVBAR
    const actualizarContadorCarrito = () => {
        const btnCarrito = document.querySelector(".btn-carrito");
        if (btnCarrito) {
            const totalItems = carrito.reduce((total, prod) => total + prod.cantidad, 0);
            btnCarrito.innerHTML = `<i class="fa-solid fa-cart-shopping"></i> Carrito (${totalItems})`;
        }
    };

    // INYECTAR TARJETAS EN EL DIV CORRESPONDIENTE
    const contenedorProductos = document.getElementById("contenedor-productos");
    if (contenedorProductos) {
        contenedorProductos.innerHTML = "";
        
        productos.forEach(item => {
            const card = document.createElement("div");
            card.className = "product-card";
            card.innerHTML = `
                <div class="product-img-holder">
                    <img src="${item.imagen}" alt="${item.nombre}" style="max-width: 100%; max-height: 100%; object-fit: contain;">
                </div>
                <div class="product-info">
                    <h3>${item.nombre}</h3>
                    <p>${item.descripcion}</p>
                    <div class="product-price">S/. ${item.precio.toLocaleString('es-PE')}</div>
                    <button class="btn-agregar-carrito" data-id="${item.id}">Añadir al Carrito</button>
                </div>
            `;
            contenedorProductos.appendChild(card);
        });

        configurarBotonesCompra();
    }

    // LÓGICA DE AGREGAR PRODUCTOS
    function configurarBotonesCompra() {
        document.querySelectorAll(".btn-agregar-carrito").forEach(boton => {
            boton.addEventListener("click", (e) => {
                const idProducto = parseInt(e.target.getAttribute("data-id"));
                const productoSeleccionado = productos.find(p => p.id === idProducto);

                if (productoSeleccionado) {
                    const itemExistente = carrito.find(item => item.id === idProducto);
                    
                    if (itemExistente) {
                        itemExistente.cantidad += 1;
                    } else {
                        carrito.push({ ...productoSeleccionado, cantidad: 1 });
                    }

                    // CORRECCIÓN: Ya no guardamos en localStorage para evitar que persista al refrescar
                    actualizarContadorCarrito();

                    // Animación de éxito
                    e.target.innerText = "¡Añadido! ✓";
                    e.target.style.backgroundColor = "#22c55e"; 
                    setTimeout(() => {
                        e.target.innerText = "Añadir al Carrito";
                        e.target.style.backgroundColor = "#1ea1f2";
                    }, 1000);
                }
            });
        });
    }

    // REEMPLAZO: CONTROL DEL MINIMENÚ DE COMPRAS Y ENVIAR A WHATSAPP
    const btnCarritoClick = document.querySelector(".btn-carrito");
    const modalCarrito = document.getElementById("modal-carrito");
    const cerrarModal = document.getElementById("cerrar-modal");
    const modalListaProductos = document.getElementById("modal-lista-productos");
    const modalPrecioTotal = document.getElementById("modal-precio-total");
    const btnConfirmarWhatsapp = document.getElementById("btn-confirmar-whatsapp");

    if (btnCarritoClick && modalCarrito) {
        
        // ABRIR EL MINIMENÚ MODAL
        btnCarritoClick.addEventListener("click", (e) => {
            e.preventDefault();
            
            if (carrito.length === 0) {
                alert("Tu carrito está vacío. ¡Elige tus equipos Apple favoritos!");
                return;
            }

            // Limpiamos e inyectamos dinámicamente los productos dentro del modal
            modalListaProductos.innerHTML = "";
            let totalGeneral = 0;

            carrito.forEach(item => {
                const subtotal = item.precio * item.cantidad;
                totalGeneral += subtotal;

                const fila = document.createElement("div");
                fila.className = "item-carrito-modal";
                fila.innerHTML = `
                    <div>
                        <span style="font-weight: 600; color: white;">${item.nombre}</span>
                        <br><span style="font-size: 0.85rem; color: #888;">Cant: ${item.cantidad}</span>
                    </div>
                    <span style="font-weight: 600;">S/. ${subtotal.toLocaleString('es-PE')}</span>
                `;
                modalListaProductos.appendChild(fila);
            });

            // Actualizar monto total en soles en el menú
            modalPrecioTotal.innerText = `S/. ${totalGeneral.toLocaleString('es-PE')}`;

            // Mostrar el modal visualmente usando flex
            modalCarrito.style.display = "flex";
        });

        // CERRAR DESDE EL BOTÓN [X]
        cerrarModal.addEventListener("click", () => {
            modalCarrito.style.display = "none";
        });

        // CERRAR SI HACE CLIC EN EL FONDO OSCURO OUTSIDE
        modalCarrito.addEventListener("click", (e) => {
            if (e.target === modalCarrito) {
                modalCarrito.style.display = "none";
            }
        });

        // ACCIÓN DEL BOTÓN VERDE "CONFIRMAR Y ENVIAR PEDIDO" VIA WHATSAPP
        btnConfirmarWhatsapp.addEventListener("click", () => {
            const numeroTelefono = "51963873008"; 
            let mensajeWhatsApp = "✨ *¡Hola Mr. Fonito! Deseo confirmar el siguiente pedido:* 🛒\n\n";
            let totalGeneral = 0;

            carrito.forEach(item => {
                const subtotal = item.precio * item.cantidad;
                mensajeWhatsApp += `📱 *${item.nombre}*\n`;
                mensajeWhatsApp += `   » Cantidad: ${item.cantidad}\n`;
                mensajeWhatsApp += `   » Subtotal: S/. ${subtotal.toLocaleString('es-PE')}\n\n`;
                totalGeneral += subtotal;
            });

            mensajeWhatsApp += `💵 *Total Neto a Pagar:* S/. ${totalGeneral.toLocaleString('es-PE')}\n\n`;
            mensajeWhatsApp += "📍 *Quedo a la espera de su respuesta para coordinar el pago y el envío.*";

            const mensajeCodificado = encodeURIComponent(mensajeWhatsApp);
            const enlaceWhatsAppApi = `https://api.whatsapp.com/send?phone=${numeroTelefono}&text=${mensajeCodificado}`;

            // Abre WhatsApp en una pestaña externa
            window.open(enlaceWhatsAppApi, "_blank");
            
            // Oculta el menú y limpia la sesión
            modalCarrito.style.display = "none";
            carrito = [];
            actualizarContadorCarrito();
        });
    }

    // INTERACCIÓN DE BANNERS DESPLEGABLES (TECNOLOGÍA PARA TODOS)
    const temas = document.querySelectorAll(".tema-card");

    temas.forEach(tema => {
        tema.addEventListener("click", () => {
            const estaActivo = tema.classList.contains("activo");

            // Opcional: Cierra todos los demás temas abiertos para que solo haya uno desplegado a la vez
            temas.forEach(t => t.classList.remove("activo"));

            // Si el tema cliqueado no estaba activo, lo abrimos
            if (!estaActivo) {
                tema.classList.add("activo");
            }
        });
    });
    // Forzar reseteo visual inicial
    actualizarContadorCarrito();
});