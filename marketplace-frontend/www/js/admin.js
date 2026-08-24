let editingCategoryId = null;

let currentCategoryImage = null;

let removeCategoryImage = false;

let editingBusinessCategoryId = null;

let currentBusinessCategoryImage = null;

let removeBusinessCategoryImage = false;

let editingBannerId = null;

let currentBannerType = "index";

let loadedBanners = [];

checkAdmin();

function checkAdmin(){

  const user =
    JSON.parse(
      localStorage.getItem("user")
    );

  if(
    !user ||
    user.role !== "admin"
  ){

    alert(
      "Acceso denegado"
    );

    window.location.href =
      "index.html";

  }

}

function showSection(section){

  document
    .querySelectorAll("main section")
    .forEach(s =>
      s.classList.add("hidden")
    );

  document
    .getElementById(
      `${section}Section`
    )
    .classList.remove("hidden");

  if(section==="dashboard"){
    loadStats();
  }

  if(section==="users"){
    loadUsers();
  }

  if(section==="messages"){
    loadMessages();
  }

  if(section==="businesses"){
    loadBusinesses();
  }

  if(section==="categories"){
    loadCategories();
  }

  if(section==="businessCategories"){
    loadBusinessCategories();
  }

  if(section==="banners"){
    loadBanners();
  }

  if(window.innerWidth <= 900){
    closeSidebar();
  }

}

/* DASHBOARD */

async function loadStats(){

  const token =
    localStorage.getItem(
      "token"
    );

  try{

    const res =
      await fetch(

        `${CONFIG.API_URL}/admin/stats`,

        {
          headers:{
            Authorization:
              `Bearer ${token}`
          }
        }

      );

    if(!res.ok){

      alert(
        "Error cargando dashboard"
      );

      return;

    }

    const stats =
      await res.json();

    renderStats(stats);

  }catch(error){

    console.log(error);

  }

}

function renderStats(stats){

  const container =
    document.getElementById(
      "statsContainer"
    );

  if(!container){
    return;
  }

  container.innerHTML = `

    <div class="stat-card">
      <h3>Usuarios</h3>
      <p>${stats.users}</p>
    </div>

    <div class="stat-card">
      <h3>Comercios</h3>
      <p>${stats.businesses}</p>
    </div>

    <div class="stat-card">
      <h3>Productos</h3>
      <p>${stats.products}</p>
    </div>

    <div class="stat-card">
      <h3>Favoritos</h3>
      <p>${stats.favorites}</p>
    </div>

    <div class="stat-card">
      <h3>Seguidores</h3>
      <p>${stats.followers}</p>
    </div>

  `;

}

async function loadUsers(){

  const token =
    localStorage.getItem(
      "token"
    );

  try{

    const res =
      await fetch(

        `${CONFIG.API_URL}/admin/users`,

        {
          headers:{
            Authorization:
              `Bearer ${token}`
          }
        }

      );

    const users =
      await res.json();

    renderUsers(users);

  }catch(error){

    console.log(error);

  }

}

function renderUsers(users){

  const container =
    document.getElementById(
      "usersContainer"
    );

  container.innerHTML = "";

  users.forEach(user=>{

    container.innerHTML += `

      <div class="user-card">

        <div>

          <h3>
            ${
              user.username ||
              user.name ||
              "Sin nombre"
            }
          </h3>

          <p>
            ${user.email}
          </p>

          <span class="user-role">
            ${user.role}
          </span>

        </div>

        <button
          class="reset-btn"
          onclick="
            resetPassword(
              ${user.id}
            )
          "
        >
          Blanquear clave
        </button>

      </div>

    `;

  });

}

async function resetPassword(
  userId
){

  const ok =
    confirm(
      "¿Blanquear contraseña a 123456?"
    );

  if(!ok){
    return;
  }

  const token =
    localStorage.getItem(
      "token"
    );

  try{

    const res =
      await fetch(

        `${CONFIG.API_URL}/admin/users/${userId}/reset-password`,

        {
          method:"PUT",

          headers:{
            Authorization:
              `Bearer ${token}`
          }
        }

      );

    const data =
      await res.json();

    if(!res.ok){

      alert(
        data.error ||
        "Error"
      );

      return;

    }

    alert(
      `Clave blanqueada: ${data.password}`
    );

  }catch(error){

    console.log(error);

  }

}

async function loadMessages(){

  console.log("Cargando mensajes...");

  const res =
    await fetch(
      `${CONFIG.API_URL}/contact`
    );

  const messages =
    await res.json();

  const container =
    document.getElementById(
      "messagesContainer"
    );

  container.innerHTML = "";

  messages.forEach(message=>{

    let badge = "";

    if(message.answered){

      badge = `
        <span
          class="message-status status-answered"
        >
          Respondido
        </span>
      `;

    }else if(
      message.status === "read"
    ){

      badge = `
        <span
          class="message-status status-read"
        >
          Leído
        </span>
      `;

    }else{

      badge = `
        <span
          class="message-status status-pending"
        >
          Nuevo
        </span>
      `;

    }

    let readButton = "";

    if(message.status !== "read"){

      readButton = `
        <button
          class="read-btn"
          onclick="
            markAsRead(
              ${message.id}
            )
          "
        >
          Marcar leído
        </button>
      `;

    }

    const date =
      new Date(
        message.created_at
      ).toLocaleString(
        "es-AR"
      );

    container.innerHTML += `

      <div class="message-card">

        <div class="message-header">

          <div class="message-name">
            ${message.name}
          </div>

          ${badge}

        </div>

        <div class="message-subject">
          ${message.subject}
        </div>

        <div class="message-info">

          📅 ${date}

          <br>

          📧 ${message.email}

          <br>

          📱 ${message.phone || "-"}

        </div>

        <div class="message-text">
          ${message.message}
        </div>

        <div class="message-actions">

          <button
            class="whatsapp-btn"
            onclick="
              openWhatsApp(
                '${message.phone}'
              )
            "
          >
            WhatsApp
          </button>

          <button
            class="email-btn"
            onclick="
              sendMail(
                '${message.email}'
              )
            "
          >
            Email
          </button>

          ${readButton}

          <button
            class="delete-btn"
            onclick="
              deleteMessage(
                ${message.id}
              )
            "
          >
            Eliminar
          </button>

        </div>

      </div>

    `;
  });

}



async function markAsRead(
  messageId
){

  try{

    const res =
      await fetch(

        `${CONFIG.API_URL}/contact/${messageId}/status`,

        {
          method:"PUT",

          headers:{
            "Content-Type":
              "application/json"
          },

          body:JSON.stringify({

            status:"read"

          })

        }

      );

    if(!res.ok){

      alert(
        "Error actualizando mensaje"
      );

      return;

    }

    loadMessages();
    loadMessagesBadge();

  }catch(error){

    console.log(error);

  }

}

function openWhatsApp(phone){

  if(!phone){

    alert(
      "El usuario no dejó teléfono"
    );

    return;

  }

  window.open(
    `https://wa.me/54${phone}`,
    "_blank"
  );

}

function sendMail(email){

  window.location.href =
    `mailto:${email}`;

}

async function loadMessagesBadge(){

  try{

    const res =
      await fetch(
        `${CONFIG.API_URL}/contact`
      );

    const messages =
      await res.json();

    const unread =
      messages.filter(
        m =>
          m.status !== "read"
          &&
          !m.answered
      ).length;

    const badge =
      document.getElementById(
        "messagesBadge"
      );

    if(unread > 0){

      badge.textContent =
        unread;

      badge.classList.remove(
        "hidden"
      );

    }else{

      badge.classList.add(
        "hidden"
      );

    }

  }catch(error){

    console.log(error);

  }

}

async function deleteMessage(
  messageId
){

  const ok =
    confirm(
      "¿Eliminar este mensaje?"
    );

  if(!ok){
    return;
  }

  try{

    const res =
      await fetch(

        `${CONFIG.API_URL}/contact/${messageId}`,

        {
          method:"DELETE"
        }

      );

    if(!res.ok){

      alert(
        "Error eliminando mensaje"
      );

      return;

    }

    loadMessages();

    loadMessagesBadge();

  }catch(error){

    console.log(error);

  }

}

async function loadBusinesses(){

  try{

    const res =
      await fetch(
        `${CONFIG.API_URL}/businesses/admin/all`
      );

    const businesses =
      await res.json();

    renderBusinesses(
      businesses
    );

  }catch(error){

    console.log(error);

  }

}

function renderBusinesses(
  businesses
){

  const container =
    document.getElementById(
      "businessesContainer"
    );

  container.innerHTML="";

  businesses.forEach(
    business=>{

      let status = "";

      if(
        business.suspended
      ){

        status = `
          <span
            class="business-status suspended"
          >
            Suspendido
          </span>
        `;

      }else if(
        business.verified
      ){

        status = `
          <span
            class="business-status verified"
          >
            Aprobado
          </span>
        `;

      }else{

        status = `
          <span
            class="business-status pending"
          >
            Pendiente
          </span>
        `;

      }

      container.innerHTML += `

        <div
          class="business-admin-card"
        >

          <img
            src="${
              business.logo
                ? `${CONFIG.getImageUrl(business.logo)}`
                : "assets/default-business.png"
            }"
            class="business-admin-logo"
          >

          <div
            class="business-admin-info"
          >

            <h3>
              ${business.name}
            </h3>

            <p>
              👤 ${
                business.username ||
                "Sin dueño"
              }
            </p>

            <p>
              🏷️ ${
                business.category ||
                "-"
              }
            </p>

            <p>
              📍 ${
                business.city ||
                "-"
              }
            </p>

            <p>
              💳 ${
                business.subscription ||
                "free"
              }
            </p>

            ${
              business.featured
                ?
                `
                <p
                  class="featured-label"
                >
                  ⭐ Destacado
                </p>
                `
                :
                ""
            }

            ${status}

          </div>

          <div
            class="business-admin-actions"
          >

            <button
              class="view-btn"
              onclick="
                viewBusiness(
                  ${business.id}
                )
              "
            >
              Ver
            </button>

            ${
              !business.verified
                ?
                `
                <button
                  class="approve-btn"
                  onclick="
                    approveBusiness(
                      ${business.id}
                    )
                  "
                >
                  Aprobar
                </button>
                `
                :
                ""
            }

            <button
              class="suspend-btn"
              onclick="
                suspendBusiness(
                  ${business.id}
                )
              "
            >
              ${
                business.suspended
                  ? "Activar"
                  : "Suspender"
              }
            </button>

            <button
              class="feature-btn"
              onclick="
                toggleFeatured(
                  ${business.id}
                )
              "
            >
              ${
                business.featured
                  ? "Quitar destaque"
                  : "Destacar"
              }
            </button>

            <select
              onchange="
                changeSubscription(
                  ${business.id},
                  this.value
                )
              "
            >

              <option
                value="free"
                ${
                  business.subscription==="free"
                  ? "selected"
                  : ""
                }
              >
                Free
              </option>

              <option
                value="premium"
                ${
                  business.subscription==="premium"
                  ? "selected"
                  : ""
                }
              >
                Premium
              </option>

            </select>

            <button
              class="delete-btn"
              onclick="
                deleteBusiness(
                  ${business.id}
                )
              "
            >
              Eliminar
            </button>

          </div>

        </div>

      `;
    }
  );

}

async function approveBusiness(
  businessId
){

  try{

    const res =
      await fetch(

        `${CONFIG.API_URL}/businesses/admin/${businessId}/approve`,

        {
          method:"PUT"
        }

      );

    if(!res.ok){

      alert(
        "Error aprobando comercio"
      );

      return;

    }

    loadBusinesses();

  }catch(error){

    console.log(error);

  }

}

async function suspendBusiness(
  businessId
){

  try{

    const res =
      await fetch(

        `${CONFIG.API_URL}/businesses/admin/${businessId}/suspend`,

        {
          method:"PUT"
        }

      );

    if(!res.ok){

      alert(
        "Error actualizando comercio"
      );

      return;

    }

    loadBusinesses();

  }catch(error){

    console.log(error);

  }

}

async function toggleFeatured(
  businessId
){

  try{

    const res =
      await fetch(

        `${CONFIG.API_URL}/businesses/admin/${businessId}/featured`,

        {
          method:"PUT"
        }

      );

    if(!res.ok){

      alert(
        "Error destacando comercio"
      );

      return;

    }

    loadBusinesses();

  }catch(error){

    console.log(error);

  }

}

async function changeSubscription(
  businessId,
  subscription
){

  try{

    const res =
      await fetch(

        `${CONFIG.API_URL}/businesses/admin/${businessId}/subscription`,

        {

          method:"PUT",

          headers:{
            "Content-Type":
              "application/json"
          },

          body:
            JSON.stringify({

              subscription

            })

        }

      );

    if(!res.ok){

      alert(
        "Error cambiando suscripción"
      );

      return;

    }

    loadBusinesses();

  }catch(error){

    console.log(error);

  }

}

async function deleteBusiness(
  businessId
){

  const ok =
    confirm(
      "¿Eliminar este comercio?"
    );

  if(!ok){
    return;
  }

  try{

    const res =
      await fetch(

        `${CONFIG.API_URL}/businesses/admin/${businessId}`,

        {
          method:"DELETE"
        }

      );

    if(!res.ok){

      alert(
        "Error eliminando comercio"
      );

      return;

    }

    loadBusinesses();

  }catch(error){

    console.log(error);

  }

}

function viewBusiness(
  businessId
){

  window.open(

    `business.html?id=${businessId}`,

    "_blank"

  );

}

async function loadCategories(){

  try{

    const res =
      await fetch(
        `${CONFIG.API_URL}/categories`
      );

    const categories =
      await res.json();

    renderCategoriesAdmin(
      categories
    );

  }catch(error){

    console.log(error);

  }

}

function renderCategoriesAdmin(
  categories
){

  const container =
    document.getElementById(
      "categoriesContainer"
    );

  container.innerHTML = "";

  categories.forEach(category=>{

    container.innerHTML += `

      <div
        class="category-admin-card"
      >

        <img
          src="${
            category.image
              ? `${CONFIG.getImageUrl(category.image)}`
              : "assets/images/default-category.png"
          }"
          class="category-admin-image"
        >

        <h3>
            ${category.name}
        </h3>

        <p class="category-type">

            ${
                category.type === "service"
                    ? "Servicio"
                    : "Producto"
            }

        </p>

        <div
          class="category-admin-actions"
        >

          <button
            class="edit-btn"
            onclick="
                editCategory(
                    ${category.id},
                    '${category.name}',
                    '${category.image || ""}',
                    '${category.type}'
                )
            "
          >
            Editar
          </button>

          <button
            class="delete-btn"
            onclick="
              deleteCategory(
                ${category.id}
              )
            "
          >
            Eliminar
          </button>

        </div>

      </div>

    `;

  });

}

function editCategory(
  id,
  name,
  image,
  type
){

  console.log(image);
console.log(CONFIG.API_URL);

    editingCategoryId = id;

    currentCategoryImage = image;

    removeCategoryImage = false;

    document.getElementById(
      "categoryName"
    ).value = name;

    document.getElementById(
      "categoryType"
    ).value = type;

    document.getElementById(
      "categoryPreview"
    ).src =
      image
        ? `${CONFIG.getImageUrl(image)}`
        : "assets/images/default-category.png";

    document.getElementById(
      "categoryModal"
    ).classList.remove("hidden");

}

async function saveCategory(){

  const name =
    document.getElementById(
      "categoryName"
    ).value;

  const type =
    document.getElementById(
        "categoryType"
    ).value;

  const image =
    document.getElementById(
      "categoryImage"
    ).files[0];

  const formData =
    new FormData();

  formData.append(
    "name",
    name
  );

  formData.append(
      "type",
      type
  );

  formData.append(
    "removeImage",
    removeCategoryImage
  );

  if(image){

    formData.append(
      "image",
      image
    );

  }

  try{

    let url =
      `${CONFIG.API_URL}/categories`;

    let method =
      "POST";

    if(editingCategoryId){

      url =
        `${CONFIG.API_URL}/categories/${editingCategoryId}`;

      method =
        "PUT";

    }

    const res =
      await fetch(

        url,

        {
          method,
          body:formData
        }

      );

    if(!res.ok){

      alert(
        "Error guardando categoría"
      );

      return;

    }

    document
      .getElementById(
        "categoryModal"
      )
      .classList.add(
        "hidden"
      );

    loadCategories();

  }catch(error){

    console.log(error);

  }

}

async function deleteCategory(
  categoryId
){

  const ok =
    confirm(
      "¿Eliminar categoría?"
    );

  if(!ok){
    return;
  }

  try{

    const res =
      await fetch(

        `${CONFIG.API_URL}/categories/${categoryId}`,

        {
          method:"DELETE"
        }

      );

    if(!res.ok){

      alert(
        "Error eliminando categoría"
      );

      return;

    }

    loadCategories();

  }catch(error){

    console.log(error);

  }

}

function openCategoryModal(){

  editingCategoryId = null;

  currentCategoryImage = null;

  removeCategoryImage = false;

  document.getElementById(
    "categoryName"
  ).value = "";

  document.getElementById(
    "categoryType"
  ).value = "product";

  document.getElementById(
    "categoryImage"
  ).value = "";

  document.getElementById(
    "categoryPreview"
  ).src =
    "assets/images/default-category.png";

  document.getElementById(
    "categoryModal"
  ).classList.remove(
    "hidden"
  );

}

function closeCategoryModal(){

  document
    .getElementById(
      "categoryModal"
    )
    .classList.add(
      "hidden"
    );

}

function removeCategoryCurrentImage(){

  removeCategoryImage = true;

  currentCategoryImage = null;

  document.getElementById(
    "categoryPreview"
  ).src =
    "assets/images/default-category.png";

  document.getElementById(
    "categoryImage"
  ).value = "";

}

/* =========================
    RUBROS COMERCIALES
========================= */

async function loadBusinessCategories(){

  try{

    const res =
      await fetch(
        `${CONFIG.API_URL}/business-categories`
      );

    const categories =
      await res.json();

    renderBusinessCategoriesAdmin(
      categories
    );

  }catch(error){

    console.log(error);

  }

}

function renderBusinessCategoriesAdmin(
  categories
){

  const container =
    document.getElementById(
      "businessCategoriesContainer"
    );

  container.innerHTML = "";

  categories.forEach(category=>{

    container.innerHTML += `

      <div
        class="category-admin-card"
      >

        <img
          src="${
            category.image
              ? `${CONFIG.getImageUrl(category.image)}`
              : "assets/images/default-category.png"
          }"
          class="category-admin-image"
        >

        <h3>
          ${category.name}
        </h3>

        <div
          class="category-admin-actions"
        >

          <button
            class="edit-btn"
            onclick="
              editBusinessCategory(
                ${category.id},
                '${category.name}',
                '${category.image || ""}'
              )
            "
          >
            Editar
          </button>

          <button
            class="delete-btn"
            onclick="
              deleteBusinessCategory(
                ${category.id}
              )
            "
          >
            Eliminar
          </button>

        </div>

      </div>

    `;

  });

}

function openBusinessCategoryModal(){

  editingBusinessCategoryId = null;

  currentBusinessCategoryImage = null;

  removeBusinessCategoryImage = false;

  document.getElementById(
    "businessCategoryName"
  ).value = "";

  document.getElementById(
    "businessCategoryImage"
  ).value = "";

  document.getElementById(
    "businessCategoryPreview"
  ).src =
    "assets/images/default-category.png";

  document.getElementById(
    "businessCategoryModal"
  ).classList.remove(
    "hidden"
  );

}

function closeBusinessCategoryModal(){

  document
    .getElementById(
      "businessCategoryModal"
    )
    .classList.add(
      "hidden"
    );

}

function editBusinessCategory(
  id,
  name,
  image
){

  editingBusinessCategoryId = id;

  currentBusinessCategoryImage = image;

  removeBusinessCategoryImage = false;

  document.getElementById(
    "businessCategoryName"
  ).value = name;

  document.getElementById(
    "businessCategoryPreview"
  ).src =
    image ||
    "assets/images/default-category.png";

  document.getElementById(
    "businessCategoryModal"
  ).classList.remove(
    "hidden"
  );

}

async function saveBusinessCategory(){

  const name =
    document.getElementById(
      "businessCategoryName"
    ).value;

  const image =
    document.getElementById(
      "businessCategoryImage"
    ).files[0];

  const formData =
    new FormData();

  formData.append(
    "name",
    name
  );

  formData.append(
    "removeImage",
    removeBusinessCategoryImage
  );

  if(image){

    formData.append(
      "image",
      image
    );

  }

  try{

    let url =
      `${CONFIG.API_URL}/business-categories`;

    let method =
      "POST";

    if(editingBusinessCategoryId){

      url =
        `${CONFIG.API_URL}/business-categories/${editingBusinessCategoryId}`;

      method =
        "PUT";

    }

    const res =
      await fetch(
        url,
        {
          method,
          body:formData
        }
      );

    if(!res.ok){

      alert(
        "Error guardando rubro"
      );

      return;

    }

    closeBusinessCategoryModal();

    loadBusinessCategories();

  }catch(error){

    console.log(error);

  }

}

async function deleteBusinessCategory(
  categoryId
){

  const ok =
    confirm(
      "¿Eliminar rubro?"
    );

  if(!ok){
    return;
  }

  try{

    const res =
      await fetch(

        `${CONFIG.API_URL}/business-categories/${categoryId}`,

        {
          method:"DELETE"
        }

      );

    if(!res.ok){

      alert(
        "Error eliminando rubro"
      );

      return;

    }

    loadBusinessCategories();

  }catch(error){

    console.log(error);

  }

}

function removeBusinessCategoryCurrentImage(){

  removeBusinessCategoryImage = true;

  currentBusinessCategoryImage = null;

  document.getElementById(
    "businessCategoryPreview"
  ).src =
    "assets/images/default-category.png";

  document.getElementById(
    "businessCategoryImage"
  ).value = "";

}


async function loadBanners(){

  try{

    const res = await fetch(
      `${CONFIG.API_URL}/banners?type=${currentBannerType}`
    );

    const data = await res.json();

    const banners =
      data.filter(
        banner =>
          !banner.type ||
          banner.type === currentBannerType
      );

    loadedBanners = banners;

    renderBanners(banners);

  }catch(error){

    console.log(error);

  }

}

function setBannerType(type){

  currentBannerType = type;

  document
    .getElementById("indexBannersTab")
    .classList.toggle(
      "active",
      type === "index"
    );

  document
    .getElementById("sellerBannersTab")
    .classList.toggle(
      "active",
      type === "seller"
    );

  document
    .querySelector(".banner-tabs")
    .classList.toggle(
      "seller",
      type === "seller"
    );

  document.getElementById(
      "addBannerBtn"
    ).textContent =
      type === "index"
        ? "+ Nuevo banner Index"
        : "+ Nuevo banner Seller";

  loadBanners();

}

function renderBanners(banners){

  const container =
    document.getElementById(
      "bannersAdminContainer"
    );

  container.innerHTML = "";

  if(!banners.length){

    container.innerHTML = `
      <p>No hay banners cargados</p>
    `;

    return;

  }

  banners.forEach(banner => {

    container.innerHTML += `

      <div class="banner-admin-card">

        <img
          src="${CONFIG.getImageUrl(banner.image)}"
          class="banner-admin-image"
        >

        <div class="banner-admin-info">

          <h3>
            ${banner.title || "Sin título"}
          </h3>

          <p>
            ${banner.link || ""}
          </p>

          <div class="banner-admin-actions">

            <button
              class="
                banner-action-btn
                banner-edit-btn
              "
              onclick="editBanner(${banner.id})"
            >
              Editar
            </button>

            <button
              class="
                banner-action-btn
                banner-delete-btn
              "
              onclick="deleteBanner(${banner.id})"
            >
              Eliminar
            </button>

          </div>

        </div>

      </div>

    `;

  });

}

function openBannerModal(){

  document.getElementById(
    "bannerType"
  ).value = currentBannerType;

  document
    .getElementById("bannerModal")
    .classList.remove("hidden");

}

function closeBannerModal(){

  document
    .getElementById("bannerModal")
    .classList.add("hidden");

}

function removeBannerCurrentImage(){

  document.getElementById(
    "bannerPreview"
  ).src =
    "assets/images/default-category.png";

  document.getElementById(
    "bannerImage"
  ).value = "";

}

async function saveBanner(){

  try{

    const selectedType =
      currentBannerType;

    const formData =
      new FormData();

    formData.append(

      "title",

      document.getElementById(
        "bannerTitle"
      ).value

    );

    formData.append(

      "link",

      document.getElementById(
        "bannerLink"
      ).value

    );

    formData.append(

      "type",

      selectedType

    );

    formData.append(

      "position",

      document.getElementById(
        "bannerPosition"
      ).value

    );

    const imageFile =
      document.getElementById(
        "bannerImage"
      ).files[0];

    if(imageFile){

      formData.append(
        "image",
        imageFile
      );

    }

    const url =
      editingBannerId
        ? `${CONFIG.API_URL}/banners/${editingBannerId}`
        : `${CONFIG.API_URL}/banners`;

    const method =
      editingBannerId
        ? "PUT"
        : "POST";

    const res = await fetch(

      url,

      {

        method,

        body: formData

      }

    );

    const data =
      await res.json();

    console.log(data);

    editingBannerId = null;

    currentBannerType = selectedType;

    closeBannerModal();

    loadBanners();

  }catch(error){

    console.log(error);

  }

}

function editBanner(id){

  const banner =
    loadedBanners.find(
      item => item.id === id
    );

  if(!banner){
    return;
  }

  openEditBannerModal(banner);

}

function openEditBannerModal(banner){

  editingBannerId = banner.id;

  document.getElementById(
    "bannerTitle"
  ).value = banner.title || "";

  document.getElementById(
    "bannerLink"
  ).value = banner.link || "";

  document.getElementById(
    "bannerType"
  ).value = currentBannerType;

  document.getElementById(
    "bannerPosition"
  ).value = banner.position || 0;

  document.getElementById(
    "bannerPreview"
  ).src =
    CONFIG.getImageUrl(banner.image);

  openBannerModal();

}

async function deleteBanner(id){

  const confirmDelete =
    confirm(
      "¿Eliminar banner?"
    );

  if(!confirmDelete){
    return;
  }

  try{

    await fetch(

      `${CONFIG.API_URL}/banners/${id}`,

      {
        method:"DELETE"
      }

    );

    loadBanners();

  }catch(error){

    console.log(error);

  }

}

function closeBannerModal(){

  editingBannerId = null;

  document
    .getElementById("bannerModal")
    .classList.add("hidden");

  document.getElementById(
    "bannerTitle"
  ).value = "";

  document.getElementById(
    "bannerLink"
  ).value = "";

  document.getElementById(
    "bannerPosition"
  ).value = "";

  document.getElementById(
    "bannerType"
  ).value = currentBannerType;

  document.getElementById(
    "bannerImage"
  ).value = "";

  document.getElementById(
    "bannerPreview"
  ).src =
    "assets/images/default-category.png";

}

function toggleSidebar(){

  document
    .querySelector(".admin-sidebar")
    .classList.toggle("open");

  document
    .getElementById(
      "sidebarOverlay"
    )
    .classList.toggle(
      "hidden"
    );

}

function closeSidebar(){

  document
    .querySelector(".admin-sidebar")
    .classList.remove("open");

  document
    .getElementById(
      "sidebarOverlay"
    )
    .classList.add(
      "hidden"
    );

}

document
  .getElementById("bannerImage")
  .addEventListener(
    "change",
    function(e){

      const file =
        e.target.files[0];

      if(!file){
        return;
      }

      const reader =
        new FileReader();

      reader.onload = function(event){

        document
          .getElementById(
            "bannerPreview"
          )
          .src =
            event.target.result;

      };

      reader.readAsDataURL(file);

    }
  );

document
  .getElementById(
    "businessCategoryImage"
  )
  .addEventListener(
    "change",
    e=>{

      const file =
        e.target.files[0];

      if(!file){
        return;
      }

      document.getElementById(
        "businessCategoryPreview"
      ).src =
        URL.createObjectURL(
          file
        );

    }
  );

document
  .getElementById(
    "categoryImage"
  )
  .addEventListener(
    "change",
    e=>{

      const file =
        e.target.files[0];

      if(!file){
        return;
      }

      document.getElementById(
        "categoryPreview"
      ).src =
        URL.createObjectURL(
          file
        );

    }
  );

loadStats();
loadMessagesBadge();




