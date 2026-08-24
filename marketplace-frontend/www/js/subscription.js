let currentBusiness = null;

const user = JSON.parse(
    localStorage.getItem("user")
);

const token =
    localStorage.getItem("token");

if (!user || !token) {

    window.location.href = "index.html";

}

document.addEventListener(
    "DOMContentLoaded",
    () => {

        loadCurrentPlan();

        loadPlans();

        loadBoosts();

        moveTabLine(
            document.getElementById("plansTab")
        );

    }
);

function goBack(){

    window.location.href = "seller.html";

}

async function loadCurrentPlan(){

    try{

        const response = await fetch(

            `${CONFIG.API_URL}/business-subscriptions`,

            {

                headers:{

                    Authorization:`Bearer ${token}`

                }

            }

        );

        const data = await response.json();

        renderCurrentPlan(data);

    }catch(error){

        console.log(error);

    }

}

function renderCurrentPlan(plan){

    const container =
        document.getElementById("currentPlan");

    container.innerHTML = `

        <h3>

            Tu plan actual

        </h3>

        <p>

            <strong>${plan.name}</strong>

        </p>

        <p>

            Estado:
            ${plan.premium_status}

        </p>

        <p>

            Vence:
            ${
                plan.premium_until
                ?? "-"
            }

        </p>

    `;

}

async function loadPlans(){

    try{

        const response = await fetch(

            `${CONFIG.API_URL}/subscription-plans`

        );

        const plans =
            await response.json();

        renderPlans(plans);

    }catch(error){

        console.log(error);

    }

}

function renderPlans(plans){

    const container =
        document.getElementById("plansContainer");


    container.innerHTML = "";


    plans.forEach(plan => {


        let features = "";


        if(plan.features && plan.features.length){


            features = plan.features.map(feature => `

                <li class="feature-item">

                    <span class="feature-icon">
                        ✓
                    </span>

                    <div>

                        <strong>
                            ${feature.title}
                        </strong>

                        <small>
                            ${feature.description}
                        </small>

                    </div>

                </li>

            `).join("");


        }else{


            features = `

                <li>
                    Plan básico
                </li>

            `;


        }



        const featuredClass =
            plan.featured
                ? "featured-plan"
                : "";


        const badge =
            plan.featured
                ? `
                    <div class="featured-badge">
                        RECOMENDADO
                    </div>
                  `
                : "";



        container.innerHTML += `


            <div class="
                subscription-card
                ${featuredClass}
            ">


                ${badge}


                <h3>

                    ${plan.name}

                </h3>



                <p class="plan-description">

                    ${plan.description || ""}

                </p>



                <div class="plan-price">

                    $${Number(plan.price)
                    .toLocaleString("es-AR")}

                    <span>
                        ${plan.currency}
                    </span>

                </div>



                <div class="plan-duration">

                    ${plan.duration_days > 0
                        ? `Vigencia: ${plan.duration_days} días`
                        : "Sin vencimiento"
                    }

                </div>



                <ul class="plan-features">

                    ${features}

                </ul>



                <button
                    class="primary-btn"
                    onclick="subscribe(${plan.id})">

                    Elegir plan

                </button>


            </div>


        `;


    });

}

async function subscribe(planId){

    try{

        const response = await fetch(

            `${CONFIG.API_URL}/business-subscriptions`,

            {

                method:"POST",

                headers:{

                    "Content-Type":"application/json",

                    Authorization:`Bearer ${token}`

                },

                body:JSON.stringify({

                    plan_id:planId

                })

            }

        );

        const data =
            await response.json();

        if(response.ok){

            alert(

                "Solicitud enviada correctamente."

            );

            loadCurrentPlan();

        }else{

            alert(data.error);

        }

    }catch(error){

        console.log(error);

    }

}

async function loadBoosts(){

    try{

        const response = await fetch(
            `${CONFIG.API_URL}/business-boosts`
        );


        const boosts = await response.json();


        renderBoosts(boosts);


    }catch(error){

        console.log(
            "Error cargando impulsos:",
            error
        );

    }

}

function renderBoosts(boosts){


    const container =
        document.getElementById(
            "boostsContainer"
        );


    container.innerHTML = "";


    boosts.forEach(boost => {


        let features = "";


        if(boost.features && boost.features.length){


            features = boost.features.map(feature => `


                <li class="feature-item">


                    <span class="feature-icon">

                        ✓

                    </span>


                    <div>


                        <strong>

                            ${feature.title}

                        </strong>


                        <small>

                            ${feature.description}

                        </small>


                    </div>


                </li>


            `).join("");


        }else{


            features = `


                <li class="feature-item">


                    <span class="feature-icon">

                        ✓

                    </span>


                    <div>

                        <strong>

                            Impulso activo

                        </strong>

                        <small>

                            Mejorá la visibilidad de tu comercio.

                        </small>


                    </div>


                </li>


            `;


        }



        const featuredClass =
            boost.featured
                ? "featured-plan"
                : "";



        const badge =
            boost.featured
                ?
                `
                <div class="featured-badge">

                    RECOMENDADO

                </div>
                `
                :
                "";



        container.innerHTML += `


        <div class="
            subscription-card
            boost-card
            ${featuredClass}
        ">


            ${badge}


            <h3>

                ${boost.name}

            </h3>



            <p class="plan-description">

                ${boost.description || ""}

            </p>



            <div class="plan-price">


                $${Number(boost.price)
                    .toLocaleString("es-AR")}


                <span>

                    ${boost.currency}

                </span>


            </div>



            <div class="plan-duration">


                Duración:
                ${boost.duration_hours} horas


            </div>



            <ul class="plan-features">


                ${features}


            </ul>



            <button

                class="primary-btn"

                onclick="
                    buyBoost(${boost.id})
                "

            >

                Impulsar comercio

            </button>



        </div>


        `;


    });


}

function buyBoost(id){

    console.log(
        "Comprar impulso:",
        id
    );

}

function moveTabLine(button){

    const line =
        document.querySelector(".subscription-line");

    line.style.width =
        button.offsetWidth + "px";

    line.style.left =
        button.offsetLeft + "px";

}

function showTab(tab){

    const plansContent =
        document.getElementById("plansContent");

    const boostsContent =
        document.getElementById("boostsContent");

    const plansTab =
        document.getElementById("plansTab");

    const boostsTab =
        document.getElementById("boostsTab");

    const tabs =
        document.querySelector(".subscription-tabs");

    if(tab === "plans"){

        plansContent.classList.remove("hidden");
        boostsContent.classList.add("hidden");

        plansTab.classList.add("active");
        boostsTab.classList.remove("active");

        moveTabLine(plansTab);

    }else{

        boostsContent.classList.remove("hidden");
        plansContent.classList.add("hidden");

        boostsTab.classList.add("active");
        plansTab.classList.remove("active");

        moveTabLine(boostsTab);

    }

}



