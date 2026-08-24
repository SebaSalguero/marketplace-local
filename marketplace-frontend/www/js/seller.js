let editingProductId = null;
let currentPublicationType = "product";

const user = JSON.parse(
  localStorage.getItem("user")
);

let currentBusinessId = null;

const token =
  localStorage.getItem("token");

let currentSellerBanner = 0;

let sellerBannerInterval = null;

if (!token) {

  window.location.href =
    "login.html";

}

async function loadSellerBanners(){

  try{

    const res =
      await fetch(
        `${CONFIG.API_URL}/banners?type=seller`
      );

    const banners =
      await res.json();

    renderSellerBanners(
      banners.filter(
        banner =>
          !banner.type ||
          banner.type === "seller"
      )
    );

  }catch(error){

    console.log(error);

  }

}

function renderSellerBanners(banners){

  const container =
    document.getElementById(
      "sellerBannersContainer"
    );

  if(!container){
    return;
  }

  if(!banners.length){

    container.innerHTML =
      "<h2>CUENTAS PREMIUM</h2>";

    return;

  }

  container.innerHTML = "";

  banners.forEach(banner => {

    let bannerLink =
      banner.link || "#";

    if(
      bannerLink !== "#" &&
      !bannerLink.startsWith("http")
    ){

      bannerLink =
        "https://" + bannerLink;

    }

    container.innerHTML += `

      <a
        href="${bannerLink}"
        target="_blank"
        class="seller-banner-link"
      >

        <img
          src="${CONFIG.getImageUrl(banner.image)}"
          alt="${banner.title || "Banner seller"}"
          class="seller-banner-image"
        >

      </a>

    `;

  });

  startSellerBannerCarousel();

}

function startSellerBannerCarousel(){

  const container =
    document.getElementById(
      "sellerBannersContainer"
    );

  const banners =
    document.querySelectorAll(
      ".seller-banner-link"
    );

  if(sellerBannerInterval){

    clearInterval(
      sellerBannerInterval
    );

  }

  if(banners.length <= 1){
    return;
  }

  currentSellerBanner = 0;

  container.scrollTo({
    left:0,
    behavior:"auto"
  });

  sellerBannerInterval =
    setInterval(() => {

      currentSellerBanner++;

      if(
        currentSellerBanner >=
        banners.length
      ){

        currentSellerBanner = 0;

      }

      container.scrollTo({

        left:
          banners[currentSellerBanner]
          .offsetLeft,

        behavior:"smooth"

      });

    }, 4000);

}

async function loadMyBusiness() {



  try {

    const response = await fetch(

      `${CONFIG.API_URL}/businesses/user/${user.id}`

    );

    const business =
      await response.json();

    if (!business) {

      document
        .getElementById("noBusiness")
        .classList.remove("hidden");

      return;

    }

    currentBusinessId = business.id;

    window.currentBusiness = business;

    selectedBusinessCategory = business.category;

    const categoryObj = businessCategoriesCache.find(
      c => c.id == business.category
    );

    if (categoryObj) {
      document.getElementById("businessCategoryButton").textContent =
        categoryObj.name;

      document.getElementById("editBusinessCategoryButton").textContent =
        categoryObj.name;
    }

    document.getElementById(
      "editBusinessName"
    ).value = business.name || "";

    document.getElementById(
      "editBusinessDescription"
    ).value = business.description || "";

    document.getElementById(
      "editBusinessCategorySelect"
    ).value = business.category || "";

    document.getElementById(
      "editBusinessCity"
    ).value = business.city || "";

    document.getElementById(
      "editBusinessAddress"
    ).value = business.address || "";

    document.getElementById(
      "editBusinessWhatsapp"
    ).value = business.whatsapp || "";

    document.getElementById(
      "editBusinessInstagram"
    ).value = business.instagram || "";

    document.getElementById(
      "editBusinessFacebook"
    ).value = business.facebook || "";

    document.getElementById(
      "businessTitle"
    ).textContent = business.name;

    document.getElementById(
      "sidebarBusinessName"
    ).textContent = business.name;

    document.getElementById(
      "sidebarBusinessCategory"
    ).textContent =
        business.category || "";

    const sidebarLogo =
        document.getElementById("sidebarBusinessLogo");

    sidebarLogo.src =
        business.logo
          ? `${CONFIG.getImageUrl(business.logo)}`
          : "assets/icons/store.png";


    loadSellerProducts();

  } catch (error) {

    console.log(error);

  }

}




async function loadSellerProducts() {

  try {

    const response = await fetch(

      `${CONFIG.API_URL}/businesses/${currentBusinessId}/products`

    );

    const products = await response.json();

    window.products = products;

    updateDashboardStats(products);


  } catch (error) {

    console.log(error);

  }

}



function updateDashboardStats(products){

    const total = products.length;

    const active =
        products.filter(p => p.stock > 0).length;

    const outStock =
        products.filter(p => p.stock <= 0).length;

    document.getElementById("dashboardTotal").textContent =
        total;

    document.getElementById("dashboardActive").textContent =
        active;

    document.getElementById("dashboardOutStock").textContent =
        outStock;

}

function openBusinessModal() {

  document
    .getElementById("businessModal")
    .classList.remove("hidden");

}



function closeBusinessModal() {

  document
    .getElementById("businessModal")
    .classList.add("hidden");

}

async function updateBusiness() {

  try {

    const formData = new FormData();

    formData.append(

      "name",

      document.getElementById(
        "editBusinessName"
      ).value

    );

    formData.append(

      "description",

      document.getElementById(
        "editBusinessDescription"
      ).value

    );

    formData.append(
      "category",
      selectedBusinessCategory
    );

    formData.append(

      "city",

      document.getElementById(
        "editBusinessCity"
      ).value

    );

    formData.append(
      "address",
      document.getElementById("editBusinessAddress").value
    );

    formData.append(

      "whatsapp",

      document.getElementById(
        "editBusinessWhatsapp"
      ).value

    );

    formData.append(

      "instagram",

      document.getElementById(
        "editBusinessInstagram"
      ).value

    );

    formData.append(

      "facebook",

      document.getElementById(
        "editBusinessFacebook"
      ).value

    );




    const logoFile = document.getElementById(
      "editBusinessLogo"
    ).files[0];

    if (logoFile) {

      formData.append(
        "logo",
        logoFile
      );

    }



    const bannerFile = document.getElementById(
      "editBusinessBanner"
    ).files[0];

    if (bannerFile) {

      formData.append(
        "banner",
        bannerFile
      );

    }

 /* ----- BUSCAMOS COORDENADAS ------ */

    const address =
      document.getElementById(
        "editBusinessAddress"
      ).value;

    const city =
      document.getElementById(
        "editBusinessCity"
      ).value;

    const geoResponse = await fetch(

      `${CONFIG.API_URL}/geocode?address=${encodeURIComponent(address)}&city=${encodeURIComponent(city)}`

    );

    const geo =
      await geoResponse.json();

    if(geo){

      formData.append(
        "latitude",
        geo.latitude
      );

      formData.append(
        "longitude",
        geo.longitude
      );

    }



    await fetch(

      `${CONFIG.API_URL}/businesses/${currentBusinessId}`,

      {

        method: "PUT",

        body: formData

      }

    );



    closeEditBusinessModal();

    loadMyBusiness();

  } catch (error) {

    console.log(error);

  }

}

function openBusiness() {

  window.location.href =

    `business.html?id=${currentBusinessId}`;

}


async function loadProductCategories(type = "product") {

  try {

    const response = await fetch(
      `${CONFIG.API_URL}/categories?type=${type}`
    );

    const categories =
      await response.json();

    const select =
      document.getElementById("productCategory");

    select.innerHTML = "";

    categories.forEach(category => {

      select.innerHTML += `
        <option value="${category.id}">
          ${category.name}
        </option>
      `;

    });

  } catch(error){

    console.log(error);

  }

}




function openEditModal(productId){

    const product =
        window.products.find(p => p.id == productId);

    if(!product) return;

    editingProductId = product.id;

    document.getElementById("productName").value =
        product.name;

    document.getElementById("productDescription").value =
        product.description;

    document.getElementById("productPrice").value =
        product.price;

    document.getElementById("productStock").value =
        product.stock;

    document.getElementById("productCategory").value =
        product.category_id;

    const preview =
        document.getElementById("imagePreview");

    preview.src = CONFIG.getImageUrl(product.image);

    preview.classList.remove("hidden");

    openModal();

}


async function deleteProduct(productId) {

  try {

    await fetch(

      `${CONFIG.API_URL}/products/${productId}`,

      {
        method: "DELETE"
      }

    );

    loadSellerProducts();

  } catch (error) {

    console.log(error);

  }

}

function openModal() {

  document
    .getElementById("productModal")
    .classList.remove("hidden");

  changePublicationType("product");

}

function closeModal() {

  document
    .getElementById("productModal")
    .classList.add("hidden");

  resetForm();

}

function changePublicationType(type){

    currentPublicationType = type;

    const tabs = document.querySelectorAll(
        "#productModal .publication-tab"
    );

    tabs.forEach(tab =>
        tab.classList.remove("active")
    );

    const activeTab = document.querySelector(
        `#productModal .publication-tab[data-type="${type}"]`
    );

    activeTab.classList.add("active");

    document.querySelector(
        "#productModal .publication-line"
    ).style.transform =
        type === "product"
            ? "translateX(0)"
            : "translateX(100%)";

    document.getElementById(
        "publicationTitle"
    ).textContent =
        type === "product"
            ? "Nuevo producto"
            : "Nuevo servicio";

    document.getElementById(
        "publicationButtonText"
    ).textContent =
        type === "product"
            ? "Publicar producto"
            : "Publicar servicio";

    loadProductCategories(type);
}

async function createProduct() {

  try {

    const formData = new FormData();

    formData.append(
      "business_id",
      currentBusinessId
    );

    formData.append(
        "type",
        currentPublicationType
    );


    formData.append(
      "name",
      document.getElementById(
        "productName"
      ).value
    );

    formData.append(
      "description",
      document.getElementById(
        "productDescription"
      ).value
    );

    formData.append(
      "price",
      document.getElementById(
        "productPrice"
      ).value
    );

    formData.append(
        "stock",
        0
    );

    formData.append(
      "category_id",
      document.getElementById(
        "productCategory"
      ).value
    );

    const imageFile = document.getElementById(
      "productImage"
    ).files[0];

    if (imageFile) {

      formData.append(
        "image",
        imageFile
      );

    }

    if (editingProductId) {

      await fetch(

        `${CONFIG.API_URL}/products/${editingProductId}`,

        {

          method: "PUT",

          body: formData

        }

      );

    } else {

      await fetch(

        `${CONFIG.API_URL}/products`,

        {

          method: "POST",

          body: formData

        }

      );

    }

    resetForm();

    closeModal();

    loadSellerProducts();

  } catch (error) {

    console.log(error);

  }

}

function resetForm() {

  editingProductId = null;

  document.getElementById(
    "productName"
  ).value = "";

  document.getElementById(
    "productDescription"
  ).value = "";

  document.getElementById(
    "productPrice"
  ).value = "";


  document.getElementById(
    "productImage"
  ).value = "";

  document.getElementById(
    "productCategory"
  ).value = "";

    const preview = document.getElementById(
    "imagePreview"
    );

    preview.src = "";

    preview.classList.add("hidden");

}



function logout() {

  localStorage.removeItem("token");

  localStorage.removeItem("user");

  window.location.href =
    "index.html";

}

function openEditBusinessModal() {

  document
    .getElementById("editBusinessModal")
    .classList.remove("hidden");

}



function closeEditBusinessModal() {

  document
    .getElementById("editBusinessModal")
    .classList.add("hidden");

}


function openSidebar(){

    document
        .getElementById("sidebar")
        .classList.add("open");

    document
        .getElementById("sidebarOverlay")
        .classList.add("show");

}

function closeSidebar(){

    document
        .getElementById("sidebar")
        .classList.remove("open");

    document
        .getElementById("sidebarOverlay")
        .classList.remove("show");

}


loadMyBusiness();
loadSellerBanners();
loadProductCategories();
loadBusinessCategories();

document
  .getElementById("productImage")
  .addEventListener(

    "change",

    function(event) {

      const file = event.target.files[0];

      if (!file) return;

      const imageUrl =
        URL.createObjectURL(file);

      const preview = document.getElementById(
        "imagePreview"
      );

      preview.src = imageUrl;

      preview.classList.remove("hidden");

    }

  );


  document
      .querySelectorAll(
          "#productModal .publication-tab"
      )
      .forEach(tab => {

          tab.addEventListener(
              "click",
              () => {

                  changePublicationType(
                      tab.dataset.type
                  );

              }
          );

      });




