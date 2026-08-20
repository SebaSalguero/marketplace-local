let selectedRating = 5;
let myReview = null;
const params =
  new URLSearchParams(
    window.location.search
  );

let businessId = null;

const productId =
  params.get("id");

let currentProduct = null;

let businessMap = null;

loadProduct();

/* ------------------- */
/* LOAD PRODUCT */
/* ------------------- */

async function loadProduct(){

  try{

    const token =
      localStorage.getItem(
        "token"
      );


    const res = await fetch(

      `${CONFIG.API_URL}/products/${productId}`,

      {
        headers:{
          Authorization:
            token
              ? `Bearer ${token}`
              : ""
        }
      }

    );


    currentProduct =
      await res.json();


    const product =
      currentProduct;


    console.log(product);


    businessId =
      product.business_id;


    renderProduct(product);


    renderBusinessInfo(product);


    // Mostrar resumen de calificación
    renderReviews(product);


    // Cargar opiniones de usuarios
    loadBusinessReviews();


    initTabs();


    loadSellerProducts(
      product.business_id
    );


    loadRelatedProducts();


  }catch(error){

    console.log(error);

  }

}

/* ------------------- */
/* RENDER PRODUCT */
/* ------------------- */

function renderProduct(product){

  document.getElementById(
    "storeName"
  ).textContent = product.business_name;

  const container =
    document.getElementById(
      "productContainer"
    );

  container.innerHTML = `

    <!-- GALERIA -->

    <div class="product-gallery">

      <img
        src="${
          product.image
            ? `${CONFIG.getImageUrl(product.image)}`
            : "https://placehold.co/600"
        }"

        id="mainImage"

        class="main-image"
      >

    </div>

    <!-- INFORMACION -->

    <div class="product-details">

      <div class="product-price-row">

        <h2 class="product-price-detail">
          $${product.price}
        </h2>

        <div class="product-actions">

          <!-- FAVORITO -->
          <button
            class="favorite-inline-btn"
            onclick="toggleFavorite(${product.id})"
          >

            <img
              id="favoriteIcon"
              class="favorite-icon"
              src="assets/icons/${
                product.is_favorite
                  ? "favoritorojo.png"
                  : "favoritoblanco.png"
              }"
            >

            <span id="favoriteCount">
              ${product.favorite_count}
            </span>

          </button>

          <!-- COMPARTIR -->
          <button
            class="share-inline-btn"
            onclick="shareProduct()"
          >
            <img
              src="assets/icons/logo-compartir.png"
              class="share-icon"
              alt="Compartir"
            >
          </button>

        </div>

      </div>

      <div class="product-title-row">

        <h1>
          ${product.name}
        </h1>

        <button
          class="whatsapp-btn"
          onclick="
            contactWhatsApp(
              '${product.name}',
              '${product.whatsapp}'
            )
          "
        >
          Consultar
        </button>

      </div>

      <div class="store-card">

        <span class="store-title">
          Encontralo en
        </span>

        <h3>
          ${product.business_name}
        </h3>

        <p>
          ${product.address || ""}
        </p>

      </div>

      <div class="seller-box">

        <img
          src="${
            product.business_logo
              ? `${CONFIG.getImageUrl(product.business_logo)}`
              : "https://placehold.co/100"
          }"
          class="seller-logo"
          onclick="openBusiness(${product.business_id})"
        >

        <div class="seller-info">

          <h3>
            ${product.business_name}
            ${product.verified ? "✔" : ""}
          </h3>

          <p id="followersCount">
            ${product.followers_count} seguidores
          </p>

        </div>

        <button
          id="followBtn"
          class="follow-btn"
          onclick="toggleFollow(${product.business_id})"
        >
          ${product.following ? "Siguiendo" : "Seguir"}
        </button>

      </div>

      <div class="product-description-box">

        <h3>
          Detalle del producto
        </h3>

        <p>
          ${product.description || "Sin descripción"}
        </p>

      </div>

    </div>

  `;
}

function renderBusinessInfo(product){

  const container =
    document.getElementById(
      "businessInfo"
    );

  const openMap =
    `https://www.google.com/maps/search/?api=1&query=${product.latitude},${product.longitude}`;

  container.innerHTML = `

    <div class="business-info-page">

      <div
        class="map-link"
        onclick="window.open('${openMap}','_blank')"
      >

        <div
          id="businessMap"
          class="business-map">
        </div>

      </div>

      <div class="business-card">

        <h2>${product.business_name}</h2>

        <p class="address-row">
          <img
            src="assets/icons/ubicacion.png"
            class="location-icon"
          >
          <span>
            ${product.address}
          </span>
        </p>

        <hr>

        <h3>Contacto</h3>

        <p>
          WhatsApp: ${product.whatsapp}
        </p>

        <p>
          ${product.city}
        </p>

      </div>

    </div>

  `;

}

function createBusinessMap(product){

  if(businessMap){
    return;
  }

  businessMap = L.map("businessMap",{

    zoomControl:false,

    dragging:false,

    scrollWheelZoom:false,

    doubleClickZoom:false,

    touchZoom:false,

    boxZoom:false,

    keyboard:false

  }).setView(

    [
      product.latitude,
      product.longitude
    ],

    17

  );

  L.tileLayer(

    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",

    {
      attribution:""
    }

  ).addTo(businessMap);

  const logoIcon = L.divIcon({

      className: "",

      html: `

          <div class="business-marker">

              <div class="marker-logo">

                  
                  <img
                      src="${
                          product.business_logo
                            ? `${CONFIG.getImageUrl(product.business_logo)}`
                            : "assets/icons/store.png"
                      }"
                  >
                  

              </div>

              <div class="marker-pointer"></div>

          </div>

      `,

      iconSize: [70,90],

      iconAnchor: [35,90]

  });

  L.marker(

      [
          product.latitude,
          product.longitude
      ],

      {
          icon: logoIcon
      }

  )
  .addTo(businessMap)
  .bindPopup(
      `<b>${product.business_name}</b>`
  )
  

    setTimeout(()=>{

      businessMap.invalidateSize();

    },100);




}

async function loadBusinessReviews(){

    try{

        if(!businessId){
            return;
        }


        const token =
            localStorage.getItem("token");


        const response =
            await fetch(
                `${CONFIG.API_URL}/businesses/${businessId}/reviews`,
                {
                    headers:{
                        Authorization:
                            token
                            ? `Bearer ${token}`
                            : ""
                    }
                }
            );


        if(!response.ok){

            throw new Error(
                "Error obteniendo reseñas"
            );

        }

        const data =
            await response.json();

        renderReviews(data);

        renderReviewList(data.reviews);

        await loadMyReview();


    }catch(error){

        console.log(
            "Error cargando reseñas:",
            error
        );

    }

}

function renderReviews(data){

  const container =
    document.getElementById(
      "reviewsTab"
    );

  const rating =
    Number(data.rating || 0);

  const reviewsCount =
    Number(data.reviews_count || 0);

  const stars =
    "★".repeat(Math.round(rating)) +
    "☆".repeat(5 - Math.round(rating));

  container.innerHTML = `

    <div class="reviews-box">

      <h2>

        Calificación del comercio

      </h2>

      <div class="score">

        ${rating.toFixed(1)}

      </div>

      <div class="review-stars">

        ${stars}

      </div>

      <p>

        ${
          reviewsCount === 1
          ? "1 reseña"
          : `${reviewsCount} reseñas`
        }

      </p>

      ${
        reviewsCount === 0
        ? `
          <p class="empty-review">
            Este comercio todavía no tiene reseñas.
            Sé el primero en dejar tu opinión.
          </p>
        `
        : ""
      }

      <hr>

      <h3>

      </h3>

      <div id="myReviewContainer"></div>

      <div id="reviewsList">

      </div>

    </div>

    

  `;

}

function renderMyReview(review) {

    const container =
        document.getElementById(
            "myReviewContainer"
        );

    if (!container) {
        return;
    }

    if (!review) {

        container.innerHTML = `

            <div class="my-review-box">

                <h3>

                    Tu reseña

                </h3>

                <div
                    id="ratingSelector"
                    class="rating-selector"
                >

                    <span onclick="selectRating(1)">☆</span>
                    <span onclick="selectRating(2)">☆</span>
                    <span onclick="selectRating(3)">☆</span>
                    <span onclick="selectRating(4)">☆</span>
                    <span onclick="selectRating(5)">☆</span>

                </div>

                <textarea
                    id="reviewComment"
                    placeholder="Contá cómo fue tu experiencia..."
                ></textarea>

                <button
                    class="publish-review-btn"
                    onclick="saveReview()"
                >

                    Publicar reseña

                </button>

            </div>

        `;

        setTimeout(()=>{

            selectRating(selectedRating);

        },0);

        return;

    }

    container.innerHTML = `

        <div class="my-review-box">

            <h3>

                Tu reseña

            </h3>

            <div class="score">

                ${review.rating} ★

            </div>

            <p>

                ${review.comment || ""}

            </p>

            ${
                review.owner_reply
                ? `
                    <div class="owner-reply">

                        <strong>

                            Respuesta del comercio

                        </strong>

                        <p>

                            ${review.owner_reply}

                        </p>

                    </div>
                `
                : ""
            }

            <div class="review-actions">

                <button
                    class="edit-review-btn"
                    onclick="editReview()">

                    Editar reseña

                </button>

                <button
                    class="delete-review-btn"
                    onclick="deleteReview()">

                    Eliminar

                </button>

            </div>

        </div>

    `;

}

function editReview(){

    renderMyReview(null);

    selectedRating = myReview.rating;

    setTimeout(()=>{

        selectRating(selectedRating);

        document.getElementById(
            "reviewComment"
        ).value =
            myReview.comment || "";

    },0);

}

async function deleteReview(){

    if(
        !confirm(
            "¿Eliminar tu reseña?"
        )
    ){
        return;
    }

    const token =
        localStorage.getItem("token");

    try{

        const response =
            await fetch(

                `${CONFIG.API_URL}/businesses/${businessId}/reviews`,

                {

                    method:"DELETE",

                    headers:{

                        Authorization:
                            `Bearer ${token}`

                    }

                }

            );

        const data =
            await response.json();

        if(!response.ok){

            alert(
                data.message
            );

            return;

        }

        myReview = null;

        await loadBusinessReviews();

    }catch(error){

        console.log(error);

    }

}

async function saveReview(){

    const token =
        localStorage.getItem("token");

    if(!token){

        alert("Debés iniciar sesión.");

        return;

    }

    const comment =
        document
            .getElementById("reviewComment")
            .value
            .trim();

    try{

        if(selectedRating < 1){

            alert("Seleccioná una calificación.");

            return;

        }

        const response =
            await fetch(

                `${CONFIG.API_URL}/businesses/${businessId}/reviews`,

                {

                    method:"POST",

                    headers:{

                        "Content-Type":"application/json",

                        Authorization:
                            `Bearer ${token}`

                    },

                    body:JSON.stringify({

                        rating:selectedRating,

                        comment

                    })

                }

            );

        const data =
            await response.json();

        if(!response.ok){

            alert(
                data.message ||
                "No se pudo guardar la reseña."
            );

            return;

        }



        // Recargar reseñas
        await loadBusinessReviews();

    }catch(error){

        console.log(error);

        alert(
            "Error al guardar la reseña."
        );

    }

}

function selectRating(rating){

    selectedRating = rating;

    const stars =
        document.querySelectorAll(
            "#ratingSelector span"
        );

    stars.forEach((star,index)=>{

        star.textContent =
            index < rating
                ? "★"
                : "☆";

    });

}

function renderReviewList(reviews){

  const container =
    document.getElementById(
      "reviewsList"
    );

  if(!container){
    return;
  }

  if(reviews.length === 0){

    container.innerHTML = `

      <p class="empty-review">

        No hay opiniones todavía.

      </p>

    `;

    return;

  }

  container.innerHTML = "";

  reviews.forEach(review=>{

      container.innerHTML += `

          <div class="review-card">

              <div class="review-header">

                  <strong>

                      ${review.username}

                  </strong>

                  <span class="review-date">

                      ${formatDate(review.created_at)}

                  </span>

              </div>

              <div class="review-stars">

                  ${"★".repeat(review.rating)}
                  ${"☆".repeat(5-review.rating)}

              </div>

              ${
                  review.comment
                  ? `
                      <p class="review-comment">

                          ${review.comment}

                      </p>
                  `
                  : ""
              }

              ${
                  review.owner_reply
                  ? `
                      <div class="owner-reply">

                          <strong>

                              ${currentProduct.business_name}

                          </strong>

                          <p>

                              ${review.owner_reply}

                          </p>

                      </div>
                  `
                  : ""
              }

          </div>

      `;

  });

}

async function loadMyReview() {

    const token =
        localStorage.getItem("token");

    if (!token) {
        return;
    }

    try {

        const response = await fetch(

            `${CONFIG.API_URL}/businesses/${businessId}/my-review`,

            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }

        );

        myReview = await response.json();

        renderMyReview(myReview);

    } catch (error) {

        console.log(
            "Error cargando mi reseña:",
            error
        );

    }

}

function formatDate(date){

    return new Date(date).toLocaleDateString(
        "es-AR",
        {
            day:"numeric",
            month:"long",
            year:"numeric"
        }
    );

}

function goBack() {

  const ref = document.referrer;

  // si vino de tu propio sitio
  if (ref && ref.includes(window.location.host)) {
    history.back();
  } else {
    window.location.href = "index.html";
  }
}


async function shareProduct() {

  const product = currentProduct;

  const url = window.location.href;

  const title = product.name;

  const text = `Mirá este producto: ${product.name} - $${product.price}`;

  // 1. Web Share API (mobile + algunos desktop)
  if (navigator.share) {

    try {

      await navigator.share({
        title,
        text,
        url
      });

      return;

    } catch (err) {
      console.log("Share cancelado", err);
    }
  }

  // 2. Fallback (copiar link)
  try {

    await navigator.clipboard.writeText(url);

    alert("Link copiado al portapapeles");

  } catch (err) {

    console.log("No se pudo copiar", err);

    prompt("Copiá este link:", url);

  }
}

/* ------------------- */
/* SELLER PRODUCTS */
/* ------------------- */

async function loadSellerProducts(
  businessId
){

  try{

    const res = await fetch(

      `${CONFIG.API_URL}/businesses/${businessId}/products`

    );

    const products =
      await res.json();

    renderMiniProducts(
      products.filter(

        p =>
          p.id != productId

      ),

      "sellerProducts"
    );

  }catch(error){

    console.log(error);

  }

}

/* ------------------- */
/* RELATED */
/* ------------------- */

async function loadRelatedProducts(){

  try{

    const res = await fetch(

      `${CONFIG.API_URL}/products/${productId}/related`

    );

    const products =
      await res.json();

    renderMiniProducts(
      products,
      "relatedProducts"
    );

  }catch(error){

    console.log(error);

  }

}

/* ------------------- */
/* MINI PRODUCTS */
/* ------------------- */

function renderMiniProducts(
  products,
  containerId
){

  const container =
    document.getElementById(
      containerId
    );

  container.innerHTML = "";

  if(
    products.length === 0
  ){

    container.innerHTML = `

      <p class="empty-text">

        No hay productos

      </p>

    `;

    return;

  }

  products.forEach(product => {

    container.innerHTML += `

      <div
        class="product-card"

        onclick="
          openProduct(
            ${product.id}
          )
        "
      >

        <img
          src="${CONFIG.getImageUrl(product.image)}"
          class="product-image"
        >

        <div class="product-content">

          <h3>
            ${product.name}
          </h3>

          <p class="product-price">

            $${product.price}

          </p>

        </div>

      </div>

    `;

  });

}

/* ------------------- */
/* HELPERS */
/* ------------------- */

function openProduct(id){

  window.location.href =
    `product.html?id=${id}`;

}

function openBusiness(id){

  window.location.href =
    `business.html?id=${id}`;

}

function contactWhatsApp(
  productName,
  phone
){

  const message =

    `Hola! Me interesa el producto: ${productName}`;

  const url =

    `https://wa.me/54${phone}?text=${encodeURIComponent(message)}`;

  window.open(
    url,
    "_blank"
  );

}

/* ------------------- */
/* FOLLOW BUSINESS */
/* ------------------- */

async function toggleFollow(
  businessId
){

  const token =
    localStorage.getItem(
      "token"
    );

  if(!token){

    alert(
      "Inicia sesión"
    );

    return;

  }

  try{

    const res = await fetch(

      `${CONFIG.API_URL}/business-followers/${businessId}`,

      {
        method:"POST",

        headers:{
          Authorization:
            `Bearer ${token}`
        }
      }

    );

    const data =
      await res.json();

    const btn =
      document.getElementById(
        "followBtn"
      );

    const followers =
      document.getElementById(
        "followersCount"
      );

    let total =
      parseInt(
        followers.innerText
      );

    if(data.following){

      btn.innerText =
        "Siguiendo";

      total++;

    }else{

      btn.innerText =
        "Seguir";

      total--;

    }

    followers.innerText =
      `${total} seguidores`;

  }catch(error){

    console.log(error);

  }

}

async function loadFollowStatus(
  businessId
){

  const token =
    localStorage.getItem(
      "token"
    );

  if(!token){
    return;
  }

  try{

    const res = await fetch(

      `${CONFIG.API_URL}/business-followers/status/${businessId}`,

      {
        headers:{
          Authorization:
            `Bearer ${token}`
        }
      }

    );

    const data =
      await res.json();

    const btn =
      document.getElementById(
        "followBtn"
      );

    if(
      btn &&
      data.following
    ){

      btn.innerText =
        "Siguiendo";

    }

  }catch(error){

    console.log(error);

  }

}

async function toggleFavorite(productId){

  const token =
    localStorage.getItem("token");

  if(!token){
    alert("Inicia sesión");
    return;
  }

  try{

    const res = await fetch(
      `${CONFIG.API_URL}/favorites/${productId}`,
      {
        method:"POST",
        headers:{
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await res.json();

    const icon = document.getElementById("favoriteIcon");
    const count = document.getElementById("favoriteCount");
    const btn = icon.closest("button");

    let total = Number(count.innerText);

    if(data.favorited){

      icon.src = "assets/icons/favoritorojo.png";
      total++;

      // 👇 estado visual activo
      btn.classList.add("active-like");

    } else {

      icon.src = "assets/icons/favoritoblanco.png";
      total--;

      // 👇 quitar estado activo
      btn.classList.remove("active-like");

    }

    count.innerText = total;

    // 👇 animación tipo Instagram
    btn.classList.remove("like-anim");
    void btn.offsetWidth;
    btn.classList.add("like-anim");

  }catch(error){
    console.log(error);
  }

}

/* ------------------- */
/* TABS */
/* ------------------- */

function initTabs(){

  const buttons =
    document.querySelectorAll(
      ".tab-btn"
    );

  buttons.forEach(button=>{

    button.addEventListener(
      "click",
      ()=>{

        buttons.forEach(btn=>
          btn.classList.remove(
            "active"
          )
        );

        document
          .querySelectorAll(
            ".tab-content"
          )
          .forEach(tab=>

            tab.classList.remove(
              "active"
            )

          );

        button.classList.add(
          "active"
        );

        const tab =
          button.dataset.tab;

        const tabContent =
          document.getElementById(
            `${tab}Tab`
          );

        tabContent.classList.add(
          "active"
        );

        if(

          tab === "business" &&

          !businessMap

        ){

          createBusinessMap(
            currentProduct
          );

        }

      }

    );

  });

}




