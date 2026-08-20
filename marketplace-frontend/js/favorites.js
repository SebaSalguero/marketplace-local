const token =
  localStorage.getItem(
    "token"
  );

async function loadFavorites(){

  if(!token){

    alert(
      "Inicia sesión"
    );

    window.location.href =
      "index.html";

    return;

  }

  try{

    const res = await fetch(

      `${CONFIG.API_URL}/favorites/my/list`,

      {
        headers:{
          Authorization:
            `Bearer ${token}`
        }
      }

    );

    const products =
      await res.json();

    renderFavorites(
      products
    );

  }catch(error){

    console.log(error);

  }

}

function renderFavorites(
  products
){

  const container =
    document.getElementById(
      "favoritesContainer"
    );

  if(
    products.length === 0
  ){

    container.innerHTML = `

      <div class="empty-state">

        <h2>
          No tenés favoritos
        </h2>

        <p>
          Guardá productos para verlos acá
        </p>

      </div>

    `;

    return;

  }

  container.innerHTML = "";

  products.forEach(
    product=>{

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

          <div
            class="product-content"
          >

            <span
              class="product-business"
            >

              ${
                product.business_name
              }

            </span>

            <h3>
              ${product.name}
            </h3>

            <p
              class="product-price"
            >
              $${product.price}
            </p>

          </div>

        </div>

      `;

    }
  );

}

function openProduct(id){

  window.location.href =
    `product.html?id=${id}`;

}

function goBack(){

  window.history.back();

}

loadFavorites();


