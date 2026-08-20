let forcePasswordChange = false;
let currentType = "all";

async function loadHome() {

  try {

    const token = localStorage.getItem("token");

    const res = await fetch(
      `${CONFIG.API_URL}/home?type=${currentType}`,
      {
        cache: "no-store",
        headers: {
          Authorization: token
            ? `Bearer ${token}`
            : ""
        }
      }
    );

    const data = await res.json();

    renderBanners(data.banners);

    if(
        currentType === "product" ||
        currentType === "all"
    ){

        renderCategories(
            data.categories
        );

    }else{
      document.getElementById("categoriesContainer").innerHTML="";
    }

    renderBusinesses(
      data.featuredBusinesses
    );

    renderProducts(
      data.recentProducts
    );

  } catch (error) {

    console.log(error);

  }

}

function changePublicationType(type){

    if(currentType === type){
        return;
    }

    currentType = type;

    const tabs =
        document.querySelectorAll(
            ".publication-tab"
        );

    tabs.forEach(tab =>
        tab.classList.remove("active")
    );

    const activeTab =
        document.querySelector(
            `[data-type="${type}"]`
        );

    activeTab.classList.add("active");

    const line =
        document.querySelector(
            ".publication-line"
        );

    const index =
        [...tabs].indexOf(activeTab);

    line.style.transform =
        `translateX(${index * 100}%)`;

    const categoriesContainer =
        document.getElementById(
            "categoriesContainer"
        );

    if(type === "service"){

        categoriesContainer.innerHTML = "";

        categoriesContainer.classList.add(
            "hidden-categories"
        );

    }else{

        categoriesContainer.classList.remove(
            "hidden-categories"
        );

    }

    loadHome();

}

function renderHeaderProfile() {
  const btn = document.getElementById("headerProfileBtn");
  if (!btn) return;

  const user = JSON.parse(localStorage.getItem("user"));

  if (!user) {
    btn.classList.remove("logged");
    btn.innerHTML = "Iniciar sesión";
    btn.onclick = openAuthModal;
    return;
  }

  const initial = (
    user.name?.[0] ||
    user.username?.[0] ||
    "U"
  ).toUpperCase();

  btn.classList.add("logged");

  btn.innerHTML = `
    <div class="avatar-circle">
      ${initial}
    </div>
  `;

  btn.onclick = toggleProfileMenu;
}

function toggleProfileMenu(event){

    event.stopPropagation();

    const menu =
        document.getElementById("profileMenu");

    const user =
        JSON.parse(localStorage.getItem("user"));

    if(!user){
        return;
    }

    document.getElementById("profileMenuName").textContent =
        `${user.name || ""} ${user.lastname || ""}`.trim();

    document.getElementById("profileMenuUsername").textContent =
        `@${user.username || ""}`;

    document.getElementById("profileMenuAvatar").textContent =
        (
            user.name?.[0] ||
            user.username?.[0] ||
            "U"
        ).toUpperCase();

    menu.classList.toggle("hidden");

}

function renderBanners(banners){

  const container =
    document.getElementById(
      "bannersContainer"
    );

  if(!container){
    return;
  }

  container.innerHTML = "";

  banners
    .filter(
      banner =>
        !banner.type ||
        banner.type === "index"
    )
    .forEach(banner => {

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

      <div class="home-banner">

        <a
          href="${bannerLink}"
          target="_blank"
        >

          <img
            src="${CONFIG.getImageUrl(banner.image)}"
            alt="${banner.title || 'Banner'}"
          >

        </a>

      </div>

    `;

  });

}

function renderCategories(categories) {

  const container =
    document.getElementById(
      "categoriesContainer"
    );

  container.innerHTML = `

    <div
      class="category-card active"
      onclick="loadProducts()"
    >

      <div
        class="category-avatar default-avatar"
      >
        <img
          class="category-avatar"
          src="assets/images/todaslascategorias.png"
          alt="Todas las categorías"
        >
      </div>

      <span>
        Todos
      </span>

    </div>

  `;

  categories.forEach(category => {

    const imageSrc = category.image
      ? `${CONFIG.getImageUrl(category.image)}`
      : "assets/images/default-category.png";

    container.innerHTML += `

      <div
        class="category-card"
        onclick="
          loadProductsByCategory(
            ${category.id}
          )
        "
      >

        <img
          src="${imageSrc}"
          class="category-avatar"
          alt="${category.name}"
        >

        <span>
          ${category.name}
        </span>

      </div>

    `;

  });

}

function renderBusinesses(businesses) {

  const container =
    document.getElementById(
      "businessesContainer"
    );

  container.innerHTML = "";

  businesses.forEach(business => {

    container.innerHTML += `

      <div
        class="business-profile"
        onclick="openBusiness(${business.id})"
      >

        <img
          src="${
            business.logo
              ? `${CONFIG.getImageUrl(business.logo)}`
              : 'assets/icons/store.png'
          }"
          class="business-profile-logo"
        >

        <p class="business-profile-name">
          ${business.name}
        </p>

      </div>

    `;

  });

}

/*     PRODUCTOS     */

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
        <button
          class="favorite-btn ${
            product.is_favorite
              ? "active"
              : ""
          }"

          onclick="
            toggleFavorite(
              event,
              ${product.id},
              this
            )
          "
        >
            <img
              src="${
                product.is_favorite
                  ? 'assets/icons/favoritorojo.png'
                  : 'assets/icons/favoritoblanco.png'
              }"
              class="favorite-icon"
            >
        </button>

        <div class="product-image-wrapper">

          <img
            src="${CONFIG.getImageUrl(product.image)}"
            class="product-image"
          >



        </div>

        <div class="product-content">

          <span class="product-business">

            ${
              product.business_name ||
              "Negocio"
            }

          </span>

          <h3>
            ${product.name}
          </h3>

          <div class="product-footer">

            <p class="product-price">
              $${product.price}
            </p>

            <button
              class="view-btn"
              onclick="event.stopPropagation(); contactWhatsApp(
                '${product.name}',
                '${product.whatsapp}'
              )"
            >
              Consultar
            </button>

          </div>

        </div>

      </div>

    `;

  });

}

async function loadProducts() {

  try {

    const token =
      localStorage.getItem("token");

    let url =
      `${CONFIG.API_URL}/products`;

    if(currentType !== "all"){

      url += `?type=${currentType}`;

    }

    const response =
      await fetch(
        url,
        {
          headers:{
            Authorization:
              token
                ? `Bearer ${token}`
                : ""
          }
        }
      );

    const products =
      await response.json();

    renderProducts(products);

  } catch(error){

    console.log(error);

  }

}

async function loadProductsByCategory(
  categoryId
) {

  try {

    const token =
      localStorage.getItem("token");

    let url =
      `${CONFIG.API_URL}/categories/${categoryId}/products`;

    if(currentType !== "all"){

      url += `?type=${currentType}`;

    }


    const response =
      await fetch(
        url,
        {
          headers:{
            Authorization:
              token
                ? `Bearer ${token}`
                : ""
          }
        }
      );


    const products =
      await response.json();


    renderProducts(products);


  } catch(error){

    console.log(error);

  }

}

/* Producto Favorito */

async function toggleFavorite(
  event,
  productId,
  button
){

  event.stopPropagation();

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
        method: "POST",

        headers: {
          Authorization:
            `Bearer ${token}`
        }
      }

    );

    const data =
      await res.json();

    const icon =
      button.querySelector(
        ".favorite-icon"
      );

    if(data.favorited){

      button.classList.add("active");

      icon.src =
        "assets/icons/favoritorojo.png";

    }else{

      button.classList.remove("active");

      icon.src =
        "assets/icons/favoritoblanco.png";

    }

  }catch(error){

    console.log(error);

  }

}


/*    MODAL PRODUCTO    */

function showProductModal(product) {

  const oldModal = document.getElementById("productModal");

  if (oldModal) {

    oldModal.remove();

  }

  const modal = document.createElement("div");

  modal.id = "productModal";

  modal.className = "modal";

  modal.innerHTML = `

    <div class="modal-content">

      <span class="close-btn" onclick="closeModal()">
        ×
      </span>

      <img 
        src="${CONFIG.getImageUrl(product.image)}"
        class="product-image"
      >

      <h2>${product.name}</h2>

      <p>${product.description}</p>

      <h3>$${product.price}</h3>

      <p>
        Negocio: ${product.business_name}
      </p>

      <a
        href="https://wa.me/54${product.whatsapp}"
        target="_blank"
        class="whatsapp-btn"
      >
        Contactar por WhatsApp
      </a>

    </div>

  `;

  document.body.appendChild(modal);

}

function closeModal() {

  const modal = document.getElementById(
    "productModal"
  );

  if (modal) {

    modal.remove();

  }

}

function openBusiness(businessId) {

  window.location.href =

    `business.html?id=${businessId}`;

}

async function searchProducts() {

  try {

    const token =
      localStorage.getItem("token");

    const query =
      document.getElementById(
        "productSearch"
      ).value;


    let url =
      `${CONFIG.API_URL}/products/search/${query}`;


    if(currentType !== "all"){

      url += `?type=${currentType}`;

    }


    console.log(currentType);
    console.log(url);

    const res =
      await fetch(

        url,

        {
          headers:{
            Authorization:
              token
                ? `Bearer ${token}`
                : ""
          }
        }

      );


    const products =
      await res.json();


    renderProducts(products);


  } catch(error){

    console.log(error);

  }

}
function contactWhatsApp(
  productName,
  phone
) {

  const message =
    `Hola! Me interesa el producto: ${productName}`;

  const url =

    `https://wa.me/54${phone}?text=${encodeURIComponent(message)}`;

  window.open(url, "_blank");

}


function setupSidebarPanel(){

  const user = JSON.parse(localStorage.getItem("user"));

  const section = document.getElementById("sidebarPanelSection");
  const item = document.getElementById("sidebarPanelItems"); // ✔ FIX ID

  if(!section || !item){
    return;
  }

  // limpiar siempre antes de renderizar
  item.innerHTML = "";

  // ocultar por defecto
  section.classList.add("hidden");

  if(!user){
    return;
  }

  section.classList.remove("hidden");

  // Usuario común
  if(user.role === "user"){

    item.innerHTML += `
      <button
        class="sidebar-item"
        onclick="window.location.href='createBusiness.html'"
      >

        <img
          src="assets/icons/panelcomercial.png"
          class="sidebar-icon"
        >

        Abrir mi comercio

      </button>
    `;
  }

  // Seller o Admin
  if(user.role === "seller" || user.role === "admin"){

    item.innerHTML += `
      <button
        class="sidebar-item"
        onclick="window.location.href='seller.html'"
      >

        <img
          src="assets/icons/panelcomercial.png"
          class="sidebar-icon"
        >

        Panel comercial

      </button>
    `;
  }

  // ADMIN
  if(user.role === "admin"){

    item.innerHTML += `
      <button class="sidebar-item"
        onclick="window.location.href='admin.html'">

        <img src="assets/icons/configuracion.png"
            class="sidebar-icon">

        Panel admin
      </button>
    `;
  }
}

async function openBecomeSeller(){

  const confirmacion = confirm(

    "¿Querés abrir tu comercio?\n\nPodrás publicar productos y servicios para vender en Marketplace Local."

  );

  if(!confirmacion){
    return;
  }

  const token =
    localStorage.getItem("token");

  const response =
    await fetch(

      `${CONFIG.API_URL}/auth/become-seller`,

      {

        method:"PUT",

        headers:{
          Authorization:
            `Bearer ${token}`
        }

      }

    );

  if(!response.ok){

    alert(
      "No se pudo habilitar el modo vendedor."
    );

    return;

  }

  const user =
    await response.json();

  localStorage.setItem(
    "user",
    JSON.stringify(user)
  );

  window.location.href =
    "createBusiness.html";

}

function setupSidebarFooter(){

  const user = JSON.parse(
    localStorage.getItem("user")
  );

  const btn1 =
    document.getElementById(
      "sidebarAction1"
    );

  const btn2 =
    document.getElementById(
      "sidebarAction2"
    );

  if(!btn1 || !btn2){
    return;
  }

  // NO LOGUEADO

  if(!user){

    btn1.innerText =
      "Iniciar sesión";

    btn1.onclick = () => {

      closeSidebar();
      openAuthModal();

    };

    btn2.innerText =
      "Crear cuenta";

    btn2.classList.remove(
      "logout"
    );

    btn2.onclick = () => {

      closeSidebar();
      openAuthModal();

      if(isLogin){

        document
          .getElementById(
            "toggleAuth"
          )
          .click();

      }

    };

    return;
  }

  // LOGUEADO

  btn1.innerText =
    "Editar perfil";

  btn1.onclick = () => {

    closeSidebar();

    openEditProfileModal();

  };

  btn2.innerText =
    "Cerrar sesión";

  btn2.classList.add(
    "logout"
  );

  btn2.onclick = () => {

    closeSidebar();
    logout();

  };

}

function setupSidebarUser(){

  const user = JSON.parse(

    localStorage.getItem("user")

  );

  const sidebar =
    document.getElementById(
      "sidebarHeader"
    );

  if(!sidebar){
    return;
  }

  if(!user){

    sidebar.style.display = "none";
    return;

  }

  sidebar.style.display = "flex";

  document.getElementById(
    "sidebarUsername"
  ).innerText =

    user.username ||
    user.name ||
    "Usuario";

  document.getElementById(
    "sidebarEmail"
  ).innerText =

    user.email || "";

  document.querySelector(
    ".sidebar-avatar"
  ).innerText =

    (
      user.username ||
      user.name ||
      "U"
    )
    .charAt(0)
    .toUpperCase();

}

function openAuthModal(){

  const modal =
    document.getElementById(
      "authModal"
    );

  modal.classList.remove(
    "hidden"
  );

  // Siempre abrir en login

  isLogin = true;

  document.getElementById(
    "authTitle"
  ).innerText =
    "Iniciar sesión";

  document.getElementById(
    "authButton"
  ).innerText =
    "Ingresar";

  document.getElementById(
    "toggleAuth"
  ).innerText =
    "¿Todavía no tenés cuenta? Registrate";

  document.getElementById(
    "authUsername"
  ).classList.add(
    "hidden"
  );

  document.getElementById(
    "errorMessage"
  ).innerText = "";

}

function closeAuthModal(){

  document
    .getElementById(
      "authModal"
    )
    .classList.add(
      "hidden"
    );

  // limpiar campos

  document.getElementById(
    "authUsername"
  ).value = "";

  document.getElementById(
    "authEmail"
  ).value = "";

  document.getElementById(
    "authPassword"
  ).value = "";

  document.getElementById(
    "errorMessage"
  ).innerText = "";

}

function openEditProfileModal(){

  const user = JSON.parse(
    localStorage.getItem("user")
  );

  if(!user) return;

  document
    .getElementById(
      "editProfileModal"
    )
    .classList.remove("hidden");

  document.getElementById(
    "editUsername"
  ).value = user.username || "";

  document.getElementById(
    "editName"
  ).value = user.name || "";

  document.getElementById(
    "editLastname"
  ).value = user.lastname || "";

  document.getElementById(
    "editEmail"
  ).value = user.email || "";

  document.getElementById(
    "editPhone"
  ).value = user.phone || "";

  const msg =
    document.getElementById(
      "editProfileMessage"
    );

  msg.innerText = "";

  document.getElementById(
    "editProfileClose"
  ).style.display =

    forcePasswordChange
      ? "none"
      : "block";
}

function closeEditProfileModal(){

  if (forcePasswordChange) {
    alert("Debes cambiar la contraseña para continuar.");
    return;
  }

  document
    .getElementById("editProfileModal")
    .classList.add("hidden");

}

function openPasswordModal(){

  document
    .getElementById(
      "passwordModal"
    )
    .classList.remove(
      "hidden"
    );

  document.getElementById(
    "newPassword"
  ).value = "";

  document.getElementById(
    "repeatPassword"
  ).value = "";

  document.getElementById(
    "passwordMessage"
  ).innerText = "";

  document.getElementById(
    "passwordClose"
  ).style.display =

    forcePasswordChange
      ? "none"
      : "block";
}

function closePasswordModal(){

  if(forcePasswordChange){

    alert(
      "Debes cambiar la contraseña."
    );

    return;
  }

  document
    .getElementById(
      "passwordModal"
    )
    .classList.add(
      "hidden"
    );
}

async function savePassword(){

  const token =
    localStorage.getItem(
      "token"
    );

  const password =
    document.getElementById(
      "newPassword"
    ).value;

  const repeat =
    document.getElementById(
      "repeatPassword"
    ).value;

  const message =
    document.getElementById(
      "passwordMessage"
    );

  if(!password.trim()){

    message.style.color =
      "red";

    message.innerText =
      "Ingresa una contraseña.";

    return;
  }

  if(password !== repeat){

    message.style.color =
      "red";

    message.innerText =
      "Las contraseñas no coinciden.";

    return;
  }

  try{

    const res =
      await fetch(

        `${CONFIG.API_URL}/auth/password`,

        {
          method:"PUT",

          headers:{
            "Content-Type":
              "application/json",

            Authorization:
              `Bearer ${token}`
          },

          body: JSON.stringify({
            password
          })
        }

      );

    const data =
      await res.json();

    if(!res.ok){

      message.style.color =
        "red";

      message.innerText =
        data.error ||
        "Error";

      return;
    }

    forcePasswordChange = false;

    localStorage.removeItem(
      "mustChangePassword"
    );

    localStorage.setItem(
      "user",
      JSON.stringify({
        ...JSON.parse(
          localStorage.getItem(
            "user"
          )
        ),
        must_change_password:false
      })
    );

    message.style.color =
      "green";

    message.innerText =
      "Contraseña actualizada";

    setTimeout(()=>{

      document
        .getElementById(
          "passwordModal"
        )
        .classList.add(
          "hidden"
        );

    },700);

  }catch(error){

    console.log(error);

    message.style.color =
      "red";

    message.innerText =
      "Error de conexión";
  }

}

async function saveProfile(){

  const token =
    localStorage.getItem(
      "token"
    );

  if(!token){
    return;
  }

  const user = JSON.parse(
    localStorage.getItem("user")
  );

  const username =
    document.getElementById(
      "editUsername"
    ).value;

  const name =
    document.getElementById(
      "editName"
    ).value;

  const lastname =
    document.getElementById(
      "editLastname"
    ).value;

  const email =
    document.getElementById(
      "editEmail"
    ).value;

  const phone =
    document.getElementById(
      "editPhone"
    ).value;

  const message =
    document.getElementById(
      "editProfileMessage"
    );

  try{

    const res =
      await fetch(

        `${CONFIG.API_URL}/auth/profile`,

        {
          method:"PUT",

          headers:{
            "Content-Type":
              "application/json",

            Authorization:
              `Bearer ${token}`
          },

          body: JSON.stringify({

            username,
            name,
            lastname,
            email,
            phone

          })

        }

      );

    const data =
      await res.json();

    if(!res.ok){

      message.style.color =
        "red";

      message.innerText =
        data.error ||
        "Error al guardar";

      return;

    }

    localStorage.setItem(
      "user",
      JSON.stringify({
        ...data,
        must_change_password:
          user.must_change_password
      })
    );

    message.style.color =
      "green";

    message.innerText =
      "Perfil actualizado";

    setupSidebarUser();
    setupSidebarPanel();
    setupSidebarFooter();

    setTimeout(()=>{

      closeEditProfileModal();

    },800);

  }catch(error){

    console.log(error);

    message.style.color =
      "red";

    message.innerText =
      "Error de conexión";

  }

}

/* Menu Hamburguesa */

function openSidebar(){

  if (forcePasswordChange) {
    openEditProfileModal();
    return;
  }

  document.getElementById("sidebar").classList.add("active");
  document.getElementById("sidebarOverlay").classList.remove("hidden");

}

function closeSidebar(){

  document
    .getElementById("sidebar")
    .classList.remove("active");

  document
    .getElementById("sidebarOverlay")
    .classList.add("hidden");

}

/* Cerrar Sesion */

function logout(){
  localStorage.removeItem("token");
  localStorage.removeItem("user");

  renderHeaderProfile();
  window.location.reload();
}

function setupSidebarLinks(){

  const favoritesBtn =
    document.getElementById(
      "favoritesBtn"
    );

  const followingBtn =
    document.getElementById(
      "followingBtn"
    );

  if(favoritesBtn){

    favoritesBtn.onclick =
      ()=>{

        window.location.href =
          "favorites.html";

      };

  }

  if(followingBtn){

    followingBtn.onclick =
      ()=>{

        window.location.href =
          "following.html";

      };

  }

}


function checkForcePasswordChange(){

  const mustChange =
    localStorage.getItem(
      "mustChangePassword"
    );

  if(mustChange === "true"){

    openPasswordModal();

  }

}

  function initForcePasswordState() {
    forcePasswordChange =
      localStorage.getItem("mustChangePassword") === "true";
  }


let currentBanner = 0;

function autoSlideBanners(){

  const container =
    document.getElementById(
      "bannersContainer"
    );

  if(!container){
    return;
  }

  const banners =
    document.querySelectorAll(
      ".home-banner"
    );

  if(!banners.length){
    return;
  }

  currentBanner++;

  if(currentBanner >= banners.length){

    currentBanner = 0;

  }

  container.scrollTo({

    left:
      banners[currentBanner]
      .offsetLeft,

    behavior:"smooth"

  });

}

setInterval(
  autoSlideBanners,
  4000
);



document
  .getElementById("sidebarOverlay")
  .addEventListener(
    "click",
    closeSidebar
  );


document
  .getElementById("productSearch")
  .addEventListener(
    "input",
    async function(e) {

      const query = e.target.value;

      if (!query.trim()) {

        loadProducts();

        return;

      }

      try {

        const token =
          localStorage.getItem("token");

        let url =
          `${CONFIG.API_URL}/products/search/${query}`;

        if(currentType !== "all"){

          url += `?type=${currentType}`;

        }

        const response = await fetch(

          url,

          {
            headers:{
              Authorization:
                token
                  ? `Bearer ${token}`
                  : ""
            }
          }

        );

        const products =
          await response.json();

        renderProducts(products);

      } catch (error) {

        console.log(error);

      }

    }
  );



loadHome();
setupSidebarUser();
setupSidebarFooter();
setupSidebarPanel();
setupSidebarLinks();

initForcePasswordState();
checkForcePasswordChange();

renderHeaderProfile();

window.addEventListener("load", () => {

  const input =
    document.getElementById("productSearch");

  input.value = "";

});

window.addEventListener("pageshow", () => {

  const input =
    document.getElementById("productSearch");

  input.value = "";

  setTimeout(() => {

    input.value = "";

  }, 100);

});

window.addEventListener("pageshow", () => {
  const input = document.getElementById("productSearch");

  if (input) {
    input.value = "";
  }

  // 🔥 importante: refresca estado (favoritos incluidos)
  loadHome();
});

window.openProduct = function(productId){
  window.location.href = `product.html?id=${productId}`;
};

window.addEventListener("beforeunload", () => {
  if (forcePasswordChange) {
    localStorage.setItem("mustChangePassword", "true");
  }
});

document.addEventListener("click", (e) => {

    const menu =
        document.getElementById("profileMenu");

    const wrapper =
        document.querySelector(".profile-wrapper");

    if(!menu || !wrapper){
        return;
    }

    if(
        !menu.classList.contains("hidden") &&
        !wrapper.contains(e.target)
    ){

        menu.classList.add("hidden");

    }

});


