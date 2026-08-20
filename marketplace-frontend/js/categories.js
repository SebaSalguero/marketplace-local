async function loadCategoriesFeed(){

  try{

    const res =
      await fetch(

        `${CONFIG.API_URL}/categories/feed/all`

      );

    const categories =
      await res.json();

    renderCategories(
      categories
    );

  }catch(error){

    console.log(error);

  }

}

function img(url) {
  if (!url) return "assets/images/default.png";

  if (url.startsWith("http")) return url;

  if (url.startsWith("/")) return `${CONFIG.API_URL}${url}`;

  return `${CONFIG.API_URL}/uploads/${url}`;
}

function renderCategories(
  categories
){

  const container =
    document.getElementById(
      "categoriesContainer"
    );

  if(
    !categories.length
  ){

    container.innerHTML = `

      <div class="empty-state">

        <h2>
          No hay categorías
        </h2>

      </div>

    `;

    return;

  }

  container.innerHTML = "";

  categories.forEach(
    category=>{

      container.innerHTML += `

        <section
          class="category-section"
        >

          <div
            class="category-header"
          >

            ${
              category.image
              ? `
                <img
                  src="${img(category.image)}"
                  class="category-image"
                />
              `
              : ""
            }

            <h2>
              ${category.name}
            </h2>

          </div>

          <div
            class="products-row"
          >

            ${category.products
              .map(
                product=>`

                <div
                  class="mini-product"
                  onclick="
                    openProduct(
                      ${product.id}
                    )
                  "
                >

                  <img
                    src="${img(product.image)}"
                    class="mini-image"
                  />

                  <h4>
                    ${product.name}
                  </h4>

                  <p>
                    $${product.price}
                  </p>

                </div>

              `
              )
              .join("")
            }

          </div>

        </section>

      `;

    }

  );

}

function openProduct(
  id
){

  window.location.href =
    `product.html?id=${id}`;

}

function goBack(){

  history.back();

}

loadCategoriesFeed();


