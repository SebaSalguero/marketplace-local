const token =
    localStorage.getItem("token");


let currentBusinessId = null;



async function loadMyBusiness(){


    try{


        const user =
            JSON.parse(
                localStorage.getItem("user")
            );


        const response =
            await fetch(

                `${CONFIG.API_URL}/businesses/user/${user.id}`

            );


        const business =
            await response.json();



        if(!business){

            document.getElementById(
                "reviewsContainer"
            ).innerHTML =
            `
                <p>
                    No tenés un comercio creado.
                </p>
            `;

            return;

        }


        currentBusinessId =
            business.id;


        loadReviews();



    }catch(error){

        console.log(error);

    }

}




async function loadReviews(){


    try{


        const response =
            await fetch(

                `${CONFIG.API_URL}/businesses/${currentBusinessId}/reviews`,

                {

                    headers:{

                        Authorization:
                        `Bearer ${token}`

                    }

                }

            );


        const data =
            await response.json();



        renderReviews(data.reviews);



    }catch(error){

        console.log(error);

    }


}





function renderReviews(reviews){


    const container =
        document.getElementById(
            "reviewsContainer"
        );


    if(!reviews || reviews.length === 0){


        container.innerHTML = `

            <p>
                Todavía no tenés reseñas.
            </p>

        `;


        return;

    }



    container.innerHTML = "";



    reviews.forEach(review=>{


        container.innerHTML += `

        <div class="seller-review-card">


            <strong>
                ${review.username}
            </strong>


            <div class="review-stars">

                ${"★".repeat(review.rating)}
                ${"☆".repeat(5-review.rating)}

            </div>


            <p>
                ${review.comment || ""}
            </p>


            ${
                review.owner_reply

                ?

                `
                <div class="owner-reply">

                    <strong>

                        Tu respuesta

                    </strong>

                    <p>

                        ${review.owner_reply}

                    </p>

                    <div class="reply-actions">

                        <button
                            onclick="editReply(${review.id}, \`${review.owner_reply.replace(/`/g,"\\`")}\`)">

                            Editar

                        </button>

                        <button
                            onclick="deleteReply(${review.id})">

                            Eliminar

                        </button>

                    </div>

                </div>

                <div id="replyBox-${review.id}"></div>
                `

                :

                `
                <button
                class="reply-review-btn"
                onclick="openReplyBox(${review.id})">

                Responder

                </button>

                <div id="replyBox-${review.id}"></div>
                `
                }


        </div>

        `;


    });


}

function editReply(reviewId, reply){

    const box =
        document.getElementById(
            `replyBox-${reviewId}`
        );

    box.innerHTML = `

        <textarea
            id="reply-${reviewId}"
        >${reply}</textarea>

        <button
            onclick="saveOwnerReply(${reviewId})">

            Guardar cambios

        </button>

    `;

}

async function deleteReply(reviewId){

    if(!confirm("¿Eliminar la respuesta?")){
        return;
    }

    const response =
        await fetch(

            `${CONFIG.API_URL}/businesses/${currentBusinessId}/reviews/${reviewId}/reply`,

            {

                method:"DELETE",

                headers:{

                    Authorization:
                        `Bearer ${token}`

                }

            }

        );

    const data =
        await response.json();

    if(!response.ok){

        alert(data.message);

        return;

    }

    loadReviews();

}



function openReplyBox(reviewId){


    const box =
        document.getElementById(
            `replyBox-${reviewId}`
        );


    box.innerHTML = `

        <textarea
            id="reply-${reviewId}"
            placeholder="Escribí una respuesta..."
        ></textarea>


        <button
            onclick="saveOwnerReply(${reviewId})">

            Guardar respuesta

        </button>

    `;


}





async function saveOwnerReply(reviewId){


    const reply =
        document
        .getElementById(
            `reply-${reviewId}`
        )
        .value
        .trim();



    if(!reply){

        alert(
            "Escribí una respuesta."
        );

        return;

    }



    try{


        const response =
            await fetch(

                `${CONFIG.API_URL}/businesses/${currentBusinessId}/reviews/${reviewId}/reply`,

                {

                    method:"PUT",

                    headers:{

                        "Content-Type":"application/json",

                        Authorization:
                        `Bearer ${token}`

                    },


                    body:JSON.stringify({

                        reply

                    })

                }

            );



        const data =
            await response.json();



        if(!response.ok){

            alert(
                data.message ||
                "No se pudo guardar la respuesta."
            );

            return;

        }



        alert(
            "Respuesta publicada."
        );


        loadReviews();



    }catch(error){

        console.log(error);


        alert(
            "Error guardando respuesta."
        );

    }


}





loadMyBusiness();


