const params = new URLSearchParams(
  window.location.search
);

const businessId = params.get("id");



async function loadBusiness() {

  try {

    const response = await fetch(

      `${CONFIG.API_URL}/businesses/${businessId}`

    );

    const business =
      await response.json();

    renderBusiness(business);

  } catch (error) {

    console.log(error);

  }

}



async function loadProducts() {

  try {

    const response = await fetch(

      `${CONFIG.API_URL}/businesses/${businessId}/products`

    );

    const products =
      await response.json();

    renderProducts(products);

  } catch (error) {

    console.log(error);

  }

}



function renderBusiness(business) {

  const container = document.getElementById("businessContainer");



  container.innerHTML = `

  <button class="back-btn" onclick="goBack()">
      <img src="assets/icons/back.png" class="back-icon">
  </button>

  <div
      class="business-banner"
      style="background-image:url('${business.banner ? CONFIG.getImageUrl(business.banner) : ""}')"
  >

      <div class="banner-overlay"></div>

  </div>

  <div class="business-card">

      <div class="business-logo-wrapper">

          <img
              src="${business.logo ? CONFIG.getImageUrl(business.logo) : "https://placehold.co/160"}"
              class="business-logo"
          >

      </div>

      <div class="business-info">

          <h1>

              ${business.name}

              ${business.verified
                  ? `<img
                      src="assets/icons/verified.png"
                      class="verified-icon"
                  >`
                  : ""
              }

          </h1>

          <p class="business-description">

              ${business.description || ""}

          </p>

          <div class="business-meta">

              <span>

                  <img
                      src="assets/icons/comercios.png"
                      class="meta-icon"
                  >

                  ${business.category || "Sin rubro"}

              </span>

              <span>

                  <img
                      src="assets/icons/ubicacion.png"
                      class="meta-icon"
                  >

                  ${business.city || ""}

              </span>

          </div>

          <div class="business-actions">

              ${business.instagram ?

              `<a
                  href="https://instagram.com/${business.instagram}"
                  target="_blank"
                  class="social-btn"
              >

                  <img
                      src="assets/icons/instagram.png"
                      class="social-icon"
                  >

              </a>`

              : ""}

              ${business.facebook ?

              `<a
                  href="${business.facebook}"
                  target="_blank"
                  class="social-btn"
              >

                  <img
                      src="assets/icons/facebook.png"
                      class="social-icon"
                  >

              </a>`

              : ""}

          </div>

      </div>

  </div>

  <div class="floating-whatsapp">

      <a
          href="https://wa.me/54${business.whatsapp}"
          target="_blank"
      >

          <img
              src="assets/icons/WhatsApp.png"
              class="whatsapp-icon"
          >

      </a>

  </div>

  `;

}



function renderProducts(products) {

  const container =
    document.getElementById(
      "productsContainer"
    );

  container.innerHTML = "";

  products.forEach(product => {

    container.innerHTML += `

      <div
        class="product-card"
        onclick="openProduct(${product.id})"
      >

        <img
          src="${CONFIG.getImageUrl(product.image)}"
          class="product-image"
        />

        <div class="product-content">

          <h3>
            ${product.name}
          </h3>

          <p>
            $${product.price}
          </p>

        </div>

      </div>

    `;

  });

}

function openProduct(id){

  window.location.href =
    `product.html?id=${id}`;

}

function goBack(){

    if(document.referrer){

        history.back();

    }else{

        window.location.href = "index.html";

    }

}



loadBusiness();

loadProducts();


