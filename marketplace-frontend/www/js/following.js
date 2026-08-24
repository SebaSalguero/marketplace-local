async function loadFollowingFeed(){

  const token =
    localStorage.getItem(
      "token"
    );

  if(!token){

    alert(
      "Iniciá sesión"
    );

    window.location.href =
      "index.html";

    return;

  }

  try{

    const res =
      await fetch(

        `${CONFIG.API_URL}/business-followers/my/feed`,

        {
          headers:{
            Authorization:
              `Bearer ${token}`
          }
        }

      );

    const businesses =
      await res.json();

    renderFollowing(
      businesses
    );

  }catch(error){

    console.log(error);

  }

}

function renderFollowing(
  businesses
){

  const container =
    document.getElementById(
      "followingContainer"
    );

  if(
    !businesses.length
  ){

    container.innerHTML = `

      <div class="empty-state">

        <h2>
          No seguís comercios
        </h2>

        <p>
          SeguÍ tiendas para verlas acá
        </p>

      </div>

    `;

    return;

  }

  container.innerHTML = "";

  businesses.forEach(
    business=>{

      container.innerHTML += `

        <section
          class="follow-section"
        >

          <div
            class="follow-header"
          >

            <div
              class="follow-info"
              onclick="
                openBusiness(
                  ${business.id}
                )
              "
            >

              <img
                src="${
                  business.logo
                    ? `${CONFIG.getImageUrl(business.logo)}`
                    : 'https://placehold.co/80'
                }"
                class="follow-logo"
              >

              <div>

                <h2>
                  ${business.name}
                </h2>

                <p>
                  ${
                    business.city ||
                    ""
                  }
                </p>

              </div>

            </div>

            <button
              class="unfollow-btn"
              onclick="
                unfollowBusiness(
                  ${business.id}
                )
              "
            >
              🗑
            </button>

          </div>

          <div
            class="products-row"
          >

            ${business.products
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
                    src="${
                      product.image
                        ? `${CONFIG.getImageUrl(product.image)}`
                        : "assets/images/default-product.png"
                    }"
                    class="mini-image"
                  >

                  <h4>
                    ${
                      product.name
                    }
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

async function unfollowBusiness(
  businessId
){

  const token =
    localStorage.getItem(
      "token"
    );

  if(
    !confirm(
      "¿Dejar de seguir?"
    )
  ){
    return;
  }

  try{

    await fetch(

      `${CONFIG.API_URL}/business-followers/${businessId}`,

      {
        method:"POST",

        headers:{
          Authorization:
            `Bearer ${token}`
        }
      }

    );

    loadFollowingFeed();

  }catch(error){

    console.log(error);

  }

}

function openBusiness(
  id
){

  window.location.href =
    `business.html?id=${id}`;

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

loadFollowingFeed();


