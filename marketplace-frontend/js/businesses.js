async function loadBusinessesFeed(){

  try{

    const token =
      localStorage.getItem(
        "token"
      );

    const res =
      await fetch(

        `${CONFIG.API_URL}/businesses/feed/all`

      );

    const businesses =
      await res.json();

    let followingIds = [];

    if(token){

      try{

        const followRes =
          await fetch(

            `${CONFIG.API_URL}/business-followers/my`,

            {
              headers:{
                Authorization:
                  `Bearer ${token}`
              }
            }

          );

        followingIds =
          await followRes.json();

      }catch(error){

        console.log(error);

      }

    }

    renderBusinesses(

      businesses,
      followingIds

    );

  }catch(error){

    console.log(error);

  }

}

function renderBusinesses(

  businesses,
  followingIds

){

  const container =
    document.getElementById(
      "businessesContainer"
    );

  if(
    !businesses.length
  ){

    container.innerHTML = `

      <div class="empty-state">

        <h2>
          No hay comercios
        </h2>

      </div>

    `;

    return;

  }

  container.innerHTML = "";

  businesses.forEach(
    business=>{

      const following =
        followingIds.includes(
          business.id
        );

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
                    : "https://placehold.co/80"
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
              class="
                follow-btn
                ${
                  following
                    ? "following"
                    : ""
                }
              "

              onclick="
                toggleFollow(
                  ${business.id}
                )
              "
            >

              ${
                following
                  ? "Siguiendo"
                  : "Seguir"
              }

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

async function toggleFollow(
  businessId
){

  const token =
    localStorage.getItem(
      "token"
    );

  if(!token){

    alert(
      "Iniciá sesión"
    );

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

    loadBusinessesFeed();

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

loadBusinessesFeed();


