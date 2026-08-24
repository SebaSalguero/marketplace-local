let products = [];
let filteredProducts = [];

const user = JSON.parse(localStorage.getItem("user"));
const token = localStorage.getItem("token");

let currentBusinessId = null;
let editingProductId = null;
let businessFeatures = {};

if (!token) {
    window.location.href = "login.html";
}

//==============================
// CARGAR COMERCIO
//==============================

async function saveProduct() {

    try {

        const formData = new FormData();

        formData.append("business_id", currentBusinessId);

        formData.append(
            "name",
            document.getElementById("productName").value
        );

        formData.append(
            "description",
            document.getElementById("productDescription").value
        );

        formData.append(
            "price",
            document.getElementById("productPrice").value
        );

        formData.append(
            "stock",
            document.getElementById("productStock").value
        );

        formData.append(
            "category_id",
            document.getElementById("productCategory").value
        );

        const imageFile =
            document.getElementById("productImage").files[0];

        if(imageFile){

            formData.append(
                "image",
                imageFile
            );

        }else{

            // Mantener la imagen anterior
            const product =
                products.find(
                    p => p.id == editingProductId
                );

            if(product){

                formData.append(
                    "image",
                    product.image
                );

            }

        }

        if(editingProductId){

            await fetch(

                `${CONFIG.API_URL}/products/${editingProductId}`,

                {

                    method:"PUT",

                    body:formData

                }

            );

        }else{

            await fetch(

                `${CONFIG.API_URL}/products`,

                {

                    method:"POST",

                    body:formData

                }

            );

        }

        closeModal();

        loadProducts();

    }catch(error){

        console.log(error);

    }

}

async function loadBusiness() {

    try {

        const response = await fetch(

            `${CONFIG.API_URL}/businesses/user/${user.id}`

        );

        const business = await response.json();

        currentBusinessId = business.id;

        await loadProducts();

    } catch (error) {

        console.log(error);

    }

}

async function loadBusinessFeatures() {

    try {

        const response = await fetch(

            `${CONFIG.API_URL}/businesses/${currentBusinessId}/features`

        );

        businessFeatures = await response.json();

    } catch (error) {

        console.log(error);

    }

}

//==============================
// CARGAR PRODUCTOS
//==============================

async function loadProducts() {

    try {

        const response = await fetch(

            `${CONFIG.API_URL}/businesses/${currentBusinessId}/products`

        );

        products = await response.json();

        filteredProducts = [...products];

        updateStats();

        renderProducts();

    }

    catch (error) {

        console.log(error);

    }

}

//==============================
// ESTADISTICAS
//==============================

function updateStats(){

    document.getElementById("totalProducts").textContent =
        products.length;

    document.getElementById("activeProducts").textContent =
        products.filter(p=>p.stock>0).length;

    document.getElementById("outStockProducts").textContent =
        products.filter(p=>p.stock==0).length;

    document.getElementById("expiredProducts").textContent =
        products.filter(p=>p.expired).length;

}

//==============================
// DIBUJAR PRODUCTOS
//==============================

function renderProducts() {

    const container =
        document.getElementById("productsContainer");

    container.innerHTML = "";

    filteredProducts.forEach(product => {

        container.innerHTML += `

        <div class="product-row">

            <img
                src="${
                    product.image
                        ? `${CONFIG.getImageUrl(product.image)}`
                        : "assets/images/default-product.png"
                }"
                class="product-thumb">

            <div class="product-main">

                <div class="product-title">
                    ${product.name}
                </div>

                <div class="product-meta">

                    <span>$${product.price}</span>

                    <span>•</span>

                    <span>Stock: ${product.stock}</span>

                    <span class="product-status
                        ${product.stock > 0
                            ? "status-active"
                            : "status-outstock"}">

                        ${product.stock > 0
                            ? "Activa"
                            : "Sin stock"}

                    </span>

                </div>

            </div>

            <div class="product-actions">

                ${
                    businessFeatures.featuredRemaining > 0 || product.featured
                    ? `
                        <button
                            class="featured-btn"
                            onclick="toggleFeatured(${product.id}, ${product.featured})">

                            ${
                                product.featured
                                    ? "⭐ Quitar destaque"
                                    : "⭐ Destacar"
                            }

                        </button>
                    `
                    : ""
                }

                <button
                    class="edit-btn"
                    onclick="editProduct(${product.id})">

                    Editar

                </button>

                <button
                    class="delete-btn"
                    onclick="deleteProduct(${product.id})">

                    Eliminar

                </button>

            </div>

        </div>

        `;

    });

}

function openModal() {
    document.getElementById("editModal").classList.remove("hidden");
}

function closeModal() {
    document.getElementById("editModal").classList.add("hidden");
}

function clearModal() {

    document.getElementById("productName").value = "";
    document.getElementById("productDescription").value = "";
    document.getElementById("productPrice").value = "";
    document.getElementById("productStock").value = "";
    document.getElementById("productCategory").value = "";

    const image = document.getElementById("productImage");
    const preview = document.getElementById("imagePreview");

    image.value = "";
    preview.src = "";
    preview.classList.add("hidden");
}

document
    .getElementById("closeModal")
    .addEventListener("click", closeModal);

//==============================
// BUSCADOR
//==============================

document
.getElementById("searchInput")
.addEventListener("input",filterProducts);

document
.getElementById("statusFilter")
.addEventListener("change",filterProducts);

function filterProducts(){

    const search =
        document
        .getElementById("searchInput")
        .value
        .toLowerCase();

    const status =
        document
        .getElementById("statusFilter")
        .value;

    filteredProducts = products.filter(product=>{

        const matchesName =
            product.name
            .toLowerCase()
            .includes(search);

        let matchesStatus = true;

        if(status=="active"){

            matchesStatus =
                product.stock>0;

        }

        if(status=="outstock"){

            matchesStatus =
                product.stock==0;

        }

        return matchesName && matchesStatus;

    });

    renderProducts();

}

function newProduct() {

    editingProductId = null;

    clearModal();
    openModal();
}


//==============================
// CARGAMOS CATEGORIAS
//==============================


async function loadProductCategories() {

    try {

        const response =
            await fetch(`${CONFIG.API_URL}/categories`);

        const categories =
            await response.json();

        const select =
            document.getElementById("productCategory");

        select.innerHTML =
            '<option value="">Seleccionar categoría</option>';

        categories.forEach(category => {

            select.innerHTML += `
                <option value="${category.id}">
                    ${category.name}
                </option>
            `;

        });

    } catch(error) {

        console.log(error);

    }

}


//==============================
// EDITAR
//==============================

function editProduct(id) {

    const product = products.find(p => p.id == id);

    if (!product) return;

    editingProductId = id;

    document.getElementById("productName").value =
        product.name;

    document.getElementById("productDescription").value =
        product.description;

    document.getElementById("productPrice").value =
        product.price;

    document.getElementById("productStock").value =
        product.stock;

    document.getElementById("productCategory").value =
        product.category_id || "";

    // Mostrar la imagen actual
    const preview =
        document.getElementById("imagePreview");

    console.log(product);

    if (product.image) {

        preview.src = product.image;

        preview.classList.remove("hidden");

    } else {

        preview.src = "";

        preview.classList.add("hidden");

    }

    openModal();

}

//==============================
// ELIMINAR
//==============================

async function deleteProduct(id){

    if(!confirm("¿Eliminar esta publicación?"))
        return;

    try{

        await fetch(

            `${CONFIG.API_URL}/products/${id}`,

            {
                method:"DELETE"
            }

        );

        loadProducts();

    }

    catch(error){

        console.log(error);

    }

}

async function toggleFeatured(id, featured){


    try{

        const response = await fetch(

            `${CONFIG.API_URL}/products/${id}/featured`,

            {

                method: "PUT",

                headers:{
                    "Content-Type":"application/json"
                },

                body: JSON.stringify({

                    featured: !featured

                })

            }

        );

        const data = await response.json();

        if(!response.ok){

            alert(data.error);

            return;

        }

        await loadBusinessFeatures();

        await loadProducts();

    }
    catch(error){

        console.log(error);

    }

}

document.getElementById("productImage").addEventListener("change", function () {

    const file = this.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = function (e) {

        const preview = document.getElementById("imagePreview");

        preview.src = e.target.result;

        preview.classList.remove("hidden");

    };

    reader.readAsDataURL(file);

});

function goBack(){

    history.back();

}

async function init(){

    await loadProductCategories();

    await loadBusiness();

    await loadBusinessFeatures();

    renderProducts();

}

init();


