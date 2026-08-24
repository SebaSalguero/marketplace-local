let selectedBusinessCategory = null;

let businessCategoriesCache = [];

const currentUser =
  JSON.parse(
    localStorage.getItem("user")
  );


if(!currentUser){

  window.location.href =
    "login.html";

}

async function loadBusinessCategories() {

  try {

    const res = await fetch(
      `${CONFIG.API_URL}/business-categories`
    );

    const categories =
      await res.json();

    businessCategoriesCache =
      categories;

    const items =
      categories.map(cat => ({

        id: cat.id,

        name: cat.name

      }));

    /* Crear comercio */

    const createButton =
      document.getElementById(
        "businessCategoryButton"
      );

    if(createButton){

      createButton.onclick = () => {

        openSelector({

          title:
            "Seleccionar rubro",

          items,

          selected:
            selectedBusinessCategory,

          onSelect:(item)=>{

            selectedBusinessCategory =
              item.id;

            createButton.textContent =
              item.name;

          }

        });

      };

    }

    /* Editar comercio */

    const editButton =
      document.getElementById(
        "editBusinessCategoryButton"
      );

    if(editButton){

      editButton.onclick = () => {

        openSelector({

          title:
            "Editar rubro",

          items,

          selected:
            selectedBusinessCategory,

          onSelect:(item)=>{

            selectedBusinessCategory =
              item.id;

            editButton.textContent =
              item.name;

          }

        });

      };

    }

  } catch(error){

    console.log(error);

  }

}

async function createBusiness() {

    const existingResponse = await fetch(
        `${CONFIG.API_URL}/businesses/user/${currentUser.id}`
    );

    const existingBusiness =
        await existingResponse.json();

    if(existingBusiness){

        window.location.href =
            "seller.html";

        return;

    }


    const name =
        document.getElementById(
        "businessName"
        ).value.trim();

    const city =
        document.getElementById(
        "businessCity"
        ).value.trim();

    const address =
        document.getElementById(
        "businessAddress"
        ).value.trim();

    const whatsapp =
        document.getElementById(
        "businessWhatsapp"
        ).value.trim();

    /* Validaciones */

    if(!name){

        alert(
        "Ingresá el nombre del comercio."
        );

        return;

    }

    if(!selectedBusinessCategory){

        alert(
        "Seleccioná un rubro."
        );

        return;

    }

    if(!city){

        alert(
        "Ingresá la ciudad."
        );

        return;

    }

    if(!whatsapp){

        alert(
        "Ingresá un WhatsApp."
        );

        return;

    }

    try {

        const response =
        await fetch(

            `${CONFIG.API_URL}/businesses`,

            {

            method:"POST",

            headers:{
                "Content-Type":
                "application/json"
            },

            body: JSON.stringify({

                owner_id:
                    currentUser.id,

                name,

                category:
                    selectedBusinessCategory,

                address,

                city,

                whatsapp

            })

            }

        );

        if(!response.ok){

        const data =
            await response.json();

        alert(
            data.error ||
            "No se pudo crear el comercio."
        );

        return;

        }

        const business =
            await response.json();

            /* Pasar el usuario a seller */

            const sellerResponse =
            await fetch(

                `${CONFIG.API_URL}/auth/become-seller`,

                {

                method: "PUT",

                headers: {

                    Authorization:
                    `Bearer ${localStorage.getItem("token")}`

                }

                }

            );

            if(sellerResponse.ok){

            const updatedUser =
                await sellerResponse.json();

            localStorage.setItem(

                "user",

                JSON.stringify(updatedUser)

            );

            }

            /* Bienvenida al nuevo comercio */

            localStorage.setItem(
            "firstBusiness",
            "true"
            );

            window.location.href =
            "seller.html";

    } catch(error){

        console.log(error);

        alert(
        "Ocurrió un error al crear el comercio."
        );

    }

}


